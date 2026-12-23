# The set, in metres. Everything is made here: no models, no textures, no photographs.
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix
TAU = math.tau
R = random.Random(7); N = np.random.default_rng(7)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def link(o, c=None): (c or bpy.context.scene.collection).objects.link(o); return o
def mesh(name, v, f, mat=None, smooth=False, mats=None, idx=None):
    m = bpy.data.meshes.new(name); v = np.asarray(v, np.float32)
    if isinstance(f, np.ndarray):
        m.vertices.add(len(v)); m.vertices.foreach_set('co', v.ravel()); k = f.shape[1]
        m.loops.add(f.size); m.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); m.polygons.add(len(f)); m.polygons.foreach_set('loop_start', np.arange(0, f.size, k, dtype=np.int32))
        if idx is not None: m.polygons.foreach_set('material_index', idx.astype(np.int32))
        if smooth is not False: m.polygons.foreach_set('use_smooth', (np.ones(len(f), bool) if smooth is True else smooth))
        m.update(calc_edges=True)
    else: m.from_pydata(v.tolist(), [], f); m.update()
    for x in (mats or ([mat] if mat else [])): m.materials.append(x)
    return m
def nodes(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); return m, t, o
def principled(name, color, rough=0.5, **k):
    m, t, o = nodes(name); b = t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    t.links.new(b.outputs[0], o.inputs[0]); return m, t, b
def emit(name, color, s):
    m, t, o = nodes(name); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = s; t.links.new(e.outputs[0], o.inputs[0]); return m

def materials():
    M = {}
    m, t, b = principled('needle', (0.018, 0.062, 0.030), 0.42, Subsurface_Weight=0.0, Specular_IOR_Level=0.45)
    info = t.nodes.new('ShaderNodeObjectInfo'); h = t.nodes.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value = (0.030, 0.105, 0.046, 1); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value = 0.65; mr.inputs[4].default_value = 1.5
    t.links.new(info.outputs['Random'], mr.inputs[0]); t.links.new(mr.outputs[0], h.inputs['Value']); t.links.new(h.outputs[0], b.inputs['Base Color']); M['needle'] = m
    M['bark'] = principled('bark', (0.055, 0.032, 0.020), 0.9)[0]
    m, t, b = principled('snow', (0.86, 0.90, 0.96), 0.62, Subsurface_Weight=0.55, Subsurface_Scale=0.035, Specular_IOR_Level=0.35); b.inputs['Subsurface Radius'].default_value = (0.7, 0.9, 1.0)
    tc = t.nodes.new('ShaderNodeTexCoord'); n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 60; n.inputs['Detail'].default_value = 4; bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.22; bp.inputs['Distance'].default_value = 0.02
    t.links.new(tc.outputs['Object'], n.inputs['Vector']); t.links.new(n.outputs[0], bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal']); M['snow'] = m
    # the ground: the same snow with drifts and a few grains that catch the light
    g = m.copy(); g.name = 'ground'; t = g.node_tree; b = [x for x in t.nodes if x.type == 'BSDF_PRINCIPLED'][0]; tc = [x for x in t.nodes if x.type == 'TEX_COORD'][0]
    v = t.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 260; cr = t.nodes.new('ShaderNodeMapRange'); cr.inputs[1].default_value = 0.965; cr.inputs[2].default_value = 1.0; sep = t.nodes.new('ShaderNodeSeparateColor'); mx = t.nodes.new('ShaderNodeMapRange'); mx.inputs[3].default_value = 0.62; mx.inputs[4].default_value = 0.08
    t.links.new(tc.outputs['Object'], v.inputs['Vector']); t.links.new(v.outputs['Color'], sep.inputs[0]); t.links.new(sep.outputs[0], cr.inputs[0]); t.links.new(cr.outputs[0], mx.inputs[0]); t.links.new(mx.outputs[0], b.inputs['Roughness']); M['ground'] = g
    M['bulb'] = emit('bulb', (1.0, 0.46, 0.13), 46); M['bulb2'] = emit('bulb2', (1.0, 0.62, 0.30), 40)
    M['script'] = emit('script', (1.0, 0.42, 0.10), 3.4)
    t = M['script'].node_tree; at = t.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'along'; av = t.nodes.new('ShaderNodeOutputAOV'); av.aov_name = 't'; t.links.new(at.outputs['Fac'], av.inputs['Value'])
    M['gold'] = principled('gold', (0.95, 0.55, 0.16), 0.16, Metallic=1.0)[0]; M['red'] = principled('red', (0.50, 0.018, 0.012), 0.10, Metallic=0.75, Coat_Weight=1.0)[0]
    M['green'] = principled('greenball', (0.02, 0.20, 0.10), 0.12, Metallic=0.75, Coat_Weight=1.0)[0]; M['pearl'] = principled('pearl', (0.90, 0.84, 0.74), 0.22, Metallic=0.25, Coat_Weight=1.0)[0]
    m, t, b = principled('star', (1.0, 0.62, 0.22), 0.2, Metallic=0.6); b.inputs['Emission Color'].default_value = (1, 0.52, 0.16, 1); b.inputs['Emission Strength'].default_value = 9; M['star'] = m
    M['vbulb'] = emit('vbulb', (1.0, 0.45, 0.14), 34)
    M['wood'] = principled('wood', (0.075, 0.036, 0.018), 0.8)[0]; M['window'] = emit('window', (1.0, 0.42, 0.10), 9)
    return M

def branch(L, seed, M, snow=0.8):
    """One fir branch, L metres long, pointing along +X: stem, twigs, needles, and the snow lying on it."""
    r = np.random.default_rng(seed); segs = []                      # (start, direction, length, radius)
    n = max(4, int(L / 0.055)); droop = 0.16 * L
    P = lambda s: np.array([s, 0.03 * L * math.sin(s * 5 / L + seed), 0.10 * L * (s / L) - droop * (s / L) ** 2 + 0.10 * L * (s / L) ** 4])
    pts = [P(i * L / 24) for i in range(25)]
    for a, b in zip(pts, pts[1:]): segs.append((a, b, 0.010 * L ** 0.6))
    for i in range(n):
        s = L * (0.10 + 0.88 * i / n); base = P(s); side = 1 if i % 2 else -1
        ln = min(0.62, 0.46 * (L - s) + 0.07) * r.uniform(0.75, 1.15); ang = math.radians(r.uniform(42, 58)); up = r.uniform(-0.10, 0.22)
        d = np.array([math.cos(ang), side * math.sin(ang), up]); d /= np.linalg.norm(d); e = base + d * ln + np.array([0, 0, -0.10 * ln]); mid = base + d * ln * 0.5 + np.array([0, 0, 0.02 * ln])
        segs += [(base, mid, 0.004), (mid, e, 0.003)]
        if ln > 0.2:
            for q in np.arange(0.3, 0.92, 0.10 / ln * 0.75):
                sd = 1 if r.random() < 0.5 else -1; c = base + (e - base) * q; a2 = ang * side + sd * math.radians(46); l2 = ln * 0.36 * (1.1 - q) + 0.03; dd = np.array([math.cos(a2), math.sin(a2), up + r.uniform(-0.1, 0.15)]); segs.append((c, c + dd / np.linalg.norm(dd) * l2, 0.0022))
    V, F, I = [], [], []; nv = 0
    # needles: slim blades, combed forward and to the sides
    A = np.array([s[0] for s in segs]); B = np.array([s[1] for s in segs]); ln = np.linalg.norm(B - A, axis=1); cnt = np.maximum(2, (ln * 330).astype(int)); cnt[:24] = (cnt[:24] * 0.55).astype(int); k = np.repeat(np.arange(len(segs)), cnt); m = len(k)
    t = r.random(m)[:, None]; o = A[k] + (B[k] - A[k]) * t; d = ((B - A) / ln[:, None])[k]; upv = np.array([0, 0, 1.0]); s1 = np.cross(d, upv); s1 /= np.linalg.norm(s1, axis=1)[:, None] + 1e-9; s2 = np.cross(s1, d)
    az = r.normal(0, 1.05, m) + np.where(r.random(m) < 0.5, 0, math.pi); w = s1 * np.cos(az)[:, None] + s2 * (np.sin(az) * 0.75 + 0.18)[:, None]; nd = d * r.uniform(0.35, 0.85, m)[:, None] + w; nd /= np.linalg.norm(nd, axis=1)[:, None]
    nl = r.uniform(0.018, 0.034, m)[:, None]; wd = np.cross(nd, r.normal(size=(m, 3))); wd = wd / (np.linalg.norm(wd, axis=1)[:, None] + 1e-9) * 0.00105
    v = np.stack([o - wd, o + wd, o + nd * nl * 0.75 + wd * 0.8, o + nd * nl, ], 1).reshape(-1, 3); q = np.arange(m)[:, None] * 4; f = np.concatenate([np.concatenate([q, q + 1, q + 2], 1), np.concatenate([q, q + 2, q + 3], 1)]); V.append(v); F.append(f); I.append(np.zeros(len(f), int)); nv += len(v)
    # wood
    for a, b, rad in segs:
        d = (b - a) / np.linalg.norm(b - a); x = np.cross(d, [0, 0, 1.0]); x /= np.linalg.norm(x) + 1e-9; y = np.cross(x, d); ring = [math.cos(j * TAU / 5) * x + math.sin(j * TAU / 5) * y for j in range(5)]
        V.append(np.array([a + c * rad for c in ring] + [b + c * rad * 0.8 for c in ring])); f = [[nv + j, nv + (j + 1) % 5, nv + 5 + j] for j in range(5)] + [[nv + (j + 1) % 5, nv + 5 + (j + 1) % 5, nv + 5 + j] for j in range(5)]; F.append(np.array(f)); I.append(np.ones(10, int)); nv += 10
    # snow: soft uneven loaves along the upper side
    K = 9
    for a, b, rad in segs:
        ll = np.linalg.norm(b - a)
        if r.random() > snow or ll < 0.035: continue
        c = max(4, int(ll / 0.022)); d = (b - a) / ll; x = np.cross(d, [0, 0, 1.0]); x /= np.linalg.norm(x) + 1e-9; z = np.array([0, 0, 1.0]); w0 = r.uniform(0.016, 0.030) * (1.25 if rad > 0.0035 else 0.85) * min(1.4, 0.7 + L * 0.4); ph = r.uniform(0, 9)
        rows = []
        for j in range(c + 1):
            u = j / c; e = math.sqrt(max(0.0, 1 - (2 * u - 1) ** 6)) * (0.72 + 0.28 * math.sin(u * ll * 70 + ph) * math.sin(u * ll * 31 + ph * 2)); w1 = w0 * e; p = a + (b - a) * u + z * 0.006
            rows.append([p + x * math.cos(h) * w1 + z * (math.sin(h) * w1 * (0.95 if math.sin(h) > 0 else 0.22)) + r.normal(0, 0.0011, 3) for h in np.linspace(0, TAU, K, endpoint=False)])
        V.append(np.array(rows).reshape(-1, 3)); f = []
        for j in range(c):
            for h in range(K): p0 = nv + j * K + h; p1 = nv + j * K + (h + 1) % K; f += [[p0, p1, p1 + K], [p0, p1 + K, p0 + K]]
        F.append(np.array(f)); I.append(np.full(len(f), 2)); nv += (c + 1) * K
    idx = np.concatenate(I); return mesh(f'branch{L:.1f}_{seed}', np.concatenate(V), np.concatenate(F), mats=[M['needle'], M['bark'], M['snow']], idx=idx, smooth=idx == 2)

LEN = [2.3, 1.8, 1.35, 0.95, 0.6, 0.32]
def fir(name, H, Rb, M, B, seed, density=1.0):
    """A fir as a collection of branch instances round a trunk."""
    r = random.Random(seed); C = bpy.data.collections.new(name)
    v, f = [], []; n = 14
    for j in range(12):
        u = j / 11
        for i in range(n): a = i * TAU / n; q = 0.035 * H * (1 - u) ** 0.9 * (1 + 0.08 * math.sin(a * 5 + j)) * (1.25 if j == 0 else 1) + 0.006; v.append((math.cos(a) * q, math.sin(a) * q, u * H * 0.985))
    for j in range(11):
        for i in range(n): f.append([j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i])
    C.objects.link(bpy.data.objects.new(name + '_trunk', mesh(name + '_trunk', v, np.array(f), M['bark'], True)))
    z = 0.07 * H; a = r.random() * TAU
    while z < H * 0.985:
        u = (z - 0.07 * H) / (0.93 * H); reach = Rb * (1 - u) ** 0.92 * r.uniform(0.84, 1.10) + 0.10; k = min(range(len(LEN)), key=lambda i: abs(LEN[i] - reach)); me = r.choice(B[k]); s = reach / LEN[k]
        o = bpy.data.objects.new(name + '_b', me); pitch = math.radians(mixf(4, -38, u ** 1.4) + r.uniform(-7, 7)); a += 2.39996 + r.uniform(-0.25, 0.25)
        o.matrix_world = Matrix.Translation((0, 0, z)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(pitch, 4, 'Y') @ Matrix.Rotation(r.uniform(-0.25, 0.25), 4, 'X') @ Matrix.Scale(s, 4); C.objects.link(o)
        z += H * mixf(0.0021, 0.0052, u) / density
    return C
def mixf(a, b, t): return a + (b - a) * t
def inst(C, loc, rot=0, s=1.0, coll=None):
    o = bpy.data.objects.new('i_' + C.name, None); o.instance_type = 'COLLECTION'; o.instance_collection = C; o.location = loc; o.rotation_euler = (0, 0, rot); o.scale = (s, s, s); return link(o, coll)

def h2(x, y): return np.modf(np.abs(np.sin(x * 127.1 + y * 311.7) * 43758.5453))[0]
def noise(x, y):
    i, j = np.floor(x), np.floor(y); f, g = x - i, y - j; u, v = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
    return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v
def land(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); r = np.hypot(x, y); o = np.clip((r - 6) / 22, 0, 1); o = o * o * (3 - 2 * o)
    return (noise(x * 0.085 + 3, y * 0.085 + 8) - 0.45) * 5.0 * o + (noise(x * 0.42, y * 0.42) - 0.5) * 0.22 + (noise(x * 1.7, y * 1.7) - 0.5) * 0.035 + 0.16 * np.exp(-(r / 1.6) ** 2) + np.clip((r - 55) / 90, 0, 1) ** 1.3 * 40 * (0.5 + noise(x * 0.03, y * 0.03))
def ground(M):
    n = 420; u = np.linspace(-1, 1, n); g = np.sign(u) * (np.abs(u) ** 2.1) * 170; X, Y = np.meshgrid(g, g); v = np.stack([X, Y, land(X, Y)], -1).reshape(-1, 3); i = np.arange(n * n).reshape(n, n); f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    return link(bpy.data.objects.new('ground', mesh('ground', v, f, M['ground'], True)))

def cone_r(z, H, Rb): return Rb * max(0.0, 1 - (z - 0.07 * H) / (0.93 * H)) ** 0.92
def script_ribbon(text, font, M, H, Rb, turns=5.2, size=0.40, z0=0.62, z1=0.90, start=0.0):
    """The list, written as one line of light and wound round the tree."""
    cu = bpy.data.curves.new('list', 'FONT'); cu.font = bpy.data.fonts.load(font); cu.body = text; cu.size = size; cu.extrude = 0.004; cu.bevel_depth = 0.0045; cu.bevel_resolution = 1; cu.resolution_u = 5
    # Handwriting joins its letters by laying one over the next. Filled as one shape the overlaps come out hollow,
    # so every letter is made on its own and set where the font puts it.
    from fontTools.ttLib import TTFont
    ft = TTFont(font); cmap, adv, em = ft.getBestCmap(), ft['hmtx'], ft['head'].unitsPerEm; lib = {}
    def made(body):
        c = cu.copy(); c.body = body; o = link(bpy.data.objects.new('l', c)); dg = bpy.context.evaluated_depsgraph_get(); dg.update(); m = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
        v = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', v); m.calc_loop_triangles(); f = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get('vertices', f); return v.reshape(-1, 3), f.reshape(-1, 3)
    span = lambda s: float(made(s)[0][:, 0].max()); unit = (span('n' * 11) - span('n')) / (10 * adv[cmap[ord('n')]][0]); x, VV, FF, nv = 0.0, [], [], 0
    for ch_ in text:
        if ch_ != ' ':
            if ch_ not in lib: lib[ch_] = made(ch_)
            q, f = lib[ch_]; q = q.copy(); q[:, 0] += x; VV.append(q); FF.append(f + nv); nv += len(q)
        x += adv[cmap[ord(ch_)]][0] * unit
    v = np.concatenate(VV); me = mesh('list', v, np.concatenate(FF), M['script'], True); print('letters', len(lib), 'scale', round(unit * em, 3))
    T = np.linspace(0, 1, 6000); z = z0 + (H * z1 - z0) * T; r = np.array([cone_r(q, H, Rb) for q in z]) * 1.02 + 0.10; a = start + turns * TAU * T; P = np.stack([np.cos(a) * r, np.sin(a) * r, z], 1); S = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    s = np.clip(v[:, 0] * (S[-1] / v[:, 0].max()) if v[:, 0].max() > S[-1] else v[:, 0], 0, S[-1]); t = np.interp(s, S, T); ang = start + turns * TAU * t; zz = np.interp(s, S, z); rr = np.interp(s, S, r)
    out = np.stack([np.cos(ang), np.sin(ang), np.zeros_like(ang)], 1); slope = Rb / H
    w = np.stack([out[:, 0] * (rr - v[:, 1] * slope * 0.9 + v[:, 2]), out[:, 1] * (rr - v[:, 1] * slope * 0.9 + v[:, 2]), zz + v[:, 1]], 1)
    me.vertices.foreach_set('co', w.astype(np.float32).ravel()); me.materials.clear(); me.materials.append(M['script']); at = me.attributes.new('along', 'FLOAT', 'POINT'); at.data.foreach_set('value', (0.02 + 0.98 * t).astype(np.float32)); me.update(); print('ribbon', round(v[:, 0].max(), 1), 'of', round(S[-1], 1), 'm'); return link(bpy.data.objects.new('list', me))

def ball(name, r, mat, sub=3):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=r); me = bpy.data.meshes.new(name); b.to_mesh(me); b.free(); me.materials.append(mat); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); return me
def scatter(name, me, pts, scale=None, coll=None):
    C = coll or bpy.context.scene.collection
    for i, p in enumerate(pts): o = bpy.data.objects.new(name, me); o.location = p; s = scale[i] if scale is not None else 1; o.scale = (s, s, s); C.objects.link(o)
def star(M, z, s=0.26):
    p = [];
    for i in range(48):
        t = (i / 48) * TAU; c, d = math.cos(t), math.sin(t); k = 1 / (abs(c) ** 0.52 + abs(d) ** 0.52) ** (1 / 0.52); p.append((c * k, d * k))
    v = [(0, 0.17, 0), (0, -0.17, 0)] + [(x, 0, y) for x, y in p]; f = [[0, 2 + (i + 1) % 48, 2 + i] for i in range(48)] + [[1, 2 + i, 2 + (i + 1) % 48] for i in range(48)]
    me = mesh('star', np.array(v) * s, np.array(f), M['star'])
    for k, (rz, sc) in enumerate([(0, 1), (math.pi / 2, 1)]): o = link(bpy.data.objects.new('star', me)); o.location = (0, 0, z); o.rotation_euler = (0, 0, rz); o.scale = (sc,) * 3
def cabin(M, x, y, rot, s=1.0):
    z = float(land(x, y)); W, D, Hh, P = 4.6, 3.8, 2.3, 1.9; C = bpy.data.collections.new('cabin')
    def box(a, b, m, bev=0.0):
        q = bmesh.new(); bmesh.ops.create_cube(q, size=1.0); bmesh.ops.scale(q, vec=[b[i] - a[i] for i in range(3)], verts=q.verts)
        if bev: bmesh.ops.bevel(q, geom=list(q.edges) + list(q.verts), offset=bev, segments=3, affect='EDGES', profile=0.5)
        me = bpy.data.meshes.new('box'); q.to_mesh(me); q.free(); me.materials.append(m)
        if bev: me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
        o = bpy.data.objects.new('box', me); o.location = [(a[i] + b[i]) / 2 for i in range(3)]; C.objects.link(o); return o
    box((-W / 2, -D / 2, -0.6), (W / 2, D / 2, Hh), M['wood'])
    for i in range(11):
        for sg in (-1, 1): box((-W / 2 - 0.18, sg * D / 2 - 0.09, i * 0.21), (W / 2 + 0.18, sg * D / 2 + 0.09, i * 0.21 + 0.19), M['wood'], 0.07); box((sg * W / 2 - 0.09, -D / 2 - 0.18, i * 0.21 + 0.1), (sg * W / 2 + 0.09, D / 2 + 0.18, i * 0.21 + 0.29), M['wood'], 0.07)
    C.objects.link(bpy.data.objects.new('gable', mesh('gable', [(-W / 2, -D / 2, Hh), (W / 2, -D / 2, Hh), (0, -D / 2, Hh + P), (-W / 2, D / 2, Hh), (W / 2, D / 2, Hh), (0, D / 2, Hh + P)], [[0, 1, 2], [3, 5, 4], [0, 2, 5, 3], [1, 4, 5, 2]], M['wood'])))
    for sg in (-1, 1): L = math.hypot(W / 2, P) + 0.7; o = box((-L / 2, -D / 2 - 0.55, -0.02), (L / 2, D / 2 + 0.55, 0.30), M['snow'], 0.14); a = math.atan2(P, W / 2); o.rotation_euler = (0, sg * a, 0); o.location = (sg * (W / 4 + 0.16), 0, Hh + P / 2 + 0.10)
    box((0.8, 0.3, Hh + 0.4), (1.35, 0.85, Hh + P + 0.75), M['wood']); box((0.74, 0.24, Hh + P + 0.75), (1.41, 0.91, Hh + P + 0.95), M['snow'], 0.08)
    for sx in (-1.25, 1.25):
        for sy in (-1, 1): box((sx - 0.42, sy * (D / 2 + 0.10) - 0.012, 0.85), (sx + 0.42, sy * (D / 2 + 0.10) + 0.012, 1.80), M['window'])
        for sy in (-1, 1): box((sx - 0.02, sy * (D / 2 + 0.13) - 0.02, 0.85), (sx + 0.02, sy * (D / 2 + 0.13) + 0.02, 1.80), M['wood']); box((sx - 0.42, sy * (D / 2 + 0.13) - 0.02, 1.30), (sx + 0.42, sy * (D / 2 + 0.13) + 0.02, 1.34), M['wood']); box((sx - 0.52, sy * (D / 2 + 0.16) - 0.09, 0.78), (sx + 0.52, sy * (D / 2 + 0.16) + 0.09, 0.90), M['snow'], 0.04)
    for sg in (-1, 1): box((sg * (W / 2 + 0.10) - 0.012, -0.42, 0.85), (sg * (W / 2 + 0.10) + 0.012, 0.42, 1.80), M['window'])
    inst(C, (x, y, z), rot, s)
