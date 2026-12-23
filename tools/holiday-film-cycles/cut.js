// The cutting room. Each shot arrives as separate lights; here they are played
// like instruments, on the score's clock (14 frames a beat, 30 fps).
const q = new URLSearchParams(location.search), W = +q.get('w') || 1920, H = +q.get('h') || 1080, DIR = q.get('dir') || 'sh', CREDIT = q.get('credit') || '';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, out3 = (t) => 1 - (1 - clamp(t)) ** 3;
const mul = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear'); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
const VS = `#version 300 es\nin vec2 p; out vec2 u; void main(){ u=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
function prog(fs, vs = VS) { const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; precision highp int;\n' + fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(P, o); } gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); const L = {}; return { P, u: (n) => (L[n] ??= gl.getUniformLocation(P, n)) }; }
const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
function target(w, h) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
function run(pr, dst, set, tex = {}) { gl.useProgram(pr.P); gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : W, dst ? dst.h : H); let i = 0; for (const k in tex) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.uniform1i(pr.u(k), i++); } for (const k in set) { const v = set[k]; if (typeof v === 'number') gl.uniform1f(pr.u(k), v); else gl[`uniform${v.length}fv`](pr.u(k), v); } gl.disable(gl.BLEND); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.drawArrays(gl.TRIANGLES, 0, 3); }

/* ---------- one shot: warp, then mix its lights ---------- */
const LIGHTS = ['sky', 'village', 'bulbsA', 'bulbsB', 'script', 'star'];
const lightP = prog(`in vec2 u; out vec4 o; uniform sampler2D sky,village,bulbsA,bulbsB,script,star,pos,tt;
  uniform vec2 uPan; uniform float uZoom,uB,uSky,uVil,uVilR,uBulb,uBulbZ,uScr,uScrT,uStar,uPar,uFocus,uTw,uTop,uFollow;
  float wr(float t){ return max(smoothstep(uScrT+.018,uScrT-.010,t),step(uTop,t)); }
  float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  void main(){
    vec2 b = (u-.5)/uZoom+.5+uPan*.0;                       // the move: nearer things travel further
    vec2 s = b; for(int i=0;i<3;i++){ float z = 0.; for(int k=0;k<5;k++){ vec2 d = vec2(float(k%3)-1.,float(k/3)*2.-1.)*.004; z += texture(pos,s+d).w; } z/=5.; float par = uFocus/max(z,1.) ; s = b + uPan*mix(1.,.35+.65*clamp(par,0.,2.4),uPar) ; }
    vec4 P = texture(pos,s); float t = texture(tt,s).x, r = length(P.xy);
    float hero = smoothstep(3.6,2.7,r);
    // the line writes itself; what it lights comes on as it passes
    float zt = clamp((P.z+0.018-.62)/5.3,0.,1.);
    // letters: by their own place on the line. Branches: by the place on the line that passes nearest, a turn below and a turn above.
    float fr = fract((atan(P.y,P.x)+2.35)/6.28318), x5 = (P.z+0.018-.90)/5.01*5.4-fr, k5 = floor(x5), t0 = .02+.98*(k5+fr)/5.4, t1 = t0+.98/5.4;
    float wF = mix(wr(max(t0,.0)), wr(t1), smoothstep(.2,.8,x5-k5));
    float w = t>.004 ? max(smoothstep(uScrT+.0007,uScrT-.0007,t),step(uTop,t)) : wF;
    float edge = t>.004 ? exp(-pow((t-uScrT)/.0022,2.))*1.6 : 0.;
    float bz = smoothstep(uBulbZ+.10,uBulbZ-.05,mix(.5,zt,max(hero,.0)));
    vec2 cell = floor(P.xy*7.+P.z*5.); float tw = h(cell);
    float tA = 1.-uTw*(.5+.5*sin(uB*3.14159)), tB = 1.-uTw*(.5-.5*sin(uB*3.14159));
    float vr = smoothstep(uVilR+4.,uVilR-1.,r)*(1.+.9*exp(-pow((r-uVilR+1.)/3.,2.)));
    vec3 c = texture(sky,s).rgb*uSky*vec3(.92,1.,1.1);
    c += texture(village,s).rgb*uVil*vr;
    c += (texture(bulbsA,s).rgb*tA+texture(bulbsB,s).rgb*tB)*uBulb*bz*.72*mix(1.,wF*(t>.004?w:1.),uFollow);
    c += texture(script,s).rgb*uScr*(w+edge*step(.001,uScrT)*step(uScrT,1.05));
    c += texture(star,s).rgb*uStar;
    o = vec4(c, P.w); }`);

/* ---------- things in the air ---------- */
const N = 1700, rnd = mul(99), air = gl.createBuffer(), A1 = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) A1[i] = rnd(); gl.bindBuffer(gl.ARRAY_BUFFER, air); gl.bufferData(gl.ARRAY_BUFFER, A1, gl.STATIC_DRAW);
const snowP = prog(`in float a; in vec2 q; out vec4 o; uniform vec3 uTint; void main(){ float r=length(q); float d = smoothstep(1.,.78,r)*(.72+.28*smoothstep(.45,.95,r)); o=vec4(uTint*a*d,1.); }`,
  `#version 300 es\nin vec2 p; in vec4 k; out float a; out vec2 q; uniform float uB,uAsp,uAmt,uFocus,uSlide; uniform vec2 uPan; void main(){
    float z = mix(.7,16.,pow(k.z,.8)); float fall = uB*(.050+.030*k.w)/ (z*.16+.35); vec2 c = vec2(fract(k.x+uSlide*uPan.x*3./z+.012*sin(uB*.5+k.w*50.)+uB*.004), fract(k.y-fall))*1.3-.15;
    float coc = abs(1./z-1./uFocus)*.034, s = .0034/ (z*.16+.4) + coc; a = uAmt*step(.18,k.w)*min(1.,.0000105/(s*s))*(.6+.6*k.w); q=p; vec2 v=(c*2.-1.)+p*s*vec2(1./uAsp,1.)*2.; gl_Position=vec4(v,0.,1.); }`);
gl.bindAttribLocation(snowP.P, 1, 'k'); gl.linkProgram(snowP.P);
const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
const sparkBuf = gl.createBuffer(), SP = new Float32Array(2600 * 8);
const sparkP = prog(`in vec4 c; in vec2 q; out vec4 o; void main(){ float r=length(q); o=vec4(c.rgb*(exp(-r*r*7.)+.35*smoothstep(1.,.7,r)*c.a),1.); }`, `#version 300 es\nin vec2 p; in vec4 k; in vec4 col; out vec4 c; out vec2 q; uniform float uAsp; void main(){ q=p; c=col; gl_Position=vec4((k.xy*2.-1.)+p*k.z*vec2(1./uAsp,1.)*2.,0.,1.); }`);
gl.bindAttribLocation(sparkP.P, 1, 'k'); gl.bindAttribLocation(sparkP.P, 2, 'col'); gl.linkProgram(sparkP.P);
function instanced(pr, n, dst, set, attrs) { gl.useProgram(pr.P); gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h); for (const k in set) { const v = set[k]; if (typeof v === 'number') gl.uniform1f(pr.u(k), v); else gl[`uniform${v.length}fv`](pr.u(k), v); } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 0); attrs(); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.vertexAttribDivisor(1, 0); gl.vertexAttribDivisor(2, 0); gl.disable(gl.BLEND); }

/* ---------- lens and film ---------- */
const down = prog(`in vec2 u; out vec4 o; uniform sampler2D a; uniform vec2 px; uniform float uKey; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++) c+=min(texture(a,u+px*vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*.75).rgb,vec3(60.)); c*=.25; float m=max(c.r,max(c.g,c.b)); o=vec4(c*mix(1.,clamp((m-.55)/1.5,0.,1.),uKey),1.); }`);
const blurP = prog(`in vec2 u; out vec4 o; uniform sampler2D a; uniform vec2 d; void main(){ vec3 c=texture(a,u).rgb*.1964; float w[4]=float[4](.1747,.1210,.0650,.0270); for(int i=0;i<4;i++){ vec2 e=d*(float(i)*1.0+1.); c+=(texture(a,u+e).rgb+texture(a,u-e).rgb)*w[i]; } o=vec4(c/ .9718,1.); }`);
const film = prog(`in vec2 u; out vec4 o; uniform sampler2D a,b0,b1,b2,b3,b4,prev; uniform float uB,uEx,uBloom,uFlash,uFade,uShade,uCross,uAsp;
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec2 c=u-.5; float r2=dot(c,c);
    vec3 x = texture(a,u).rgb; vec3 g = texture(b0,u).rgb*.55+texture(b1,u).rgb*.6+texture(b2,u).rgb*.6+texture(b3,u).rgb*vec3(1.05,.95,.85)*.6+texture(b4,u).rgb*vec3(1.1,.92,.8)*.55;
    x = (x+g*uBloom+vec3(1.,.83,.58)*uFlash)*uEx; x*=1.-.75*r2; x*=1.-uShade*smoothstep(.66,.12,u.x)*.58;
    float m=max(x.r,max(x.g,x.b)); x += (m-x)*clamp((m-1.2)/9.,0.,.75);
    x = pow(aces(max(x,0.)*.92),vec3(1./2.2)); float l=dot(x,vec3(.3,.59,.11)); x=l+(x-l)*1.08; x*=1.-(1.-l)*(1.-l)*vec3(.06,.02,-.05);
    x += (h(u*vec2(1920.,1080.)+fract(uB*7.31)*91.)-.5)*.020*(1.-l*.6); o=vec4(clamp(x,0.,1.)*uFade,1.); }`);
const HDR = target(W, H), PY = [0, 1, 2, 3, 4].map((i) => [target(W >> (i + 1), H >> (i + 1)), target(W >> (i + 1), H >> (i + 1))]);

/* ---------- the edit ---------- */
// from, to (beats); which picture; zoom and drift from start to end
const CUTS = [
  { s: 1, a: 0, b: 8, z: [1.03, 1.10], p: [[-0.012, 0.004], [0.012, 0.0]] },
  { s: 2, a: 8, b: 16, z: [1.04, 1.10], p: [[-0.016, -0.004], [0.016, 0.006]] },
  { s: 3, a: 16, b: 24, z: [1.10, 1.04], p: [[0.016, -0.004], [-0.014, 0.006]] },
  { s: 4, a: 24, b: 40, z: [1.03, 1.15], p: [[-0.004, -0.018], [0.004, 0.022]] },
  { s: 5, a: 40, b: 48, z: [1.14, 1.03], p: [[0.010, -0.006], [-0.010, 0.004]] },
  { s: 6, a: 48, b: 56, z: [1.03, 1.10], p: [[-0.014, 0.006], [0.014, -0.004]] },
  { s: 7, a: 56, b: 81, z: [1.02, 1.09], p: [[-0.010, 0.0], [0.012, 0.004]] },
];
const lightsAt = (c, b) => {                                   // how bright each light is, by the beat
  const k = Math.exp(-(((b % 1) + 1) % 1) * 3), d = { uFollow: 0, uTop: 2, uSky: 1, uVil: 1, uVilR: 80, uBulb: 1, uBulbZ: 2, uScr: 1, uScrT: 1.1, uStar: 1, uTw: 0.22, uFlash: 0 };
  if (c.s === 1) return { ...d, uSky: 1.25, uVil: 0.34, uVilR: 90, uBulb: 0, uScr: 0, uScrT: 0, uStar: 0 };
  if (c.s === 2) return { ...d, uFollow: 1, uSky: 1.7, uVil: 0.5, uBulb: 0.6, uScr: 1.0, uScrT: b < 14.2 ? mix(0.0195, 0.066, clamp((b - 8.25) / 5.95)) : mix(0.066, 0.27, ss(14.2, 16.2, b) ), uStar: 0, uTw: 0.35 };
  if (c.s === 3) return { ...d, uFollow: 1, uSky: 1.6, uVil: 0.6, uBulb: 0.62, uTop: 0.30, uScrT: mix(0.2175, 0.262, clamp((b - 16.6) / 6.0)), uStar: 0, uTw: 0.35 };
  if (c.s === 4) return { ...d, uSky: 1.35, uVil: 0.35, uBulb: 0.9, uBulbZ: mix(0.02, 1.15, ss(24.5, 39, b)), uScrT: mix(0.05, 1.08, clamp((b - 24.3) / 14.4) ** 0.92), uStar: 0, uTw: 0.25 };
  if (c.s === 5) { const f = b - 40; return { ...d, uSky: 1.15, uVil: 0.18 + 0.82 * ss(41, 46.5, b), uVilR: 80, uStar: f < 0 ? 0 : 1 + 5 * Math.exp(-f * 1.5) + 0.1 * k, uFlash: 0.75 * Math.exp(-Math.max(0, f) * 3.2) }; }
  if (c.s === 6) return { ...d, uSky: 1.2, uVil: 1.3, uVilR: mix(3, 62, ((b - 47.6) / 7.2) ** 1.35), uStar: 1.3 };
  return { ...d, uSky: 1.05, uVil: 0.95 + 0.06 * k, uScr: 0.86 + 0.08 * k, uBulb: 0.95, uStar: 1 + 0.12 * k, uTw: 0.30 };
};
const LIT = {};
async function loadShot(n) {
  if (LIT[n]) return LIT[n]; for (const k in LIT) { Object.values(LIT[k].tex).forEach((t) => gl.deleteTexture(t)); delete LIT[k]; }
  const m = await (await fetch(`${DIR}/${n}/meta.json`)).json(), tex = {};
  for (const [name, file] of [...LIGHTS.map((l) => [l, l]), ['pos', 'pos'], ['tt', 't']]) { const d = new Uint16Array(await (await fetch(`${DIR}/${n}/${file}.bin`)).arrayBuffer()), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, m.w, m.h, 0, gl.RGBA, gl.HALF_FLOAT, d); const f = name === 'pos' || name === 'tt' ? gl.NEAREST : gl.LINEAR; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); tex[name] = t; if (name === 'tt') m.t = d; if (name === 'pos') m.pos = d; }
  // where the pen is: the middle of the letters at each point along the line
  const pen = Array.from({ length: 4001 }, () => [0, 0, 0]), half = (v) => { const e = (v >> 10) & 31, f = v & 1023; return (v & 32768 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + f / 1024) : 2 ** -14 * (f / 1024)); };
  for (let y = 0; y < m.h; y += 2) for (let x = 0; x < m.w; x += 2) { const v = half(m.t[(y * m.w + x) * 4 + 1]) > 0.004 ? half(m.t[(y * m.w + x) * 4]) : 0; if (v > 0.015) { const a = pen[Math.min(4000, Math.round(v * 4000))]; a[0] += x / m.w; a[1] += y / m.h; a[2]++; } }
  m.pen = pen.map((a) => (a[2] > 3 ? [a[0] / a[2], a[1] / a[2]] : null)); delete m.t; delete m.pos; m.tex = tex; return (LIT[n] = m);
}
const penAt = (m, t) => { const i = t * 4000; let a = Math.floor(i), b2 = Math.ceil(i), n = 0; while (a >= 0 && !m.pen[a] && n++ < 14) a--; n = 0; while (b2 <= 4000 && !m.pen[b2] && n++ < 14) b2++; const A = m.pen[a], B = m.pen[b2]; if (!A || !B || Math.hypot(A[0] - B[0], A[1] - B[1]) > 0.09) return null; const f = b2 === a ? 0 : (i - a) / (b2 - a); return [mix(A[0], B[0], f), mix(A[1], B[1], f)]; };

/* ---------- titles ---------- */
const out = document.createElement('canvas'); out.width = W; out.height = H; const X = out.getContext('2d'), U = H / 1080; document.body.appendChild(out);
await Promise.all(['600 88px Fraunces', '500 40px Archivo'].map((f) => document.fonts.load(f)));
function line(t, x, y, size, { font = 'Fraunces', wt = 600, color = '#fdf6e9', align = 'left', b, at, glow: g0 = 0, spread = 0.055, track = -0.02, gone = 1e9, fade = 0.9 }) {
  if (b < at || b > gone + 1.2) return; X.save(); X.font = `${wt} ${size}px ${font}`; const sp = track * size, c = [...t], ws = c.map((q2) => X.measureText(q2).width), kern = c.map((q2, i) => (i ? X.measureText(t[i - 1] + q2).width - ws[i - 1] - ws[i] : 0)), w = ws.reduce((a, v, i) => a + v + sp + kern[i], -sp); let px = align === 'center' ? x - w / 2 : x; const g = 1 - ss(gone, gone + 1, b);
  c.forEach((q2, i) => { px += kern[i]; const k = out3((b - at - i * spread) / fade); if (k > 0) { X.globalAlpha = k * g; X.fillStyle = color; if (g0) { X.shadowColor = color; X.shadowBlur = g0 * size * (0.5 + 0.9 * (1 - k)); } X.fillText(q2, px, y + (1 - k) * size * 0.22); } px += ws[i] + sp; }); X.restore();
}
function logo(x, y, s, a) { X.save(); X.globalAlpha = a; X.fillStyle = '#fdf6e9'; X.beginPath(); X.roundRect(x, y, s, s, s * 0.22); X.fill(); X.strokeStyle = '#17150f'; X.lineWidth = s * 0.062; X.lineCap = 'round'; const k = (v) => s * (0.19 + (v / 24) * 0.62); X.beginPath(); X.moveTo(x + k(4), y + k(20)); X.lineTo(x + k(14), y + k(10)); X.moveTo(x + k(18), y + k(3)); X.lineTo(x + k(18), y + k(8)); X.moveTo(x + k(15.5), y + k(5.5)); X.lineTo(x + k(20.5), y + k(5.5)); X.stroke(); X.restore(); }
function words(b) {
  line('One last list', W * 0.40, H * 0.23, 132 * U, { align: 'center', b, at: 1.0, gone: 6.2, glow: 0.1 }); line('for this year.', W * 0.40, H * 0.23 + 134 * U, 132 * U, { align: 'center', b, at: 2.2, gone: 6.4, color: '#ffb374', glow: 0.16 });
  const x = W * 0.07, y = H * 0.30; line('Happy', x, y, 196 * U, { b, at: 57.5, glow: 0.12, spread: 0.12, fade: 1.4 }); line('holidays.', x, y + 182 * U, 196 * U, { b, at: 58.5, color: '#ffb374', glow: 0.18, spread: 0.12, fade: 1.4 });
  line('Thank you for being part of our year.', x + 6 * U, y + 284 * U, 41 * U, { b, at: 61.5, gone: 71.3, font: 'Archivo', wt: 500, track: 0, spread: 0.02, glow: 0.05 }); line('May your list be full and your inbox empty.', x + 6 * U, y + 342 * U, 41 * U, { b, at: 65, gone: 71.5, font: 'Archivo', wt: 500, track: 0, spread: 0.02, glow: 0.05 });
  const a = out3((b - 72) / 1.6); if (a > 0) { const v = y + 250 * U; logo(x + 6 * U, v, 94 * U, a); line('Magic Scraper', x + 124 * U, v + 45 * U, 58 * U, { b, at: 72, spread: 0.03, track: 0 }); line('magicscraper.app', x + 125 * U, v + 91 * U, 35 * U, { b, at: 72.8, font: 'Archivo', wt: 500, track: 0, spread: 0.02 }); }
  if (CREDIT) line(CREDIT, x + 6 * U, H * 0.935, 30 * U, { b, at: 74, font: 'Archivo', wt: 500, track: 0, spread: 0.012, color: '#efe3cc' });
}

/* ---------- one frame ---------- */
const S1 = Array.from({ length: 900 }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
async function draw(n) {
  const b = n / 14, c = CUTS.find((x) => b < x.b) || CUTS.at(-1), m = await loadShot(c.s), u = (b - c.a) / (c.b - c.a), e = u + 0.10 * Math.sin(u * Math.PI * 2) / -Math.PI * 0.5, L = lightsAt(c, b), zoom = mix(c.z[0], c.z[1], e), pan = [mix(c.p[0][0], c.p[1][0], e), mix(c.p[0][1], c.p[1][1], e)];
  const focus = { 1: 18, 2: 3, 3: 3.2, 4: 6.5, 5: 4.6, 6: 34, 7: 12 }[c.s], { uFlash, ...Lu } = L;
  run(lightP, HDR, { ...Lu, uPan: pan, uZoom: zoom, uB: b, uPar: { 1: 0, 5: 0.3 }[c.s] ?? 1, uFocus: focus }, { ...m.tex });
  const shot = (p) => [(p[0] - 0.5 - pan[0] * 1.0) * zoom + 0.5, (p[1] - 0.5 - pan[1] * 1.0) * zoom + 0.5];
  // the pen: a bright point, and the grains it drops
  let k = 0; const add = (x, y, s, r, g, bl, a) => { if (k < 2600) SP.set([x, y, s, 0, r, g, bl, a], k++ * 8); };
  if (c.s === 2 || c.s === 3 || c.s === 4) {
    const T = (bb) => lightsAt(c, bb).uScrT, big = c.s === 4 ? 0.55 : 1.25; const now = penAt(m, T(b));
    if (now) { const p = shot(now); add(p[0], p[1], 0.030 * big, 5, 3.2, 1.5, 0); add(p[0], p[1], 0.010 * big, 40, 30, 18, 0); }
    for (let i = 0; i < 900; i++) { const [r1, r2, r3, r4, r5] = S1[i], life = 1.2 + r1 * 3.2, cyc = 4.6, born = Math.floor((b - r2 * cyc) / cyc) * cyc + r2 * cyc, age = b - born; if (age < 0 || age > life || born < c.a) continue; const q0 = penAt(m, T(born)); if (!q0) continue; const p = shot(q0), v = age / life, an = r3 * 6.283; add(p[0] + Math.cos(an) * 0.012 * big * r4 * age, p[1] + (Math.sin(an) * 0.014 * r4 * age - 0.006 * age * age) * big, (0.0016 + 0.0042 * r5 * r5) * big, 9 * (1 - v) ** 1.5, 5.6 * (1 - v) ** 1.5, 2.4 * (1 - v) ** 1.5, 0.5); }
  }
  if (c.s === 5 && b >= 40) { const f = b - 40; for (let i = 0; i < 900; i++) { const [r1, r2, r3, r4, r5] = S1[i], life = 2 + r1 * 5.5, v = f / life; if (v > 1) continue; const an = r3 * 6.283, R = (0.05 + r4 * 0.62) * (1 - Math.exp(-f * (0.5 + r2 * 0.7))), P = shot([0.487, 0.575]); add(P[0] + Math.cos(an) * R * 0.62, P[1] + Math.sin(an) * R - 0.0048 * f * f * (0.5 + r5), 0.0014 + 0.0085 * r5 ** 3, 10 * (1 - v) ** 1.6, 6.4 * (1 - v) ** 1.6, 2.8 * (1 - v) ** 1.6, 0.7); } }
  if (k) { gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuf); gl.bufferData(gl.ARRAY_BUFFER, SP.subarray(0, k * 8), gl.DYNAMIC_DRAW); instanced(sparkP, k, HDR, { uAsp: W / H }, () => { gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuf); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(1, 1); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16); gl.vertexAttribDivisor(2, 1); }); }
  const warm = { 1: 0, 2: 0.5, 3: 0.6, 4: 0.35, 5: 0.35, 6: 0.15, 7: 0.3 }[c.s];
  instanced(snowP, N, HDR, { uB: b + c.s * 13, uAsp: W / H, uAmt: { 1: 0.6, 2: 0.75, 3: 0.75, 4: 0.5, 5: 0.75, 6: 0.7, 7: 0.55 }[c.s], uFocus: focus * 0.8, uPan: pan, uSlide: 1, uTint: [mix(0.42, 0.95, warm), mix(0.52, 0.72, warm), mix(0.72, 0.5, warm)] }, () => { gl.bindBuffer(gl.ARRAY_BUFFER, air); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1); gl.disableVertexAttribArray(2); });
  let src = HDR; PY.forEach(([t1, t2], i) => { run(down, t1, { px: [1 / src.w, 1 / src.h], uKey: i ? 0 : 1 }, { a: src.t }); for (let r = 1; r <= 2; r++) { run(blurP, t2, { d: [r / t1.w, 0] }, { a: t1.t }); run(blurP, t1, { d: [0, r / t1.h] }, { a: t2.t }); } src = t1; });
  // cuts breathe: a short dip where the picture changes; the star's cut is a flash instead
  const dip = c.s === 5 ? 1 : ss(-0.02, 0.5, b - c.a) * 0.5 + 0.5, tail = c.b < 81 && c.s !== 4 ? 1 - 0.5 * ss(c.b - 0.4, c.b, b) : 1, fade = (c.s === 1 ? 0.6 + 0.4 * ss(0, 1.6, b) : dip) * tail * (1 - ss(78.6, 80.5, b));
  run(film, null, { uB: b, uEx: 1.2, uBloom: 0.10 + (c.s === 5 ? 0.12 * Math.exp(-Math.max(0, b - 40)) : 0), uFlash: uFlash, uFade: fade, uShade: c.s === 7 ? ss(56.5, 60, b) : 0, uCross: 0, uAsp: W / H }, { a: HDR.t, b0: PY[0][0].t, b1: PY[1][0].t, b2: PY[2][0].t, b3: PY[3][0].t, b4: PY[4][0].t });
  X.globalAlpha = 1; X.drawImage(cv, 0, 0); X.globalAlpha = 1; words(b); if (b > 78.6) { X.fillStyle = `rgba(0,0,0,${ss(78.6, 80.5, b)})`; X.fillRect(0, 0, W, H); }
}
window.frame = async (n, quality = 0.96) => { await draw(n); const bl = await new Promise((r) => out.toBlob(r, 'image/jpeg', quality)), a = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); };
window.ready = true;
