import sys, time, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); t0 = time.time()
from world import *; import post
W, Hh, SPP = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); OUT = sys.argv[4]; WHICH = sys.argv[5].split(','); FONT = 'fonts/parisienne-clean.ttf'
SET = 'set2.blend'
if not os.path.exists(SET):
    reset(); M = materials(); S = bpy.context.scene
    B = [[branch(L, 10 * i + j, M) for j in range(3)] for i, L in enumerate(LEN)]; BH = [[branch(L, 100 + 10 * i + j, M, 0.42) for j in range(3)] for i, L in enumerate(LEN)]; print('branches', [len(b[0].polygons) for b in B], round(time.time() - t0, 1))
    H, Rb = 6.4, 2.15; T = fir('tree', H, Rb, M, BH, 3, 1.35); z0 = float(land(0, 0)) - 0.05; hero = inst(T, (0, 0, z0))
    others = [fir(f'fir{i}', h, r, M, B, 40 + i, 0.85) for i, (h, r) in enumerate([(7.5, 2.1), (9.0, 2.3), (6.0, 1.8)])]
    ground(M); rr = random.Random(5); spots = []
    while len(spots) < 300:
        a, d = rr.random() * TAU, 9.0 + 52 * rr.random() ** 0.85; x, y = math.cos(a) * d, math.sin(a) * d
        if (abs(x) < 6.5 and y < 0 and d < 26) or any(math.hypot(x - q[0], y - q[1]) < 2.4 for q in spots) or min(math.hypot(x - q, y - z) for q, z in [(-11, 13), (13, 17), (3.5, 27), (-22, 25), (24, 6)]) < 4.6: continue
        spots.append((x, y)); kk = rr.randrange(3); sc = rr.uniform(0.8, 1.35); inst(others[kk], (x, y, float(land(x, y)) - 0.1), rr.random() * TAU, sc)
        if d < 34 and len(spots) % 3 == 0:      # a third of the near ones wear lights too
            hh, rb = [(7.5, 2.1), (9.0, 2.3), (6.0, 1.8)][kk]; vb = bpy.data.meshes.get('vb') or ball('vb', 0.028, M['vbulb'], 1)
            scatter('village', vb, [(x + math.cos(q * 2.39996) * cone_r(0.07 * hh + u * 0.9 * hh, hh, rb) * 0.95 * sc, y + math.sin(q * 2.39996) * cone_r(0.07 * hh + u * 0.9 * hh, hh, rb) * 0.95 * sc, float(land(x, y)) - 0.1 + (0.07 * hh + u * 0.9 * hh) * sc) for q in range(90) for u in [1 - math.sqrt(1 - (q + 0.5) / 90 * 0.97)]])
    cabin(M, -11, 13, 0.55); cabin(M, 13, 17, -0.6, 1.05); cabin(M, 3.5, 27, 0.15); cabin(M, -22, 25, 0.8); cabin(M, 24, 6, -1.2)
    words = 'Joy  Rest  Cocoa  Lights  Family  Snow  Friends  Cookies  Music  Naps  Laughter  Candles  Stories  Pie  Hugs  Peace  Mittens  Games  Thanks  Movies  Cinnamon  Carols  Wonder  Warmth  Kindness  Hope  Starlight  Love  Home  '
    lst = script_ribbon((words * 2)[:int(len(words) * 2 * 0.69)].rsplit('  ', 1)[0] + '  Home', FONT, M, H, Rb, turns=5.4, size=0.46, z0=0.75, z1=0.90, start=-2.35); lst.location.z = z0

    surf = lambda u, a, e: Vector((math.cos(a) * (cone_r(0.07 * H + u * 0.9 * H, H, Rb) * e), math.sin(a) * (cone_r(0.07 * H + u * 0.9 * H, H, Rb) * e), z0 + 0.07 * H + u * 0.9 * H - 0.06))
    pts = []; n = 460
    for i in range(n): u = 1 - math.sqrt(1 - (i + 0.5) / n * 0.985); a = i * 2.39996; pts.append(surf(u, a, rr.uniform(0.80, 0.99)))
    scatter('bulbA', ball('bulb', 0.0135, M['bulb'], 2), pts[::2]); scatter('bulbB', ball('bulb2', 0.0125, M['bulb2'], 2), pts[1::2])
    for i in range(86): u = 1 - math.sqrt(1 - (i + 0.5) / 86 * 0.95); s = rr.uniform(0.75, 1.15) * mixf(1.1, 0.7, u); scatter('ball', bpy.data.meshes.get('b_' + 'rgpe'[i % 4]) or ball('b_' + 'rgpe'[i % 4], 0.085, M[['red', 'gold', 'pearl', 'green'][i % 4]], 4), [surf(u, i * 2.39996 * 1.7 + 0.4, 0.93)], [s])
    star(M, z0 + H + 0.18)
    fl = ball('flake', 0.0075, M['snow'], 1); cam_p = Vector((0, -10, 1.9))
    scatter('flake', fl, [(rr.uniform(-9, 9), rr.uniform(3, 14), rr.uniform(0, 9)) for _ in range(1200)], [rr.uniform(0.6, 1.6) for _ in range(1200)])
    # light: a cold moon behind, a dim blue sky, and everything warm comes from the tree
    sun = bpy.data.lights.new('moon', 'SUN'); sun.energy = 1.15; sun.angle = 0.012; sun.color = (0.52, 0.70, 1.0); so = link(bpy.data.objects.new('moon', sun)); so.rotation_euler = Vector((0.62, -0.75, -0.62)).to_track_quat('-Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; t = w.node_tree; bg = [x for x in t.nodes if x.type == 'BACKGROUND'][0]; tc = t.nodes.new('ShaderNodeTexCoord'); sx = t.nodes.new('ShaderNodeSeparateXYZ'); cr = t.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp; e.elements[0].position = 0.0; e.elements[0].color = (0.030, 0.062, 0.120, 1); e.elements[1].position = 0.55; e.elements[1].color = (0.006, 0.014, 0.040, 1); q = e.elements.new(0.16); q.color = (0.020, 0.075, 0.115, 1)
    t.links.new(tc.outputs['Generated'], sx.inputs[0]); t.links.new(sx.outputs[2], cr.inputs[0]); t.links.new(cr.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 0.85

    # each light on its own, so that it can be played afterwards
    vl = S.view_layers[0]; GROUPS = ['sky', 'village', 'bulbsA', 'bulbsB', 'script', 'star']
    for g in GROUPS: vl.lightgroups.add(name=g)
    w.lightgroup = so.lightgroup = 'sky'; lst.lightgroup = 'script'
    for o in bpy.data.objects:
        n = o.name.split('.')[0]
        if n in ('bulbA', 'bulbB'): o.lightgroup = 'bulbsA' if n == 'bulbA' else 'bulbsB'
        elif n == 'star': o.lightgroup = 'star'
        elif n == 'village' or (o.type == 'MESH' and o.data.materials and o.data.materials[0] == M['window']): o.lightgroup = 'village'
    a = vl.aovs.add(); a.name = 't'; a.type = 'VALUE'
    vl.use_pass_position = vl.use_pass_z = True; vl.cycles.denoising_store_passes = True
    print('built', round(time.time() - t0, 1), flush=True); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(SET), compress=False)
else: bpy.ops.wm.open_mainfile(filepath=os.path.abspath(SET))
S = bpy.context.scene; z0 = float(land(0, 0)) - 0.05
SHOTS = {  # eye, target, lens, focus point, f-stop
    1: ((5.2, -21.0, 2.3), (-1.4, 4, 5.2), 27, (0, -1, 2), 0.35), 2: ((-1.75, -4.9, 1.35), (-0.62, -2.0, 1.22), 48, (-0.55, -2.2, 1.1), 1.0),
    3: ((2.1, -4.6, 2.35), (0.55, -1.7, 2.12), 48, (0.4, -1.95, 2.1), 1.0), 4: ((-2.3, -7.4, 0.95), (0.25, 0, 3.55), 24, (-0.4, -1.9, 2.0), 0.7),
    5: ((-1.5, -4.1, 7.5), (0.15, 0.2, 6.35), 42, (0, 0, 6.5), 0.8), 6: ((-10.5, -25, 17.5), (0.8, 5, 2.4), 31, (0, 0, 3), 0.8), 7: ((1.5, -13.2, 1.9), (-3.05, 0, 3.5), 30, (0, -1.7, 2.2), 0.32) }
c = bpy.data.cameras.new('c'); co = link(bpy.data.objects.new('c', c)); S.camera = co; c.dof.use_dof = True; c.dof.aperture_blades = 9
S.render.engine = 'CYCLES'; y = S.cycles; y.device = 'CPU'; y.samples = SPP; y.use_adaptive_sampling = True; y.adaptive_threshold = 0.04; y.use_denoising = False; y.max_bounces = 5; y.diffuse_bounces = 2; y.glossy_bounces = 2; y.transmission_bounces = 1; y.caustics_reflective = False; y.caustics_refractive = False; y.sample_clamp_indirect = 3; y.use_light_tree = True
S.render.resolution_x, S.render.resolution_y = W, Hh; S.render.resolution_percentage = 100; S.view_settings.view_transform = 'Standard'; S.render.use_persistent_data = True
im = S.render.image_settings; im.media_type = 'MULTI_LAYER_IMAGE'; im.file_format = 'OPEN_EXR_MULTILAYER'; im.color_depth = '32'; im.exr_codec = 'ZIP'
print('set built', round(time.time() - t0, 1), flush=True)
for k in map(int, WHICH):
    if os.path.exists(f'{OUT}{k}.done'): continue
    e, g, lens, foc, fs = SHOTS[k]; e = Vector(e); g = Vector(g); e.z = max(e.z, float(land(e.x, e.y)) + 0.7); co.location = e; co.rotation_euler = (g - e).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.dof.focus_distance = (Vector(foc) + Vector((0, 0, z0)) - e).length; c.dof.aperture_fstop = fs
    if len(sys.argv) > 6: c.sensor_fit = 'HORIZONTAL'
    t1 = time.time(); S.render.filepath = f'{OUT}{k}.exr'; bpy.ops.render.render(write_still=True); print('shot', k, round(time.time() - t1, 1), 's', flush=True); open(f'{OUT}{k}.done', 'w').close()
