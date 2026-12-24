// The music for "Coming in January": a slow waltz for felt piano, written and
// played here note by note. A bar is 70 frames at 30 fps; 18 bars, 42 seconds.
//   node tools/january-music.mjs out.wav
import { writeFileSync } from 'node:fs';
const SR = 44100, BAR = 70 / 30, B = BAR / 3, N = Math.round(SR * BAR * 18), TAU = Math.PI * 2;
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

const C = { D: [38, 57, 62, 66], 'A/C#': [37, 57, 61, 64], Bm: [35, 59, 62, 66], G: [43, 59, 62, 67], 'D/F#': [42, 57, 62, 69], A: [45, 57, 61, 64], Em: [40, 59, 64, 67], 'G/D': [38, 59, 62, 67] };
const CH = ['D', 'G/D', 'D', 'A/C#', 'Bm', 'G', 'D/F#', 'Em', 'A', 'Bm', 'G', 'D/F#', 'A', 'G', 'A', 'D', 'G/D', 'D'];
// melody: [bar, beat, note, loudness]
const M = [[1, 1, 74, .5], [1, 2, 76, .5], [2, 0, 78, .8], [2, 2, 76, .5], [3, 0, 76, .7], [3, 2, 73, .5], [4, 0, 74, .75], [4, 2, 78, .55], [5, 0, 79, .8], [5, 1.5, 78, .45], [5, 2, 76, .5],
  [6, 0, 81, .85], [6, 2, 78, .5], [7, 0, 79, .75], [7, 1.5, 78, .45], [7, 2, 76, .5], [8, 0, 73, .7], [8, 1, 76, .5], [8, 2, 81, .5], [9, 0, 83, .9], [9, 2, 81, .55], [10, 0, 79, .8], [10, 1.5, 78, .45], [10, 2, 79, .5],
  [11, 0, 81, .85], [11, 2, 78, .5], [12, 0, 76, .75], [12, 1, 73, .45], [12, 2, 76, .5], [13, 0, 79, .8], [13, 2, 83, .55], [14, 0, 81, .8], [14, 1.5, 79, .45], [14, 2, 76, .5], [15, 0, 78, .9], [15, 2, 74, .5], [16, 0, 79, .6], [16, 1, 78, .4], [16, 2, 76, .4], [17, 0, 74, .7], [17, 1, 86, .3]];
CH.forEach((n, b) => {
  const t = b * BAR, [lo, ...up] = C[n], last = b === 17, soft = b < 2 ? 0.72 : 1;
  piano(t, lo, 0.2 * soft, 4.2); if (b > 3) piano(t, lo + 12, 0.08, 3.5);
  const seq = last ? [0, 1, 2] : [0, 1, 2, 1, 2];
  seq.forEach((k, i) => piano(t + (last ? 0.05 + i * 0.12 : (i + 1) * B / 2), up[k], (i % 2 ? 0.075 : 0.1) * soft, 2.4));
  if (b > 1) up.forEach((m) => pad(t, m, BAR, 0.0085 * (b > 8 ? 1.35 : 1))); if (b > 1) pad(t, lo + 12, BAR, 0.012);
});
for (const [b, q, m, a] of M) piano(b * BAR + q * B, m, a * 0.2, 3.4);
for (const [b, m] of [[2, 90], [6, 93], [9, 90], [13, 91], [15, 90]]) { glint(b * BAR, m, 0.022); glint(b * BAR + B / 2, m + 7 > 97 ? m + 5 : m + 7, 0.013); }
for (const [f, l, p] of [[0, 1.6, -0.3], [52, 0.9, 0.2], [148, 0.8, -0.3], [192, 0.5, 0.3], [426, 0.8, -0.3], [512, 0.5, 0.3], [636, 0.8, -0.3], [758, 0.5, 0.3], [914, 0.8, -0.3], [994, 0.6, -0.2], [1062, 1, 0]]) stroke(f / 30, l, 0.055, p);
// a small wooden hall
function hall(x, off) { const y = new Float32Array(N); for (const [d, g] of [[1557, .8], [1617, .795], [1491, .805], [1422, .81], [1277, .82], [1356, .815]]) { const L = Math.round((d + off) * 1.7), buf = new Float32Array(L); let i = 0, lp = 0; for (let k = 0; k < N; k++) { const o = buf[i]; lp += 0.35 * (o - lp); buf[i] = x[k] + lp * g; i = (i + 1) % L; y[k] += o / 6; } }
  for (const d of [225, 556, 441]) { const L = d + off, buf = new Float32Array(L); let i = 0; for (let k = 0; k < N; k++) { const o = buf[i], v = y[k]; buf[i] = v + o * 0.5; y[k] = o - v * 0.5; i = (i + 1) % L; } } return y; }
const rv = [hall(wet[0], 0), hall(wet[1], 23)], out = [0, 1].map((c) => dry[c].map((v, i) => v + rv[c][i] * 0.55));
let pk = 0; for (const c of out) for (const v of c) pk = Math.max(pk, Math.abs(v));
const w = Buffer.alloc(44 + N * 4); w.write('RIFF', 0); w.writeUInt32LE(36 + N * 4, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(2, 22); w.writeUInt32LE(SR, 24); w.writeUInt32LE(SR * 4, 28); w.writeUInt16LE(4, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const e = Math.min(1, (N - i) / (SR * 1.6)); for (let c = 0; c < 2; c++) w.writeInt16LE(Math.round(Math.tanh((out[c][i] / pk) * 1.1) * 0.85 * e * 32767), 44 + i * 4 + c * 2); }
writeFileSync(process.argv[2], w);
