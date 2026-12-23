// A small holiday film, drawn entirely in code. Every frame is a function of
// the beat, so the picture is locked to the score (14 frames a beat, 30 fps).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const q = new URLSearchParams(location.search);
const W = +q.get('w') || 1920, H = +q.get('h') || 1080, TALL = H > W;
const CREDIT = q.get('credit') || '';
const V3 = THREE.Vector3, TAU = Math.PI * 2;
const mul = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rnd = mul(20261224);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const out3 = (t) => 1 - (1 - clamp(t)) ** 3, io = (t) => { t = clamp(t); return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; };

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;      // the last pass does tone and colour
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene();
const NIGHT = new THREE.Color(0x0a1424);
scene.fog = new THREE.FogExp2(NIGHT, 0.0105);
const cam = new THREE.PerspectiveCamera(TALL ? 62 : 38, W / H, 0.1, 900);

/* ---------- land ---------- */
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.17;
const land = (x, z) => {
  const r = Math.hypot(x, z), open = ss(16, 46, r);
  const hills = (fbm(x * 0.028 + 5, z * 0.028 + 9) - 0.42) * 15 * open, drift = (noise(x * 0.33, z * 0.33) - 0.5) * 0.28;
  const rim = ss(78, 190, r) * (18 + 52 * fbm(x * 0.011 + 3, z * 0.011));
  return hills + drift + rim;
};
{
  const g = new THREE.PlaneGeometry(560, 560, 300, 300); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {                        // finer near the tree, coarser at the rim
    let x = p.getX(i), z = p.getZ(i); const m = Math.max(Math.abs(x), Math.abs(z)) / 280, k = mix(0.32, 1, m * m); x *= k; z *= k;
    p.setXYZ(i, x, land(x, z), z);
  }
  g.computeVertexNormals();
  var snowMat = new THREE.MeshStandardMaterial({ color: 0xdfe8f6, roughness: 0.92, metalness: 0 });
  snowMat.userData.u = { uWave: { value: -10 }, uGlow: { value: 0 } };
  snowMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, snowMat.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform float uWave, uGlow;
      float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float rr = length(vW.xz);
      // glints: a few grains catch the light, from this angle only
      vec2 cell = floor(vW.xz*26.); float g = h21(cell);
      vec3 vd = normalize(cameraPosition - vW);
      float gl = smoothstep(.988,1.,fract(g*7.+dot(vd,vec3(9.,5.,11.))*1.6)) * step(.72,g) * smoothstep(26.,5.,length(cameraPosition-vW));
      totalEmissiveRadiance += vec3(.75,.88,1.)*gl*.7;
      // the light rolling outward, and the warmth it leaves
      float ring = exp(-pow((rr-uWave)/1.7,2.)) + .35*exp(-pow((rr-uWave+3.)/3.6,2.));
      totalEmissiveRadiance += vec3(1.,.66,.26)*ring*uGlow*smoothstep(110.,20.,rr)*.95;`);
  };
  const m = new THREE.Mesh(g, snowMat); m.receiveShadow = true; scene.add(m);
}

/* ---------- sky ---------- */
const skyU = { uB: { value: 0 }, uAur: { value: 0 }, uWarm: { value: 0 } };
scene.add(new THREE.Mesh(new THREE.SphereGeometry(600, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform float uB,uAur,uWarm;
    float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
    float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),e=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5); return mix(mix(a,b,f.x),mix(c,e,f.x),f.y); }
    void main(){
      vec3 n = normalize(d); float y = n.y;
      vec3 c = mix(vec3(.026,.052,.100), vec3(.0045,.010,.030), smoothstep(-.02,.55,y));
      c += vec3(.050,.040,.055)*exp(-max(y,0.)*9.);
      c += vec3(.16,.062,.022)*uWarm*exp(-max(y,0.)*7.);
      vec3 p = n*170.; vec3 i = floor(p); float s = h(i); vec3 f = fract(p)-.5;
      float tw = .7+.3*sin(uB*1.7+s*600.);
      c += step(.9925,s)*smoothstep(.32,.0,length(f))*mix(vec3(.75,.85,1.),vec3(1.,.86,.66),h(i+3.))*tw*1.25*smoothstep(.0,.16,y);
      // northern lights: two curtains, in the brand's green with a warm hem
      float az = atan(n.x,-n.z);
      for(int k=0;k<2;k++){ float fk=float(k);
        float base = .15+.075*fk + .05*sin(az*2.3+uB*.045+fk*2.1) + .028*sin(az*5.1-uB*.07+fk);
        float v = (y-base)/(.23+.05*fk);
        float ray = .45+.55*n2(vec2(az*26.+uB*.16+fk*9., 3.+uB*.03)); ray *= .55+.45*n2(vec2(az*7.-uB*.05, fk*5.));
        float a = smoothstep(0.,.07,v)*exp(-max(v,0.)*3.1)*ray*smoothstep(2.9,.9,abs(az+.25-.5*fk));
        c += a*uAur*mix(vec3(.08,.62,.34), vec3(.12,.30,.62), clamp(v*1.1,0.,1.))*.75;
        c += a*uAur*vec3(.75,.24,.10)*exp(-max(v,0.)*17.)*.42;
      }
      gl_FragColor = vec4(c,1.); }` })));
const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.16, 'rgba(255,255,255,.62)'); g.addColorStop(0.42, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const glow = (color, size, op = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(size); scene.add(s); return s; };
const MOON = new V3(-0.50, 0.285, -0.82).normalize();
{ const m = new THREE.Mesh(new THREE.CircleGeometry(15, 48), new THREE.ShaderMaterial({ fog: false, vertexShader: 'varying vec2 u; void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} void main(){float r=length(u);float s=.78+.3*n(u*2.4+4.)-.16*n(u*6.);gl_FragColor=vec4(vec3(1.,.95,.86)*s*1.25*(1.-.35*r*r),1.);}` }));
  m.position.copy(MOON).multiplyScalar(540); m.lookAt(0, 0, 0); scene.add(m); const g = glow(0x9fb6da, 190, 0.34); g.position.copy(MOON).multiplyScalar(530); }

/* ---------- light ---------- */
scene.add(new THREE.HemisphereLight(0x4a6ea8, 0x1b2a44, 0.62));
const moon = new THREE.DirectionalLight(0xa9c4f2, 1.05);
moon.position.set(-0.52, 0.47, -0.71).multiplyScalar(120); moon.castShadow = true;
Object.assign(moon.shadow.camera, { left: -72, right: 72, top: 72, bottom: -72, near: 10, far: 260 }); moon.shadow.mapSize.set(4096, 4096); moon.shadow.bias = -0.0009; moon.shadow.radius = 3;
scene.add(moon);
const treeLight = new THREE.PointLight(0xffb35c, 0, 70, 1.7); treeLight.position.set(0, 5, 0); scene.add(treeLight);
const starLight = new THREE.PointLight(0xffdf9e, 0, 150, 1.4); starLight.position.set(0, 13, 0); scene.add(starLight);
const wandLight = new THREE.PointLight(0xffc56e, 0, 26, 1.8); scene.add(wandLight);

/* ---------- where the spark flies ---------- */
const spine = new THREE.CatmullRomCurve3([[-31, 3.4, 50], [-25, 3.6, 44], [-17, 4.4, 37], [-8, 3.7, 32], [0, 4.6, 27.5], [8, 4.0, 22], [12, 4.6, 14], [11, 4.2, 6]].map((a) => new V3(...a)));
const NOTES = [0, 1.5, 2, 3, 4, 5, 6, 7, 8, 8.5, 9, 9.5, 10, 11.5, 12, 13, 14].map((b) => 8 + b);
const spineAt = (b) => spine.getPoint(clamp((b - 4) / 21));
const side = new V3(), up = new V3(0, 1, 0);
const notePos = NOTES.map((b, i) => { const u = clamp((b - 4) / 21), t = spine.getTangent(u); side.crossVectors(t, up).normalize(); return spine.getPoint(u).addScaledVector(side, (i % 2 ? 1 : -1) * (1.5 + 0.8 * rnd())).add(new V3(0, (rnd() - 0.35) * 1.9, 0)); });
const TOP = 12.9, STAR_AT = 40;
const spiral = (b) => { const u = clamp((b - 24) / 16), e = mix(u, u * u, 0.35), r = mix(7.4, 0.5, e ** 1.15), a = 0.5 + e * TAU * 3.6; return new V3(Math.sin(a) * r, 0.9 + e * (TOP - 0.9), Math.cos(a) * r); };
const wandKeys = [[-1, new V3(-40, 9, 62)], [3, new V3(-34, 5.5, 53)], [6, new V3(-29, 4.4, 47.5)], ...NOTES.map((b, i) => [b, notePos[i]])];
const hermite = (keys, b) => {
  let k = 0; while (k < keys.length - 2 && b > keys[k + 1][0]) k++;
  const P = (i) => keys[clamp(i, 0, keys.length - 1)], [t0, p0] = P(k), [t1, p1] = P(k + 1), h = t1 - t0, u = clamp((b - t0) / h);
  const m = (i) => { const a = P(i - 1), c = P(i + 1); return c[0] === a[0] ? new V3() : c[1].clone().sub(a[1]).multiplyScalar(h / (c[0] - a[0])); };
  const u2 = u * u, u3 = u2 * u;
  return p0.clone().multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(m(k), u3 - 2 * u2 + u).addScaledVector(p1, -2 * u3 + 3 * u2).addScaledVector(m(k + 1), u3 - u2);
};
const wand = (b) => { const a = hermite(wandKeys, Math.min(b, 22)); if (b <= 21.5) return a; const s = spiral(b), k = io((b - 21.5) / 3.2); return a.lerp(s, k).add(new V3(0, Math.sin(k * Math.PI) * 1.6, 0)); };

/* ---------- camera ---------- */
const orbit = (b) => { const u = clamp((b - 24) / 16), a = mix(0.95, 3.95, io(u) * 0.55 + u * 0.45); const r = (TALL ? 1.3 : 1) * mix(16.5, 14.6, u); return [new V3(Math.sin(a) * r, mix(3.4, 9.4, ss(0, 1, u)), Math.cos(a) * r), new V3(0, mix(4.2, 9.2, ss(0.1, 1, u)), 0)]; };
const follow = (b) => { const p = spineAt(b - 3.7).add(new V3(0, 0.75, 0)), l = wand(b + 0.35).lerp(spineAt(b + 1.2), mix(0.45, 0.86, ss(11, 16, b))); return [p, l]; };
const END_A = 0.06;
const far = [[40, ...orbit(40)], [42, new V3(-15, 11.2, -13), new V3(0, 11, 0)], [46, new V3(-37, 17.5, -9), new V3(0, 9.2, 0)], [50.5, new V3(-42, 20.5, 32), new V3(0, 12, -4)], [54.5, new V3(-15, 14, 49), new V3(0, 10.4, -4)], [58, new V3(1.5, 7.6, TALL ? 46 : 38), new V3(0, 8.6, 0)], [66, new V3(2.2, 6.6, TALL ? 43 : 34.5), new V3(0, 8.6, 0)], [81, new V3(3, 6.2, TALL ? 40.5 : 31.5), new V3(0, 8.6, 0)]];
function camera(b) {
  let p, l;
  if (b < 24) {
    [p, l] = follow(b);
    if (b < 9) { const k = ss(0.5, 7, b); p.lerp(new V3(-33.5 + b * 0.28, 3.1 + b * 0.02, 58.5 - b * 0.5), 1 - k); l.lerp(new V3(-15 + b * 0.2, 7.6, 20), 1 - ss(3, 8.5, b)); }
    l.y += 1.5 * ss(4, 7, b) * (1 - ss(8, 12, b));
    if (b > 16) { const [p2, l2] = orbit(24), k = ss(16, 24, b); p.lerp(p2, k); l.lerp(l2, k); }
  } else if (b < 40) [p, l] = orbit(b);
  else { p = hermite(far.map((k) => [k[0], k[1]]), b); l = hermite(far.map((k) => [k[0], k[2]]), b); }
  const hit = b > STAR_AT ? Math.exp(-(b - STAR_AT) * 1.5) * 0.16 : 0;
  p.x += Math.sin(b * 0.9) * 0.05 + Math.sin(b * 41) * hit; p.y += Math.cos(b * 0.7) * 0.05 + Math.cos(b * 37) * hit;
  if (b < 12) { let hi = 0; for (let d = 0; d < 9; d += 1.5) hi = Math.max(hi, land(mix(p.x, l.x, d / 30), mix(p.z, l.z, d / 30))); p.y = Math.max(p.y, hi + mix(3.3, 1.6, ss(4, 11, b))); }
  p.y = Math.max(p.y, land(p.x, p.z) + 1.1);
  cam.position.copy(p); cam.up.set(Math.sin(b * 0.31) * 0.012, 1, 0); cam.lookAt(l);
  const punch = b > STAR_AT ? Math.exp(-(b - STAR_AT) * 1.1) * 3.5 : 0; cam.fov = (TALL ? 62 : 38) + punch;
  const k = io((b - 53) / 6);                                // the tree steps aside for the words
  cam.setViewOffset(W, H, TALL ? 0 : -W * 0.205 * k, TALL ? -H * 0.175 * k : 0, W, H); cam.updateProjectionMatrix();
  return cam.position.clone();
}

/* ---------- pines ---------- */
const pine = (() => {
  const parts = [], tr = new THREE.CylinderGeometry(0.16, 0.24, 1.2, 7); tr.translate(0, 0.5, 0);
  const paint = (g, f) => { g = g.toNonIndexed(); g.computeVertexNormals(); const n = g.attributes.normal, p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(f(p, n, i), i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g; };
  parts.push(paint(tr, () => [0.1, 0.07, 0.05]));
  for (let k = 0; k < 7; k++) {
    const r = 1.74 * (1 - k / 7.5), h = 1.5 - k * 0.1, g = new THREE.ConeGeometry(r, h, 18, 3, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), e = 0.5 - y / h, a = Math.atan2(p.getX(i), p.getZ(i)), j = 1 + e * 0.2 * Math.sin(a * 9 + k * 2.1) + e * 0.1 * Math.sin(a * 5 + k); p.setX(i, p.getX(i) * j); p.setZ(i, p.getZ(i) * j); p.setY(i, y - e * e * 0.22 * (1 + 0.6 * Math.sin(a * 9 + k))); }
    g.translate(0, 1.1 + k * 0.68, 0);
    parts.push(paint(g, (pp, n, i) => { const w = ss(0.30, 0.62, n.getY(i) + 0.26 * noise(pp.getX(i) * 4 + k * 3, pp.getZ(i) * 4)); return [mix(0.020, 0.80, w), mix(0.075, 0.87, w), mix(0.055, 0.97, w)]; }));
  }
  return mergeGeometries(parts);
})();
const HOUSES = [[-27, 9, 0.7], [-34, -4, 1.1], [-24, -17, 1.0], [-13, -29, 0.2], [2, -34, -0.1], [17, -29, -0.4], [29, -19, -0.8], [36, -5, -1.2], [31, 10, -1.6], [40, 20, -1.7], [-40, 17, 1.3], [-45, -18, 0.9], [-29, -34, 0.6], [45, -27, -0.8], [12, -46, -0.2], [-6, -50, 0.1], [52, 4, -1.4], [-55, 3, 1.4]];
const pines = [];
{
  const way = []; for (let b = -1; b < 24; b += 0.25) { const c = camera(b); way.push([c.x, c.z, 3.9]); const w2 = wand(b); way.push([w2.x, w2.z, 3.2]); } for (let b = 54; b < 81; b++) { const c = camera(b); way.push([c.x, c.z, 7]); }
  const near = (x, z, s = 1.2) => way.some(([wx, wz, d]) => Math.hypot(wx - x, wz - z) < d + s * 0.9);
  let guard = 0;
  while (pines.length < 760 && guard++ < 20000) {
    const a = rnd() * TAU, r = 19 + (rnd() ** 0.72) * 104, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (fbm(x * 0.05, z * 0.05) < 0.40 && rnd() < 0.8) continue;
    if (near(x, z) || HOUSES.some(([hx, hz]) => Math.hypot(hx - x, hz - z) < 5.4) || pines.some((p) => Math.hypot(p.x - x, p.z - z) < 1.9)) continue;
    if (Math.abs(x + 4) < 7.5 && z > 18 && z < 60) continue;                                    // the view for the greeting
    pines.push({ x, z, y: land(x, z) - 0.15, s: 0.85 + rnd() * 1.25, r });
  }
  // A few close to the first camera, to fly between.
  [[-38, 45, 2.0], [-19, 48, 2.2], [-27, 35, 1.8], [-11, 42.5, 1.9], [-7, 24.5, 1.6], [-20, 29, 1.7], [-31, 38, 1.6]].filter(([x, z, s]) => !near(x, z, s)).forEach(([x, z, s]) => pines.push({ x, z, y: land(x, z) - 0.15, s, r: Math.hypot(x, z) }));
  const im = new THREE.InstancedMesh(pine, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), pines.length), o = new THREE.Object3D();
  pines.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set((rnd() - 0.5) * 0.07, rnd() * TAU, (rnd() - 0.5) * 0.07); o.scale.set(p.s, p.s * (0.92 + rnd() * 0.3), p.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
}

/* ---------- lights that wake with the wave ---------- */
const waveU = { uWave: { value: -10 }, uB: { value: 0 }, uPx: { value: H / 1080 }, uFog: { value: 0.0105 }, uMap: { value: soft } };
const bulbs = (list, cls) => {                                // {p:V3, c:Color, s:size, d:distance, k:phase}
  const g = new THREE.BufferGeometry(), n = list.length, P = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n * 3);
  list.forEach((b, i) => { b.p.toArray(P, i * 3); b.c.toArray(C, i * 3); S.set([b.s, b.d, b.k], i * 3); });
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('col', new THREE.BufferAttribute(C, 3)); g.setAttribute('sdk', new THREE.BufferAttribute(S, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: waveU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 col, sdk; uniform float uWave,uB,uPx,uFog; varying vec3 vC;
      void main(){ vec4 m = modelViewMatrix*vec4(position,1.); float z=-m.z; float on = smoothstep(0.,2.6,uWave-sdk.y);
        float hit = exp(-pow((uWave-sdk.y-1.)/2.4,2.)); float tw = ${cls === 'steady' ? '1.' : '.62+.38*sin(uB*3.14159+sdk.z*6.2832)'};
        vC = col*(on*tw+hit*1.6)*exp(-pow(uFog*z,2.)*.55); float px = sdk.x*uPx*${TALL ? '620' : '1050'}./z; gl_PointSize = clamp(px,1.6,90.); vC *= min(1.,px/1.6); gl_Position = projectionMatrix*m; }`,
    fragmentShader: 'uniform sampler2D uMap; varying vec3 vC; void main(){ gl_FragColor = vec4(vC*texture2D(uMap,gl_PointCoord).r,1.); }' }));
  m.frustumCulled = false; scene.add(m); return m;
};
const PAL = ['#ffb347', '#ff7a3c', '#ffe2a0', '#58d68d', '#ff5a36', '#ffd166'].map((c) => new THREE.Color(c));
{
  const L = [];
  for (const p of pines) if (p.r < 74 && rnd() < 0.62) { const n = Math.round(16 * p.s); for (let i = 0; i < n; i++) { const u = i / n, a = u * TAU * 3.4 + p.x, r = 1.62 * p.s * (1 - u * 0.9); L.push({ p: new V3(p.x + Math.sin(a) * r, p.y + p.s * (0.85 + u * 4.9), p.z + Math.cos(a) * r), c: PAL[(i + Math.round(p.z)) % 6 < 0 ? 0 : (i + Math.abs(Math.round(p.z))) % 6].clone().multiplyScalar(1.5), s: 0.30, d: p.r, k: rnd() }); } }
  bulbs(L);
}

/* ---------- the village ---------- */
{
  const wall = [], roof = [], win = [], pools = [];
  HOUSES.forEach(([x, z, a], i) => {
    const y = land(x, z) - 0.1, w = 3.1 + (i % 3) * 0.55, d = 2.7 + (i % 2) * 0.7, h = 1.75 + (i % 4) * 0.22, M = new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z);
    const b = new THREE.BoxGeometry(w, h + 1.4, d); b.translate(0, h / 2 - 0.7, 0); b.applyMatrix4(M); wall.push(b);
    const sh = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, w * 0.42)]), gb = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); gb.translate(0, h, -d / 2); gb.applyMatrix4(M); wall.push(gb.toNonIndexed ? gb : gb);
    for (const s of [-1, 1]) { const L = Math.hypot(w / 2, w * 0.42) + 0.5, r = new RoundedBoxGeometry(L, 0.3, d + 0.75, 2, 0.13); r.translate(-L / 2 + 0.1, 0.12, 0); r.rotateZ(Math.atan2(w * 0.42, w / 2)); r.translate(0, h + w * 0.42, 0); if (s < 0) r.rotateY(Math.PI); r.applyMatrix4(M); roof.push(r); }
    const ch = new THREE.BoxGeometry(0.42, 1.5, 0.42); ch.translate(w * 0.24, h + w * 0.4, d * 0.2); ch.applyMatrix4(M); wall.push(ch);
    const cap = new RoundedBoxGeometry(0.56, 0.2, 0.56, 2, 0.08); cap.translate(w * 0.24, h + w * 0.4 + 0.8, d * 0.2); cap.applyMatrix4(M); roof.push(cap);
    const dist = Math.hypot(x, z), W2 = (px, py, pz, ry, ww, hh) => { const g = new THREE.PlaneGeometry(ww, hh); g.rotateY(ry); g.translate(px, py, pz); g.applyMatrix4(M); g.setAttribute('dk', new THREE.BufferAttribute(new Float32Array([0, 1, 2, 3].flatMap(() => [dist, rnd() * 0 + (i * 0.37) % 1])), 2)); win.push(g); };
    for (const s of [-1, 1]) { W2(-w * 0.27, h * 0.56, s * (d / 2 + 0.02), s > 0 ? 0 : Math.PI, 0.62, 0.78); W2(w * 0.27, h * 0.56, s * (d / 2 + 0.02), s > 0 ? 0 : Math.PI, 0.62, 0.78); W2(0, h + w * 0.13, s * (d / 2 + 0.02), s > 0 ? 0 : Math.PI, 0.46, 0.46); W2(s * (w / 2 + 0.02), h * 0.56, 0, s * Math.PI / 2, 0.7, 0.78); }
    pools.push({ x, y, z, d: dist, r: 7.5 });
  });
  const clean = (l) => mergeGeometries(l.map((g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); return g; }));
  const wm = new THREE.Mesh(clean(wall), new THREE.MeshStandardMaterial({ color: 0x4a2c1c, roughness: 0.9 })), rm = new THREE.Mesh(clean(roof), new THREE.MeshStandardMaterial({ color: 0xe6eefb, roughness: 0.9 }));
  wm.castShadow = rm.castShadow = wm.receiveShadow = rm.receiveShadow = true; scene.add(wm, rm);
  const gw = mergeGeometries(win);
  scene.add(new THREE.Mesh(gw, new THREE.ShaderMaterial({ uniforms: waveU, vertexShader: 'attribute vec2 dk; uniform float uWave,uB; varying float vI; varying vec2 u; void main(){ u=uv; float o=uWave-dk.x; vI = .05+smoothstep(0.,1.8,o)*(1.+.07*sin(uB*2.+dk.y*40.))+1.5*exp(-pow((o-1.)/1.6,2.)); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying float vI; varying vec2 u; void main(){ vec2 a=abs(u-.5); float bar = step(.035,a.x)*step(.035,a.y)*step(a.x,.45)*step(a.y,.45); vec3 c = mix(vec3(1.,.42,.12),vec3(1.,.74,.36),u.y); gl_FragColor=vec4(c*vI*1.55*(bar*.92+.08),1.); }' })));
  // warm light on the snow round each house
  const pg = [], up2 = 0.24; pools.forEach((p) => { const g = new THREE.CircleGeometry(p.r, 40); g.rotateX(-Math.PI / 2); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const X = a.getX(i) + p.x, Z = a.getZ(i) + p.z; a.setXYZ(i, X, land(X, Z) + up2, Z); } g.setAttribute('dk', new THREE.BufferAttribute(new Float32Array(a.count * 2).map((_, i) => (i % 2 ? 0 : p.d)), 2)); pg.push(g); });
  scene.add(new THREE.Mesh(mergeGeometries(pg), new THREE.ShaderMaterial({ uniforms: waveU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec2 dk; uniform float uWave; varying float vI; varying vec2 u; void main(){u=uv*2.-1.;vI=smoothstep(0.,3.,uWave-dk.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float vI; varying vec2 u; void main(){float r=length(u);gl_FragColor=vec4(vec3(1.,.50,.16)*vI*.34*pow(max(0.,1.-r),1.8),1.);}' })));
}

/* ---------- the words ---------- */
const WORDS = 'Joy Rest Cocoa Lights Family Snow Friends Cookies Music Naps Laughter Candles Stories Pie Hugs Peace Mittens Games Thanks Movies Cinnamon Carols Wonder Warmth Socks Sledding Kindness Hope Pajamas Puzzles Fireside Starlight Love Sweaters Ribbons Presents Tea Dancing Home Together'.split(' ');
const TONES = [['#17703f', '#ffffff'], ['#dff0e6', '#0f4a2d'], ['#c4501f', '#ffffff'], ['#0f5a34', '#ffffff'], ['#f3c95f', '#3a2c07'], ['#17703f', '#ffffff']];
const TW = 1.74, TH = 0.74, box = new RoundedBoxGeometry(TW, TH, 0.13, 3, 0.062);
const wordTex = {};
const texOf = (w, fg) => (wordTex[w + fg] ||= (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 218; const x = c.getContext('2d'); x.font = '650 88px Archivo'; x.textAlign = 'center'; x.textBaseline = 'middle'; const m = x.measureText(w).width; if (m > 440) x.font = `650 ${Math.floor((88 * 440) / m)}px Archivo`; x.fillStyle = fg; x.fillText(w, 256, 114); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.SRGBColorSpace; return t; })());
await document.fonts.load('650 88px Archivo'); await document.fonts.load('600 88px Fraunces'); await document.fonts.load('500 40px Archivo');
const RINGS = 10, tiles = [];
{
  const face = new THREE.PlaneGeometry(TW * 0.96, TW * 0.96 * (218 / 512));
  let n = 0;
  for (let k = 0; k < RINGS; k++) {                          // each ring is a row of the table
    const r = mix(5.35, 0.98, (k / (RINGS - 1)) ** 0.94), count = Math.max(3, Math.round((TAU * r) / (TW + 0.17)));
    for (let j = 0; j < count; j++) {
      const [bg, fg] = TONES[(j * 5 + k * 2 + (j % 3)) % 6], w = WORDS[(n * 7) % WORDS.length];
      const mat = new THREE.MeshStandardMaterial({ color: bg, roughness: 0.42, metalness: 0.02, emissive: bg, emissiveIntensity: 0.05 });
      const tm = new THREE.MeshBasicMaterial({ map: texOf(w, fg), transparent: true, depthWrite: false });
      const g = new THREE.Group(), f = new THREE.Mesh(face, tm), bk = new THREE.Mesh(face, tm); f.position.z = 0.072; bk.position.z = -0.072; bk.rotation.y = Math.PI;
      const body = new THREE.Mesh(box, mat); g.add(body, f, bk); scene.add(g);
      tiles.push({ g, mat, tm, k, r, a0: (j / count) * TAU + k * 0.37, y: 1.0 + k * 1.07, dock: 24.4 + k * 1.46 + (j / count) * 1.45, seed: rnd(), n });
      n++;
    }
  }
}
// Seventeen of them wait along the way, one for each note; the rest drift round the clearing.
{
  const order = tiles.slice().sort((a, b) => a.seed - b.seed);
  order.forEach((t, i) => {
    if (i < NOTES.length) { t.note = NOTES[i]; t.f = notePos[i].clone(); const v = wand(NOTES[i] + 0.3).sub(wand(NOTES[i] - 0.6)); t.yaw = Math.atan2(-v.x, -v.z) + (rnd() - 0.5) * 0.7; }
    else { const a = rnd() * TAU, r = 7.5 + rnd() * 10; t.f = new V3(Math.sin(a) * r, 2 + rnd() * 9.5, Math.cos(a) * r); t.yaw = rnd() * TAU; }
  });
  // words anyone can read first
  const first = ['Joy', 'Rest', 'Cocoa', 'Lights', 'Family', 'Snow', 'Friends', 'Cookies', 'Music', 'Naps', 'Laughter', 'Candles', 'Stories', 'Pie', 'Hugs', 'Peace', 'Thanks'];
  order.slice(0, 17).forEach((t, i) => { const m = texOf(first[i], '#' + (new THREE.Color(t.mat.color).getHSL({}).l > 0.42 ? '0f3a24' : 'ffffff')); t.tm.map = m; });
}
// Inside the rings: a dark heart, so that the far side does not show through.
const heart = new THREE.Mesh(new THREE.ConeGeometry(5.0, 12.2, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x0b2f1d, roughness: 1, side: THREE.DoubleSide, emissive: 0x0c3a20, emissiveIntensity: 0.4 })); heart.position.y = 6.2; scene.add(heart); renderer.localClippingEnabled = true; const cut = new THREE.Plane(new V3(0, -1, 0), 0); heart.material.clippingPlanes = [cut];
const string = []; for (let i = 0; i < 260; i++) { const u = i / 260, a = u * TAU * 9.5, y = 0.75 + u * 11.2, r = mix(5.62, 0.72, u); string.push({ p: new V3(Math.sin(a) * r, y, Math.cos(a) * r), c: PAL[i % 6].clone().multiplyScalar(1.7), s: 0.36, d: 0.2 + u * 1.2, k: (i % 6) / 6 }); }
const treeBulbs = bulbs(string);

/* ---------- star ---------- */
const star = new THREE.Group();
{
  const s = new THREE.Shape(), K = 0.16; s.moveTo(0, 1); s.quadraticCurveTo(K * 0.6, K * 0.6, 1, 0); s.quadraticCurveTo(K * 0.6, -K * 0.6, 0, -1); s.quadraticCurveTo(-K * 0.6, -K * 0.6, -1, 0); s.quadraticCurveTo(-K * 0.6, K * 0.6, 0, 1);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.06, bevelSegments: 3, curveSegments: 16 }); g.translate(0, 0, -0.05);
  var starMat = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb63e, emissiveIntensity: 1, roughness: 0.25, metalness: 0.4 });
  const a = new THREE.Mesh(g, starMat), b = new THREE.Mesh(g, starMat); b.scale.setScalar(0.62); b.rotation.z = Math.PI / 4; const c2 = new THREE.Mesh(g, starMat); c2.rotation.y = Math.PI / 2; star.add(a, b, c2); star.position.set(0, TOP + 0.25, 0); scene.add(star);
}
const starGlow = glow(0xffc768, 1, 0), starGlow2 = glow(0xff8a3c, 1, 0);
const rays = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { uI: { value: 0 }, uB: { value: 0 } }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u; void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 u; uniform float uI,uB; void main(){float r=length(u),a=atan(u.y,u.x);float f=pow(.5+.5*cos(a*4.),26.)+.35*pow(.5+.5*cos(a*4.+3.14159),40.)+.13*pow(.5+.5*sin(a*11.+uB*.12),5.);gl_FragColor=vec4(vec3(1.,.74,.36)*f*uI*pow(max(0.,1.-r),2.6),1.);}' })); scene.add(rays);

/* ---------- sparks: from the wand, and from the fireworks ---------- */
const NP = 5200, sp = new THREE.BufferGeometry(), sP = new Float32Array(NP * 3), sC = new Float32Array(NP * 3), sS = new Float32Array(NP);
sp.setAttribute('position', new THREE.BufferAttribute(sP, 3)); sp.setAttribute('col', new THREE.BufferAttribute(sC, 3)); sp.setAttribute('s', new THREE.BufferAttribute(sS, 1));
const sparks = new THREE.Points(sp, new THREE.ShaderMaterial({ uniforms: { uMap: { value: soft }, uPx: { value: (H / 1080) * (TALL ? 620 : 1050) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'attribute vec3 col; attribute float s; uniform float uPx; varying vec3 c; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); float px=s*uPx/max(.3,-m.z); gl_PointSize=clamp(px,1.3,120.); c=col*min(1.,px/1.3)*smoothstep(.6,2.2,-m.z); gl_Position=projectionMatrix*m; }', fragmentShader: 'uniform sampler2D uMap; varying vec3 c; void main(){ gl_FragColor=vec4(c*texture2D(uMap,gl_PointCoord).r,1.); }' })); sparks.frustumCulled = false; scene.add(sparks);
const P1 = Array.from({ length: 1500 }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
const SHOWS = [[56, -17, 27, -46, 1], [57.5, 13, 31, -52, 3], [59, -3, 35, -56, 0], [61, 22, 25, -46, 2], [62.5, -24, 32, -54, 4], [64, 7, 30, -48, 5], [66, -12, 35, -56, 3], [67.5, 18, 33, -52, 1], [70, 0, 34, -50, 2], [70.5, -21, 27, -48, 0], [71, 23, 29, -50, 4], [73.5, -9, 33, -54, 5], [74.5, 13, 28, -48, 2]];
const SHELL = Array.from({ length: 210 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 210, a = i * 2.39996, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r, 0.86 + rnd() * 0.28]; });
const tmpC = new THREE.Color(), GOLD = new THREE.Color('#ffc163'), CREAM = new THREE.Color('#fff0cf');
function setSparks(b) {
  let i = 0; const add = (x, y, z, c, k, s) => { if (i >= NP) return; sP[i * 3] = x; sP[i * 3 + 1] = y; sP[i * 3 + 2] = z; sC[i * 3] = c.r * k; sC[i * 3 + 1] = c.g * k; sC[i * 3 + 2] = c.b * k; sS[i] = s; i++; };
  if (b < 46) for (let n = 0; n < P1.length; n++) {          // the tail: each grain was dropped at its own moment
    const [r1, r2, r3, r4, r5] = P1[n], life = 1.4 + r1 * 3.6, cyc = 5.2, born = Math.floor((b - r2 * cyc) / cyc) * cyc + r2 * cyc, age = b - born;
    if (age < 0 || age > life || born > STAR_AT || born < -1) continue;
    const p = wand(born), a = r3 * TAU, sp2 = 0.11 + r4 * 0.42, u = age / life;
    add(p.x + Math.cos(a) * sp2 * age, p.y + (r5 - 0.45) * 0.5 * age - 0.05 * age * age, p.z + Math.sin(a) * sp2 * age, r1 > 0.6 ? CREAM : GOLD, (1 - u) ** 1.6 * 1.5 * (0.7 + 0.3 * Math.sin(b * 9 + n)), 0.05 + r5 * 0.13);
  }
  for (const t of tiles) if (t.note !== undefined && b >= t.note && b < t.note + 2.2) {      // a word is lit
    const u = (b - t.note) / 2.2; for (let n = 0; n < 34; n++) { const [r1, r2, r3, r4] = P1[(n * 13 + t.n * 31) % 1500], a = r1 * TAU, v = (0.7 + r3 * 1.9) * out3(u); add(t.f.x + Math.cos(a) * v, t.f.y + (r2 - 0.4) * 2.2 * out3(u) - u * u * 0.5, t.f.z + Math.sin(a) * v, r4 > 0.5 ? CREAM : GOLD, (1 - u) ** 1.7 * 1.9, 0.07 + r4 * 0.1); }
  }
  if (b >= STAR_AT && b < 47) { const u = (b - STAR_AT) / 7, e = 1 - Math.exp(-u * 4.2); for (let n = 0; n < 700; n++) { const s = SHELL[n % 210], [r1, r2, r3] = P1[n], v = (3 + r1 * 11) * e; add(s[0] * v + (r2 - 0.5), TOP + s[1] * v * 0.8 - u * u * 9 * (0.4 + r3), s[2] * v + (r3 - 0.5), n % 3 ? GOLD : CREAM, (1 - u) ** 1.5 * 2.4, 0.09 + r2 * 0.16); } }
  for (const [t0, x, y, z, ci] of SHOWS) { const age = b - t0; if (age < -1.4 || age > 6) continue;
    if (age < 0) { const u = 1 + age / 1.4; for (let n = 0; n < 26; n++) { const w = u - n * 0.012; if (w > 0) add(x * 0.86 + x * 0.14 * w, mix(2, y, out3(w)), z, GOLD, (1 - n / 26) * 0.9, 0.35 - n * 0.008); } continue; }
    tmpC.copy(PAL[ci]); const R = 9.5 * (1 - Math.exp(-age * 1.15)), fall = 0.24 * age * age, fade = Math.exp(-age * 0.62) * (age < 4.5 ? 1 : (6 - age) / 1.5);
    for (let n = 0; n < 210; n++) { const s = SHELL[n]; for (let k = 0; k < 3; k++) { const Rk = 9.5 * (1 - Math.exp(-Math.max(0, age - k * 0.13) * 1.15)) * s[3]; add(x + s[0] * Rk, y + s[1] * Rk - fall * (1 - k * 0.1), z + s[2] * Rk, k || n % 7 ? tmpC : CREAM, fade * [2.1, 0.8, 0.35][k] * (age > 2 ? 0.55 + 0.45 * Math.sin(b * 11 + n * 2.3) : 1), 0.5 - k * 0.1); } }
  }
  sp.setDrawRange(0, i); for (const k of ['position', 'col', 's']) sp.attributes[k].needsUpdate = true;
}

/* ---------- falling snow ---------- */
const flakeU = { uB: { value: 0 }, uCam: { value: new V3() }, uMap: { value: soft }, uPx: { value: (H / 1080) * (TALL ? 620 : 1050) } };
{
  const n = 5200, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), k = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { p[i] = rnd(); k[i] = rnd(); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: flakeU, transparent: true, depthWrite: false, vertexShader: `attribute vec3 k; uniform float uB,uPx; uniform vec3 uCam; varying float a; void main(){
      vec3 S = vec3(46.,30.,46.); vec3 p = position*S; p.y -= uB*(.55+k.x*.55); p.x += sin(uB*.22+k.y*6.28)*1.1+uB*.10; p.z += cos(uB*.18+k.z*6.28)*1.1;
      p = mod(p-uCam+S*.5,S)-S*.5+uCam; vec4 m = modelViewMatrix*vec4(p,1.); float z=-m.z; float px=(.030+k.z*.045)*uPx/max(z,.3); gl_PointSize=clamp(px,1.2,26.); a = min(1.,px/1.2)*smoothstep(.5,2.5,z)*smoothstep(25.,13.,z)*(.35+.5*k.x); a *= mix(1.,.35,smoothstep(9.,26.,px)); gl_Position=projectionMatrix*m; }`,
    fragmentShader: 'uniform sampler2D uMap; varying float a; void main(){ gl_FragColor=vec4(vec3(.80,.88,1.),a*texture2D(uMap,gl_PointCoord).r); }' })); m.frustumCulled = false; scene.add(m);
}
const wandGlow = glow(0xffd08a, 1.5), wandCore = glow(0xffffff, 0.5);

/* ---------- finishing ---------- */
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(1); comp.setSize(W, H);
comp.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.55, 0.72, 0.82); bloom.setSize(W / 2, H / 2); const bs = bloom.setSize.bind(bloom); bloom.setSize = () => bs(W / 2, H / 2); comp.addPass(bloom);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uB: { value: 0 }, uFlash: { value: 0 }, uDim: { value: 0 }, uIn: { value: 1 }, uEx: { value: 1.2 }, uTall: { value: TALL ? 1 : 0 }, uText: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform float uB,uFlash,uDim,uIn,uEx,uTall,uText;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 c=u-.5; float r2=dot(c,c); vec2 o=c*r2*.0038;                 // a trace of lens fringe at the edge
      vec3 x=vec3(texture2D(tDiffuse,u+o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-o).b);
      x += vec3(1.,.80,.50)*uFlash; x*=uEx; x*=1.-.95*r2;
      float shade = mix(smoothstep(.62,.05,u.x)*.62, smoothstep(.42,.86,u.y)*.55, uTall); x*=1.-shade*uText;   // calm behind the words
      x = aces(x); x = pow(x,vec3(1./2.2)); float l=dot(x,vec3(.3,.59,.11)); x = mix(vec3(l),x,1.1);
      x = mix(x, x*vec3(.94,1.,1.07), (1.-l)*.5); x += (h(u*vec2(1920.,1080.)+fract(uB*7.31)*91.)-.5)*.018;
      gl_FragColor=vec4(x*uIn*(1.-uDim),1.); }` });
comp.addPass(grade);

/* ---------- words on the picture ---------- */
const out = document.createElement('canvas'); out.width = W; out.height = H; const X = out.getContext('2d');
const U = TALL ? W / 1080 : H / 1080;
function line(t, x, y, size, { font = 'Fraunces', wt = 600, color = '#faf8f4', align = 'left', b, at, glow: gl = 0, spread = 0.055, track = -0.02, gone = 1e9, fade = 0.9 }) {
  if (b < at || b > gone + 1.2) return; X.save(); X.font = `${wt} ${size}px ${font}`; X.textBaseline = 'alphabetic'; X.textAlign = 'left';
  const sp2 = track * size, ws = [...t].map((c) => X.measureText(c).width), kern = [...t].map((c, i) => (i ? X.measureText(t[i - 1] + c).width - ws[i - 1] - ws[i] : 0)); const w = ws.reduce((a, v, i) => a + v + sp2 + kern[i], -sp2);
  let px = align === 'center' ? x - w / 2 : x; const g = 1 - ss(gone, gone + 1, b);
  [...t].forEach((c, i) => { px += kern[i]; const k = out3((b - at - i * spread) / fade); if (k > 0) { X.globalAlpha = k * g; X.fillStyle = color; if (gl) { X.shadowColor = color; X.shadowBlur = gl * size * (0.5 + 0.9 * (1 - k)); } X.fillText(c, px, y + (1 - k) * size * 0.32 - (1 - g) * size * 0.1); } px += ws[i] + sp2; }); X.restore();
}
function logo(x, y, s, a) { X.save(); X.globalAlpha = a; X.fillStyle = '#faf8f4'; X.beginPath(); X.roundRect(x, y, s, s, s * 0.22); X.fill(); X.strokeStyle = '#17150f'; X.lineWidth = s * 0.062; X.lineCap = 'round'; const k = (v) => s * (0.19 + (v / 24) * 0.62); X.beginPath(); X.moveTo(x + k(4), y + k(20)); X.lineTo(x + k(14), y + k(10)); X.moveTo(x + k(18), y + k(3)); X.lineTo(x + k(18), y + k(8)); X.moveTo(x + k(15.5), y + k(5.5)); X.lineTo(x + k(20.5), y + k(5.5)); X.stroke(); X.restore(); }
function words(b) {
  if (TALL) {
    const cx = W / 2;
    line('One last list', cx, H * 0.245, 136 * U, { align: 'center', b, at: 0.25, gone: 5.3, glow: 0.12 }); line('for this year.', cx, H * 0.245 + 142 * U, 136 * U, { align: 'center', b, at: 1.3, gone: 5.5, color: '#ff9a5e', glow: 0.18 });
    line('Happy', cx, H * 0.165, 196 * U, { align: 'center', b, at: 56, glow: 0.14, spread: 0.12, fade: 1.3 }); line('holidays.', cx, H * 0.165 + 186 * U, 196 * U, { align: 'center', b, at: 57, color: '#ff9a5e', glow: 0.2, spread: 0.12, fade: 1.3 });
    line('Thank you for being part of our year.', cx, H * 0.165 + 292 * U, 43 * U, { align: 'center', b, at: 60, gone: 71.2, font: 'Archivo', wt: 500, track: 0, spread: 0.02 }); line('May your list be full and your inbox empty.', cx, H * 0.165 + 352 * U, 43 * U, { align: 'center', b, at: 64, gone: 71.4, font: 'Archivo', wt: 500, track: 0, spread: 0.02 });
    const a = out3((b - 72) / 1.6); if (a > 0) { const y = H * 0.165 + 252 * U; X.font = `600 ${64 * U}px Fraunces`; const w = X.measureText('Magic Scraper').width, x0 = cx - (w + 108 * U) / 2; logo(x0, y, 84 * U, a); line('Magic Scraper', x0 + 108 * U, y + 62 * U, 64 * U, { b, at: 72, spread: 0.03, track: 0 }); line('magicscraper.app', cx, y + 146 * U, 42 * U, { align: 'center', b, at: 72.8, font: 'Archivo', wt: 500, track: 0, spread: 0.02 }); }
    if (CREDIT) line(CREDIT, cx, H * 0.165 + 458 * U, 33 * U, { align: 'center', b, at: 74, font: 'Archivo', wt: 500, track: 0, spread: 0.012, color: '#e9dfca' });
  } else {
    const x = W * 0.075;
    line('One last list', W / 2, H * 0.37, 168 * U, { align: 'center', b, at: 0.25, gone: 5.3, glow: 0.12 }); line('for this year.', W / 2, H * 0.37 + 172 * U, 168 * U, { align: 'center', b, at: 1.3, gone: 5.5, color: '#ff9a5e', glow: 0.18 });
    line('Happy', x, H * 0.40, 212 * U, { b, at: 56, glow: 0.14, spread: 0.12, fade: 1.3 }); line('holidays.', x, H * 0.40 + 196 * U, 212 * U, { b, at: 57, color: '#ff9a5e', glow: 0.2, spread: 0.12, fade: 1.3 });
    line('Thank you for being part of our year.', x + 6 * U, H * 0.40 + 306 * U, 45 * U, { b, at: 60, gone: 71.2, font: 'Archivo', wt: 500, track: 0, spread: 0.02 }); line('May your list be full and your inbox empty.', x + 6 * U, H * 0.40 + 370 * U, 45 * U, { b, at: 64, gone: 71.4, font: 'Archivo', wt: 500, track: 0, spread: 0.02 });
    const a = out3((b - 72) / 1.6); if (a > 0) { const y = H * 0.40 + 268 * U; logo(x + 6 * U, y, 96 * U, a); line('Magic Scraper', x + 126 * U, y + 46 * U, 60 * U, { b, at: 72, spread: 0.03, track: 0 }); line('magicscraper.app', x + 127 * U, y + 94 * U, 36 * U, { b, at: 72.8, font: 'Archivo', wt: 500, track: 0, spread: 0.02 }); }
    if (CREDIT) line(CREDIT, x + 6 * U, H * 0.93, 32 * U, { b, at: 74, font: 'Archivo', wt: 500, track: 0, spread: 0.012, color: '#e9dfca' });
  }
}

/* ---------- one frame ---------- */
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), eu = new THREE.Euler(), pv = new V3();
let shadowed = false;
function tilePos(t, b, spin) {
  const u = clamp((b - (t.dock - 3.6)) / 3.6), e = u * u * u * (u * (u * 6 - 15) + 10), a1 = t.a0 + spin;
  if (t.da === undefined) {                                  // the way round is chosen once: never the long way
    t.from = Math.atan2(t.f.x, t.f.z); t.r0 = Math.hypot(t.f.x, t.f.z); t.spin = (t.dock - 24) * 0.045;
    let d = (t.a0 + t.spin - t.from) % TAU; if (d < 0) d += TAU; if (d > (t.r0 > 14 ? 3.6 : 4.8)) d -= TAU; t.da = d;
  }
  const w = t.from + (t.da + spin - t.spin) * e, lift = Math.sin(e * Math.PI), k = 1 - e;
  const r = mix(t.r0, t.r, e) + lift * 1.2;
  pv.set(Math.sin(w) * r + Math.sin(b * 0.33 + t.seed * 40) * 0.12 * k, mix(t.f.y, t.y, e) + lift * 1.1 + Math.sin(b * 0.45 + t.seed * 60) * 0.16 * k, Math.cos(w) * r);
  return { u, e, a1 };
}
function draw(b) {
  const spin = b < 24 ? 0 : (b - 24) * 0.045, beat = Math.exp(-((b % 1) + 1e-6) * 3.2);
  const lit = b >= STAR_AT ? 1 : 0, wave = b < STAR_AT ? -10 : (b - STAR_AT) * (4.4 + (b - STAR_AT) * 0.42);
  waveU.uWave.value = snowMat.userData.u.uWave.value = wave; waveU.uB.value = b; snowMat.userData.u.uGlow.value = lit * (1 - ss(50, 56, b));
  skyU.uB.value = b; skyU.uAur.value = mix(0.5, 1, ss(0, 10, b)) * mix(1, 1.45, ss(40, 47, b)); skyU.uWarm.value = ss(41, 52, b) * 0.55;
  camera(b); flakeU.uB.value = b; flakeU.uCam.value.copy(cam.position);
  // the words
  let docked = 0;
  for (const t of tiles) {
    const { u, e, a1 } = tilePos(t, b, spin); if (u >= 1) docked++;
    t.g.position.copy(pv);
    eu.set(Math.sin(b * 0.3 + t.seed * 20) * 0.16, t.yaw + Math.sin(b * 0.21 + t.seed * 30) * 0.3, Math.sin(b * 0.27 + t.seed * 50) * 0.12); qa.setFromEuler(eu);
    eu.set(-0.20, a1, 0, 'YXZ'); qb.setFromEuler(eu); eu.order = 'XYZ'; t.g.quaternion.copy(qa).slerp(qb, e);
    const since = t.note !== undefined && b >= t.note ? b - t.note : -1, land1 = b - t.dock;
    const hit = since >= 0 ? 0.7 * Math.exp(-since * 1.15) : 0, snap = land1 >= 0 ? Math.exp(-land1 * 1.7) : 0, on = Math.max(since >= 0 ? 1 : 0, ss(-2.4, 0, land1));
    const wake = b >= STAR_AT ? Math.exp(-Math.max(0, (b - STAR_AT) * 3 - (RINGS - t.k) * 0.55) * 0.5) * ss(0, 0.4, (b - STAR_AT) * 3 - (RINGS - t.k) * 0.55) : 0;
    t.mat.emissiveIntensity = mix(0.035, 0.24, on) + hit * 0.95 + snap * 0.62 + wake * 0.75 + (b > STAR_AT ? 0.10 + 0.10 * beat * ((t.n + Math.floor(b)) % 2) : 0);
    t.tm.color.setScalar(mix(0.30, 0.94, on) + hit * 0.5); t.g.scale.setScalar(1 + hit * 0.22 + snap * 0.12);
    t.g.visible = t.note !== undefined || b > 14;
    if (t.note === undefined && b < 22) t.g.scale.setScalar(ss(14, 21, b));
    if (b > 20 && e < 1) t.g.scale.multiplyScalar(mix(ss(4, 9.5, pv.distanceTo(cam.position)), 1, ss(21.5, 20, b)));
    if (t.note !== undefined && b < 30 && e < 1) t.g.scale.multiplyScalar(ss(2.6, 5.4, pv.distanceTo(cam.position)));      // not into the lens
  }
  const full = docked / tiles.length; cut.constant = clamp((b - 26.2) / 13.2) * 12.6 - 0.2; heart.visible = b > 26; heart.material.emissiveIntensity = 0.22 + lit * (0.35 + 0.2 * beat);
  treeBulbs.rotation.y = spin; treeBulbs.visible = b >= STAR_AT;
  treeLight.intensity = 46 * full + lit * (26 + 16 * beat); starLight.intensity = lit * (22 + 190 * Math.exp(-(b - STAR_AT) * 0.7));
  // the spark
  const w = wand(b), fly = b < STAR_AT ? ss(-0.5, 1.5, b) : 0; wandGlow.position.copy(w); wandCore.position.copy(w); wandGlow.material.opacity = fly * 0.5; wandCore.material.opacity = fly; wandGlow.scale.setScalar(1.7 + 0.5 * Math.sin(b * 13)); wandCore.scale.setScalar(0.55); wandGlow.visible = wandCore.visible = fly > 0; wandLight.position.copy(cam.position).sub(w).setLength(1.5).add(w).add(new V3(0, 0.9, 0)); wandLight.intensity = fly * mix(6, 26, ss(5.5, 8.5, b));
  setSparks(b);
  // the star
  const sb = b - STAR_AT, pop = sb < 0 ? 0 : 1 - Math.exp(-sb * 5) * Math.cos(sb * 9); star.visible = rays.visible = starGlow.visible = starGlow2.visible = sb >= 0; star.scale.setScalar(Math.max(0.001, pop * 1.02)); star.rotation.y = 0.35 * Math.sin(b * 0.28) + Math.exp(-Math.max(0, sb) * 0.8) * 7;
  const flare = sb < 0 ? 0 : Math.exp(-sb * 0.75), pulse = 0.88 + 0.12 * beat; starMat.emissiveIntensity = 1.5 + flare * 4; starGlow.position.copy(star.position); starGlow2.position.copy(star.position); starGlow.scale.setScalar(5.2 * pulse + flare * 20); starGlow.material.opacity = 0.62; starGlow2.scale.setScalar(13 + flare * 40); starGlow2.material.opacity = 0.13 + flare * 0.2;
  rays.position.copy(star.position); rays.quaternion.copy(cam.quaternion); rays.scale.setScalar(15 + flare * 46); rays.material.uniforms.uI.value = (0.85 + flare * 1.6) * pulse; rays.material.uniforms.uB.value = b;
  // finishing
  const g = grade.uniforms; g.uB.value = b; g.uFlash.value = sb < 0 ? ss(39.2, 40, b) * 0.12 : Math.exp(-sb * 4.5) * 0.85; g.uIn.value = ss(-1.7, 1.1, b); g.uDim.value = ss(78.6, 80.6, b); g.uEx.value = 1.42; g.uText.value = ss(55, 59, b);
  bloom.strength = 0.46 + (sb >= 0 ? 0.10 + flare * 0.38 : 0);
  if (!shadowed) { renderer.shadowMap.needsUpdate = true; shadowed = true; }
  comp.render();
  X.globalAlpha = 1; X.drawImage(renderer.domElement, 0, 0); words(b); const d = 1 - ss(78.6, 80.6, b); if (d < 1 && b > 78) { X.save(); X.globalAlpha = 1 - d; X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.restore(); }
}
document.body.appendChild(out);
window.frame = async (n, quality = 0.95) => { draw(n / 14); const bl = await new Promise((r) => out.toBlob(r, 'image/jpeg', quality)); const a = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); };
draw.tiles = (b) => tiles.map((t) => { tilePos(t, b, b < 24 ? 0 : (b - 24) * 0.045); return pv.toArray(); });
window.probe = (n) => { draw.dry = true; const b = n / 14; camera(b); const d = new V3(); cam.getWorldDirection(d); return [cam.position.toArray(), d.toArray(), wand(b).toArray(), draw.tiles(b)]; };
window.ready = true;
