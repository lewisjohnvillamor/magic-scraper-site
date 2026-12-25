// "We Wish You a Merry Christmas" (traditional, English), arranged and played
// here note by note: a music box first, then piano, bells and sleigh bells.
// A beat is 12 frames at 30 fps, a bar 36; the first bar begins on frame 12.
//   node tools/christmas-music.mjs out.wav
import { writeFileSync } from 'node:fs';
const SR = 44100, B = 0.4, BAR = B * 3, N = Math.round(SR * 648 / 30), TAU = Math.PI * 2;
const dry = [new Float32Array(N), new Float32Array(N)], wet = [new Float32Array(N), new Float32Array(N)];
let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const put = (s, l, r, w) => { if (s < 0 || s >= N) return; dry[0][s] += l; dry[1][s] += r; wet[0][s] += l * w; wet[1][s] += r * w; };
// A felted hammer: few high partials, a soft start, a little wood.
function piano(t0, m, a, len = 3.2) {
  const f = hz(m), s = Math.round((t0 + Math.abs(rnd()) * 0.012) * SR), pan = (m - 64) / 60, dec = 2.6 * 2 ** ((60 - m) / 22);
  const ph = [0, 1, 2, 3, 4, 5].map(() => rnd() * 3);
  for (let i = 0; i < len * SR; i++) {
    const t = i / SR; let v = 0;
    for (let k = 1; k <= 6; k++) { const fr = f * k * Math.sqrt(1 + 0.0004 * k * k); if (fr > 9000) break;
      v += (0.95 / k ** 2.1) * Math.exp((-t * (0.6 + k * 0.62)) / dec) * (Math.sin(TAU * fr * t + ph[k - 1]) + 0.5 * Math.sin(TAU * fr * 1.0012 * t)); }
    v += 0.05 * rnd() * Math.exp(-t * 90);
    v *= a * Math.min(1, t / 0.006) * Math.min(1, (len - t) / 0.25);
    put(s + i, v * (0.75 - pan * 0.35), v * (0.75 + pan * 0.35), 0.5);
  }
}
function pad(t0, m, len, a) {
  const f = hz(m), s = Math.round(t0 * SR);
  for (let i = 0; i < (len + 0.9) * SR; i++) {
    const t = i / SR, e = Math.min(1, t / 0.9) * (t > len ? Math.max(0, 1 - (t - len) / 0.9) : 1), vb = 0.6 * Math.sin(TAU * 4.6 * t);
    let l = 0, r = 0;
    for (let k = 1; k <= 5; k++) { const g = 1 / k ** 1.9; l += g * Math.sin(TAU * f * k * 0.9985 * t + vb * 0.05 * k); r += g * Math.sin(TAU * f * k * 1.0015 * t + vb * 0.05 * k + 0.7); }
    put(s + i, l * a * e, r * a * e, 0.7);
  }
}
function glint(t0, m, a) { const f = hz(m), s = Math.round(t0 * SR); for (let i = 0; i < 2.6 * SR; i++) { const t = i / SR; const v = a * Math.exp(-t * 2.1) * (Math.sin(TAU * f * t) + 0.24 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 5)) * Math.min(1, t / 0.003); put(s + i, v * 0.8, v, 0.8); } }
// A loaded brush drawn over paper.
function stroke(t0, len, a, pan) { const s = Math.round(t0 * SR); let lp = 0, hp = 0; for (let i = 0; i < len * SR; i++) { const u = i / (len * SR), n = rnd(); lp += 0.22 * (n - lp); hp += 0.03 * (lp - hp); const v = (lp - hp) * a * Math.sin(Math.PI * u) ** 1.4 * (0.75 + 0.25 * Math.sin(u * 60)); put(s + i, v * (1 - pan), v * (1 + pan), 0.25); } }


function box(t0, m, a, len = 1.9) { const f = hz(m), s = Math.round(t0 * SR); for (let i = 0; i < len * SR; i++) { const t = i / SR; const v = a * Math.min(1, t / 0.0015) * Math.min(1, (len - t) / 0.2) * (Math.exp(-t * 2.6) * Math.sin(TAU * f * t) + 0.32 * Math.exp(-t * 5) * Math.sin(TAU * f * 2.01 * t) + 0.16 * Math.exp(-t * 11) * Math.sin(TAU * f * 5.42 * t) + 0.05 * rnd() * Math.exp(-t * 260)); put(s + i, v * 0.85, v * 0.95, 0.55); } }
function sleigh(t0, a) { const s = Math.round(t0 * SR), fr = [3140, 4210, 5330, 6470, 7620]; let p = 0; for (let i = 0; i < 0.3 * SR; i++) { const t = i / SR, n = rnd(), h = n - p; p = n; let v = h * 0.3 * Math.exp(-t * 34); fr.forEach((f, k) => (v += 0.16 * Math.sin(TAU * f * t + k) * Math.exp(-t * (13 + k * 2)) * (0.6 + 0.4 * Math.sin(TAU * 27 * t)))); v *= a * Math.min(1, t / 0.004); put(s + i, v * 0.7, v, 0.35); } }
function thump(t0, a) { const s = Math.round(t0 * SR); let ph = 0; for (let i = 0; i < 0.5 * SR; i++) { const t = i / SR; ph += (52 + 46 * Math.exp(-t * 30)) / SR; const v = a * Math.sin(TAU * ph) * Math.exp(-t * 8) * Math.min(1, t / 0.002); put(s + i, v, v, 0.2); } }
const T0 = 0.4, at = (b, q = 0) => T0 + b * BAR + q * B;
// [bar, beat, note, beats]
const V = [[-1, 2, 62, 1], [0, 0, 67, 1], [0, 1, 67, .5], [0, 1.5, 69, .5], [0, 2, 67, .5], [0, 2.5, 66, .5], [1, 0, 64, 1], [1, 1, 64, 1], [1, 2, 64, 1],
  [2, 0, 69, 1], [2, 1, 69, .5], [2, 1.5, 71, .5], [2, 2, 69, .5], [2, 2.5, 67, .5], [3, 0, 66, 1], [3, 1, 62, 1], [3, 2, 62, 1],
  [4, 0, 71, 1], [4, 1, 71, .5], [4, 1.5, 72, .5], [4, 2, 71, .5], [4, 2.5, 69, .5], [5, 0, 67, 1], [5, 1, 64, 1], [5, 2, 62, .5], [5, 2.5, 62, .5],
  [6, 0, 64, 1], [6, 1, 69, 1], [6, 2, 66, 1], [7, 0, 67, 2]];
const CH = [[43, 59, 62], [48, 60, 64], [45, 61, 64], [50, 57, 62], [47, 63, 66], [40, 59, 64], [48, 60, 64], [43, 59, 62]];
for (const [b, q, m, d] of V) { box(at(b, q), m + 12, 0.15, 1.6); if (b >= 0 && b < 7) piano(at(b, q), m, 0.05, 1.4);
  box(at(b + 8, q), m + 24, 0.075, 1.6); piano(at(b + 8, q), m, 0.17, 1.2 + d * 0.5); piano(at(b + 8, q), m + 12, 0.13, 1.2 + d * 0.5); }
for (let r = 0; r < 2; r++) CH.forEach(([lo, a, b], i) => {
  const t = at(r * 8 + i), last = r === 1 && i === 7, second = i === 6 ? [50, 57, 60] : null;   // C then D7
  piano(t, lo, r ? 0.2 : 0.12, 2.2); if (r) { piano(t, lo - 12, 0.13, 2.2); thump(t, 0.16); }
  if (!last) for (const q of [1, 2]) { const [x, y, z] = second ? second : [0, a, b]; if (x) piano(at(r * 8 + i, q), x, 0.13, 1); piano(at(r * 8 + i, q), y, r ? 0.09 : 0.055, 0.8); piano(at(r * 8 + i, q) + 0.006, z, r ? 0.09 : 0.055, 0.8); }
  if (r || i > 3) { if (second) { for (const m of [60, 64, 67]) pad(t, m, B * 0.95, r ? 0.011 : 0.005); for (const m of [57, 60, 66]) pad(t + B, m, B * 1.9, r ? 0.011 : 0.005); } else for (const m of [a, b, a + 12]) pad(t, m, BAR * 0.96, r ? 0.013 : 0.006); }
  if (r || i > 3) for (const q of [0, 1, 2]) { sleigh(at(r * 8 + i, q), (q ? 0.05 : 0.09) * (r ? 1 : 0.6)); if (r && !last) sleigh(at(r * 8 + i, q + 0.5), 0.03); }
});
glint(at(8), 91, 0.05); glint(at(8) + 0.1, 95, 0.035); glint(at(8) + 0.2, 98, 0.025);                 // the star
[67, 71, 74, 79, 83, 86, 91].forEach((m, i) => box(at(15) + i * 0.09, m, 0.11, 3)); piano(at(15), 55, 0.14, 4); pad(at(15), 67, 2, 0.012);
glint(at(16, 1), 98, 0.022); glint(at(16, 2), 103, 0.013);
stroke(0, 1.1, 0.05, -0.3); [4, 5, 6, 7].forEach((b, i) => stroke(at(b) - 0.06, 0.7, 0.03, i % 2 ? 0.4 : -0.4));
// a small wooden hall
function hall(x, off) { const y = new Float32Array(N); for (const [d, g] of [[1557, .8], [1617, .795], [1491, .805], [1422, .81], [1277, .82], [1356, .815]]) { const L = Math.round((d + off) * 1.7), buf = new Float32Array(L); let i = 0, lp = 0; for (let k = 0; k < N; k++) { const o = buf[i]; lp += 0.35 * (o - lp); buf[i] = x[k] + lp * g; i = (i + 1) % L; y[k] += o / 6; } }
  for (const d of [225, 556, 441]) { const L = d + off, buf = new Float32Array(L); let i = 0; for (let k = 0; k < N; k++) { const o = buf[i], v = y[k]; buf[i] = v + o * 0.5; y[k] = o - v * 0.5; i = (i + 1) % L; } } return y; }
const rv = [hall(wet[0], 0), hall(wet[1], 23)], out = [0, 1].map((c) => dry[c].map((v, i) => v + rv[c][i] * 0.55));
let pk = 0; for (const c of out) for (const v of c) pk = Math.max(pk, Math.abs(v));
const w = Buffer.alloc(44 + N * 4); w.write('RIFF', 0); w.writeUInt32LE(36 + N * 4, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(2, 22); w.writeUInt32LE(SR, 24); w.writeUInt32LE(SR * 4, 28); w.writeUInt16LE(4, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const e = Math.min(1, (N - i) / (SR * 1.3)); for (let c = 0; c < 2; c++) w.writeInt16LE(Math.round(Math.tanh((out[c][i] / pk) * 1.1) * 0.85 * e * 32767), 44 + i * 4 + c * 2); }
writeFileSync(process.argv[2], w);
