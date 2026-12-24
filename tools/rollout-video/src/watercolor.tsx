import { useLayoutEffect, useRef } from "react";
import { continueRender, delayRender, useCurrentFrame } from "remotion";

/* A small watercolour engine.

   Shapes are drawn flat on an ordinary canvas (white is bare paper, colours
   multiply as glazes do). One WebGL pass then turns that into paint: the edges
   wander, pigment gathers in a dark rim where a wash dried, granulates in the
   hollows of the paper, and blooms where water ran back. Everything comes from
   the frame number, so a frame is the same however often it is rendered. */

export type Ctx = CanvasRenderingContext2D;
export type DrawFn = (c: Ctx, frame: number, w: number, h: number) => void;

const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; uv.y=1.-uv.y; gl_Position=vec4(p,0.,1.); }`;

const NOISE = `
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }`;

const FRAG = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D ink; uniform vec2 res; uniform float seed; uniform float glass; uniform float rough;
${NOISE}
void main(){
  vec2 px=uv*res;
  // the hand's wobble (slow), then the paper's tooth (fine)
  vec2 q=px+seed*37.;
  vec2 w=vec2(fbm(q/90.),fbm(q/90.+31.7))-.5;
  vec2 f=vec2(fbm(q/11.),fbm(q/11.+17.3))-.5;
  vec2 at=(px+(w*26.+f*7.)*rough)/res;
  vec3 c=textureLod(ink,at,0.).rgb;
  vec3 b1=textureLod(ink,at,2.6).rgb;
  vec3 b2=textureLod(ink,at,4.6).rgb;
  float lowf=fbm(px/230.+4.+seed), mid=fbm(px/70.+9.+seed);
  float tooth=fbm(px/3.1)*.6+fbm(px/7.3+50.)*.4;
  // pigment as optical density
  vec3 d=-log(clamp(c,.015,1.));
  // thin and thick within one wash
  d*=.62+.85*lowf;
  // the rim: darker just inside an edge, never outside it
  vec3 rim=max(b1-c,0.)*1.15+max(b2-c,0.)*.38;
  d+=rim*(.55+.6*mid);
  // a bloom: a fine line where water pushed pigment back
  float amt=dot(1.-c,vec3(.333));
  float bl=fbm(px/150.+vec2(seed*3.,2.));
  float line=smoothstep(.022,.0,abs(bl-.56))*smoothstep(.05,.3,amt);
  float inside=smoothstep(.56,.70,bl)*smoothstep(.05,.3,amt);
  d*=1.+.32*line-.30*inside;
  // granulation
  d*=1.+(tooth-.5)*1.15;
  vec3 paint=exp(-d);
  if(glass>.5){                       // paint on its own, to lay over something
    float a=1.-min(paint.r,min(paint.g,paint.b));
    vec3 col=a>.002?clamp((paint-(1.-a))/a,0.,1.):vec3(0.);
    o=vec4(col*a,a); return;
  }
  // cold-pressed paper, lit from the upper left
  float t1=fbm((px+vec2(1.2,1.2))/3.1)*.6+fbm((px+1.2)/7.3+50.)*.4;
  float lit=(tooth-t1)*.55;
  vec3 paper=vec3(.985,.972,.945)-vec3(.012,.016,.024)*fbm(px/260.+80.);
  vec2 v=uv-.5; paper*=1.-dot(v,v)*.10;
  o=vec4(clamp(paper*paint+lit*.62,0.,1.),1.);
}`;

type GL = {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  tex: WebGLTexture;
  u: Record<string, WebGLUniformLocation | null>;
};
let shared: GL | null = null;

const engine = (): GL => {
  if (shared) return shared;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    preserveDrawingBuffer: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl)
    throw new Error(
      "WebGL 2 is needed for the paint (render with --gl=swangle)",
    );
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr);
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const loc = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const u: GL["u"] = {};
  for (const k of ["res", "seed", "glass", "rough"])
    u[k] = gl.getUniformLocation(pr, k);
  shared = { canvas, gl, tex, u };
  return shared;
};

/* ---------- painting helpers ---------- */

export const rng = (seed: number) => {
  let s = (seed * 7919 + 13) % 2147483647;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
/** 0 to 1 while the frame goes from a to b. */
export const span = (f: number, a: number, b: number) =>
  clamp01((f - a) / (b - a));

const scratch: HTMLCanvasElement[] = [];
const layer = (i: number, w: number, h: number) => {
  scratch[i] = scratch[i] || document.createElement("canvas");
  if (scratch[i].width !== w || scratch[i].height !== h) {
    scratch[i].width = w;
    scratch[i].height = h;
  }
  const c = scratch[i].getContext("2d")!;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 1;
  c.filter = "none";
  c.clearRect(0, 0, w, h);
  return c;
};

/** Draw something so that it spreads into place like a wet wash: from many
    drops, starting on one side, until it is all there (p from 0 to 1). */
export const wet = (
  c: Ctx,
  p: number,
  box: [number, number, number, number],
  seed: number,
  draw: (c: Ctx) => void,
  from: "left" | "bottom" | "top" | "middle" = "left",
) => {
  if (p <= 0) return;
  const { width: W, height: H } = c.canvas;
  const a = layer(0, W, H);
  draw(a);
  if (p < 1) {
    const m = layer(1, W, H);
    const [x, y, w, h] = box;
    const r = rng(seed);
    const n = 70;
    const reach = Math.max(70, Math.sqrt((w * h) / n) * 2.1);
    m.fillStyle = "#000";
    for (let i = 0; i < n; i++) {
      const u = r();
      const v = r();
      const lag =
        from === "left"
          ? u
          : from === "bottom"
            ? 1 - v
            : from === "top"
              ? v
              : Math.hypot(u - 0.5, v - 0.5) * 1.41;
      const g = ease((p * 1.55 - lag * 0.75 - r() * 0.12) / 0.62);
      if (g <= 0) continue;
      m.beginPath();
      m.arc(x + u * w, y + v * h, g * reach * (0.7 + r() * 0.6), 0, 7);
      m.fill();
    }
    // the last of it: no gaps left behind
    if (p > 0.72) {
      m.globalAlpha = (p - 0.72) / 0.28;
      m.fillRect(x - 300, y - 300, w + 600, h + 600);
    }
    a.globalCompositeOperation = "destination-in";
    a.filter = "blur(14px)";
    a.drawImage(m.canvas, 0, 0);
    a.filter = "none";
  }
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "multiply";
  c.drawImage(a.canvas, 0, 0);
  c.restore();
};

/** Masking fluid: keep the paper bare here before painting something else. */
export const lift = (c: Ctx, p: number, draw: (c: Ctx) => void) => {
  if (p <= 0) return;
  c.save();
  c.globalAlpha = clamp01(p);
  c.fillStyle = "#fff";
  draw(c);
  c.restore();
};

/** A loose brush stroke along points, wide in the middle, drawn up to p. */
export const brush = (
  c: Ctx,
  pts: [number, number][],
  width: number,
  p: number,
  seed = 1,
) => {
  const r = rng(seed);
  let len = 0;
  for (let i = 1; i < pts.length; i++)
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const n = Math.max(24, Math.round(len / Math.max(1.5, width * 0.16)));
  const last = Math.floor(n * clamp01(p));
  const pos = (t: number): [number, number] => {
    const k = t * (pts.length - 1);
    const i = Math.min(pts.length - 2, Math.floor(k));
    const g = k - i;
    const P = (j: number) => pts[Math.max(0, Math.min(pts.length - 1, j))];
    const cr = (a: number, b: number, d: number, e: number) =>
      0.5 *
      (2 * b +
        (d - a) * g +
        (2 * a - 5 * b + 4 * d - e) * g * g +
        (3 * b - a - 3 * d + e) * g * g * g);
    return [
      cr(P(i - 1)[0], P(i)[0], P(i + 1)[0], P(i + 2)[0]),
      cr(P(i - 1)[1], P(i)[1], P(i + 1)[1], P(i + 2)[1]),
    ];
  };
  c.beginPath();
  for (let i = 0; i <= last; i++) {
    const t = i / n;
    const [x, y] = pos(t);
    const wd =
      width *
      (0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.08))) *
      (0.86 + 0.28 * r());
    c.moveTo(x + wd / 2, y);
    c.ellipse(x, y, wd / 2, wd / 2, 0, 0, 7);
  }
  c.fill();
};

/** An open ring, as a brush would circle something. */
export const ringPoints = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): [number, number][] =>
  Array.from({ length: 22 }, (_, i) => {
    const a = -2.5 + (i / 21) * 6.75;
    const k = 1 + 0.045 * Math.sin(i * 1.3) + (i / 21) * 0.07;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as [
      number,
      number,
    ];
  });

/** Flicked drops of paint. */
export const spatter = (
  c: Ctx,
  x: number,
  y: number,
  spread: number,
  n: number,
  seed: number,
  p = 1,
) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * 7;
    const d = Math.pow(r(), 0.7) * spread;
    const s = 1.5 + Math.pow(r(), 4) * 12;
    if (r() > p) continue;
    c.beginPath();
    c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, s, 0, 7);
    c.fill();
  }
};

/* ---------- the component ---------- */

export const Paint: React.FC<{
  width: number;
  height: number;
  draw: DrawFn;
  /** Only the paint, with nothing behind it, to lay over a picture. */
  glass?: boolean;
  seed?: number;
  rough?: number;
  style?: React.CSSProperties;
}> = ({ width, height, draw, glass, seed = 0, rough = 1, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const flat = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();

  useLayoutEffect(() => {
    const out = ref.current;
    if (!out) return;
    const hold = delayRender("Painting");
    if (!flat.current) flat.current = document.createElement("canvas");
    const fc = flat.current;
    fc.width = width;
    fc.height = height;
    const c = fc.getContext("2d")!;
    c.fillStyle = "#fff";
    c.fillRect(0, 0, width, height);
    draw(c, frame, width, height);

    const { gl, canvas, tex, u } = engine();
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fc);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform2f(u.res, width, height);
    gl.uniform1f(u.seed, seed);
    gl.uniform1f(u.glass, glass ? 1 : 0);
    gl.uniform1f(u.rough, rough);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const o = out.getContext("2d")!;
    o.clearRect(0, 0, width, height);
    o.drawImage(canvas, 0, 0);
    continueRender(hold);
  }, [draw, frame, glass, height, rough, seed, width]);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{ display: "block", ...style }}
    />
  );
};
