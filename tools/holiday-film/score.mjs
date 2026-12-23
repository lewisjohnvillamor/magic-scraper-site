// The film's score: "Deck the Halls" (traditional), arranged and played here
// note by note. A beat is 14 frames at 30 fps, so music and picture share a clock.
//   node score.mjs score.wav
import { writeFileSync } from 'node:fs';
const SR = 44100, BEAT = 14 / 30, BEATS = 81, N = Math.ceil(SR * BEAT * BEATS);
const bus = () => [new Float32Array(N), new Float32Array(N)];
const dry = bus(), wet = bus();                  // wet goes through the hall
const hz = (m) => 440 * 2 ** ((m - 69) / 12), TAU = Math.PI * 2;
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const put = (s, l, r, send) => { if (s < 0 || s >= N) return; dry[0][s] += l; dry[1][s] += r; wet[0][s] += l * send; wet[1][s] += r * send; };
const at = (b) => Math.round(b * BEAT * SR);

function bell(b, m, amp, { decay = 1.2, pan = 0, dur = 3, send = 0.5, parts = [[1, 1], [2, 0.36], [3.01, 0.17], [5.4, 0.08], [8.9, 0.03]] } = {}) {
  const f = hz(m), s = at(b);
  for (let i = 0; i < dur * SR; i++) {
    const t = i / SR; let v = 0;
    for (const [r, a] of parts) if (f * r < 16000) v += a * Math.sin(TAU * f * r * t) * Math.exp(-t * (1 + r * 0.55) / decay);
    v *= amp * Math.min(1, t / 0.002) * Math.min(1, (dur - t) / 0.08);
    put(s + i, v * (1 - pan) * 0.7, v * (1 + pan) * 0.7, send);
  }
}
// Bowed strings: seven slightly mistuned saws, softened, with a slow swell and vibrato.
function strings(b, m, beats, amp, { bright = 0.22, attack = 0.16, pan = 0, send = 0.55, release = 0.35 } = {}) {
  const f = hz(m), s = at(b), d = beats * BEAT, len = d + release;
  const ph = Array.from({ length: 7 }, () => Math.abs(rnd())), det = [-0.11, -0.07, -0.03, 0, 0.035, 0.07, 0.115];
  let l1 = 0, l2 = 0, r1 = 0, r2 = 0;
  for (let i = 0; i < len * SR; i++) {
    const t = i / SR, vib = 1 + 0.0028 * Math.sin(TAU * 5.3 * t + m) * Math.min(1, t / 0.4);
    let L = 0, R = 0;
    for (let k = 0; k < 7; k++) {
      ph[k] += (f * vib * 2 ** (det[k] / 12)) / SR; if (ph[k] >= 1) ph[k] -= 1;
      const dt = f / SR; let v = 2 * ph[k] - 1;                    // a saw, its corner rounded off
      if (ph[k] < dt) { const x = ph[k] / dt; v -= x + x - x * x - 1; } else if (ph[k] > 1 - dt) { const x = (ph[k] - 1) / dt; v -= x * x + x + x + 1; }
      if (k % 2) L += v; else R += v;
      if (k === 3) R += v;
    }
    const e = Math.min(1, t / attack) * (t > d ? Math.max(0, 1 - (t - d) / release) : 1), c = bright * (0.6 + 0.4 * e);
    l1 += c * (L - l1); l2 += c * (l1 - l2); r1 += c * (R - r1); r2 += c * (r1 - r2);
    put(s + i, l2 * amp * e * (1 - pan) * 0.3, r2 * amp * e * (1 + pan) * 0.3, send);
  }
}
// A soft "ah": formants over a gentle source.
function choir(b, m, beats, amp) {
  const f = hz(m), s = at(b), d = beats * BEAT;
  for (let i = 0; i < (d + 0.6) * SR; i++) {
    const t = i / SR, vib = 1 + 0.004 * Math.sin(TAU * 4.8 * t + m); let v = 0;
    for (let h = 1; h <= 9; h++) { const fr = f * h, g = Math.exp(-(((fr - 720) / 260) ** 2)) + 0.6 * Math.exp(-(((fr - 1180) / 240) ** 2)) + 0.5 / h / h; v += (g / h ** 0.4) * Math.sin(TAU * fr * vib * t + h * 1.7); }
    const e = Math.min(1, t / 0.35) * (t > d ? Math.max(0, 1 - (t - d) / 0.6) : 1);
    put(s + i, v * amp * e * 0.9, v * amp * e, 0.8);
  }
}
function pluck(b, m, amp, pan = 0) { bell(b, m, amp, { decay: 0.42, dur: 1.1, pan, send: 0.3, parts: [[1, 1], [2, 0.55], [3, 0.24], [4, 0.1]] }); }
function drum(b, m, amp) {
  const s = at(b); let ph = 0, lp = 0;
  for (let i = 0; i < 1.5 * SR; i++) { const t = i / SR; ph += (hz(m) * (1 + 0.5 * Math.exp(-t * 34))) / SR; lp += 0.08 * (rnd() - lp);
    const v = amp * (Math.sin(TAU * ph) * Math.exp(-t * 3.6) + 0.5 * Math.sin(TAU * ph * 1.51) * Math.exp(-t * 7) + lp * 2 * Math.exp(-t * 60)); put(s + i, v, v, 0.45); }
}
function shake(b, amp) {
  const s = at(b); let p = 0;
  for (let i = 0; i < 0.17 * SR; i++) { const t = i / SR, n = rnd(), h = n - p; p = n;
    const v = amp * (h * 0.3 + 0.26 * Math.sin(TAU * 5900 * t) + 0.22 * Math.sin(TAU * 7300 * t)) * Math.exp(-t * 25) * Math.min(1, t / 0.004); put(s + i, v * 0.75, v, 0.35); }
}
// Noise that swells and breaks: cymbal, wind, the wave of light.
function air(b, beats, amp, { peak = 0.5, tone = 0.4, high = true, pan = 0, send = 0.6 } = {}) {
  const s = at(b), n = Math.round(beats * BEAT * SR); let lp = 0, p = 0, pp = 0;
  for (let i = 0; i < n; i++) { const u = i / n, e = u < peak ? (u / peak) ** 2.4 : ((1 - u) / (1 - peak)) ** 2.2; lp += tone * (rnd() - lp);
    const v = high ? lp - p : lp; p = lp; pp += 0.5 * (v - pp); const o = (high ? v : pp) * amp * e; put(s + i, o * (1 - pan * (u * 2 - 1)), o * (1 + pan * (u * 2 - 1)), send); }
}

/* ---------- the tune ---------- */
const A = [[0, 84, 1.5], [1.5, 82, 0.5], [2, 81, 1], [3, 79, 1], [4, 77, 1], [5, 79, 1], [6, 81, 1], [7, 77, 1], [8, 79, 0.5], [8.5, 81, 0.5], [9, 82, 0.5], [9.5, 79, 0.5], [10, 81, 1.5], [11.5, 79, 0.5], [12, 77, 1], [13, 76, 1], [14, 77, 2]];
const B = [[0, 79, 1.5], [1.5, 81, 0.5], [2, 82, 1], [3, 79, 1], [4, 81, 1.5], [5.5, 82, 0.5], [6, 84, 1], [7, 79, 1], [8, 81, 0.5], [8.5, 83, 0.5], [9, 84, 1], [10, 86, 0.5], [10.5, 88, 0.5], [11, 89, 1], [12, 88, 1], [13, 86, 1], [14, 84, 2]];
const Z = [[0, 84, 1.5], [1.5, 82, 0.5], [2, 81, 1], [3, 79, 1], [4, 77, 1], [5, 79, 1], [6, 81, 1], [7, 77, 1], [8, 86, 0.5], [8.5, 86, 0.5], [9, 86, 0.5], [9.5, 86, 0.5], [10, 84, 1.5], [11.5, 82, 0.5], [12, 81, 1], [13, 79, 1], [14, 77, 2]];
const F = [53, 57, 60, 65], C = [52, 55, 60, 64], C7 = [52, 58, 60, 67], Bb = [50, 58, 62, 65], G = [55, 59, 62, 67], Dm = [50, 57, 62, 65], Am = [52, 57, 60, 64];
const hA = [[0, F, 3], [3, C, 1], [4, F, 2], [6, F, 2], [8, C7, 2], [10, F, 2], [12, F, 1], [13, C7, 1], [14, F, 2]];
const hB = [[0, C7, 4], [4, F, 2], [6, C, 2], [8, Am, 1], [9, C, 2], [11, F, 1], [12, C, 1], [13, G, 1], [14, C, 2]];
const hZ = [[0, F, 3], [3, C, 1], [4, Dm, 2], [6, F, 2], [8, Bb, 2], [10, F, 2], [12, F, 1], [13, C7, 1], [14, F, 2]];
const root = new Map([[F, 41], [C, 36], [C7, 36], [Bb, 46], [G, 43], [Dm, 38], [Am, 45]]);
const third = (m, ch) => { let best = m - 3; for (const c of ch) for (let o = 0; o < 4; o++) { const n = c + 12 * o; if (n < m - 2 && n > m - 10 && n > best - (best === m - 3 ? 99 : 0)) best = n; } return best; };
const chordAt = (h, b) => h.filter((x) => x[0] <= b).pop()[1];

// 0-8: night. Wind, one long chord, a music box finding the tune.
air(0, 9, 0.5, { tone: 0.02, high: false, peak: 0.55, pan: 0.5 });
[[41, 0.5], [53, 0.5], [60, 0.42], [65, 0.36]].forEach(([m, a], i) => strings(0.2, m, 7.9, a * 0.5, { bright: 0.07, attack: 1.6, pan: i % 2 ? 0.4 : -0.4, release: 1 }));
[[1, 89], [1.5, 84], [2.5, 81], [4, 89], [4.5, 86], [5.5, 82], [6, 81], [6.5, 79], [7, 81], [7.5, 82]].forEach(([b, m], i) => bell(b, m, 0.12, { pan: i % 2 ? 0.45 : -0.45, send: 0.9 }));
// 8-24: the spark. Music box alone, a low bow underneath.
for (const [b, m] of A) { bell(8 + b, m, 0.3, { send: 0.6 }); bell(8 + b, m + 12, 0.05, { decay: 0.8, pan: 0.5, send: 0.8 }); }
for (const [b, ch, d] of hA) { strings(8 + b, ch[0], d, 0.2, { bright: 0.08, attack: 0.3 }); strings(8 + b, ch[2], d, 0.15, { bright: 0.08, attack: 0.3, pan: 0.4 }); pluck(8 + b, root.get(ch), 0.2); }
for (let b = 0; b < 16; b += 2) shake(8 + b, 0.05);
// 24-40: the tree. Strings take the tune; plucked eighths and bells turn round it.
for (const [b, m, d] of A) { strings(24 + b, m - 12, d, 0.36, { bright: 0.2, attack: 0.07, pan: -0.2 }); strings(24 + b, m, d, 0.2, { bright: 0.24, attack: 0.07, pan: 0.2 }); bell(24 + b, m, 0.2); }
for (const [b, ch, d] of hA) { ch.forEach((m, i) => strings(24 + b, m, d, 0.17, { bright: 0.12, pan: i % 2 ? 0.5 : -0.5 })); strings(24 + b, root.get(ch), d, 0.32, { bright: 0.1 }); }
for (let b = 0; b < 16; b += 0.5) { const ch = chordAt(hA, b); pluck(24 + b, ch[Math.round(b * 2) % 4] + 12, 0.11, b % 1 ? 0.5 : -0.5); shake(24 + b, b % 1 ? 0.035 : 0.075); }
for (let b = 0; b < 16; b += 2) pluck(24 + b, root.get(chordAt(hA, b)), 0.3);
for (let i = 0; i < 9; i++) bell(24.4 + i * 1.62, [77, 81, 84, 89, 84, 89, 93, 96, 101][i], 0.05, { pan: Math.sin(i), send: 1 });
for (let b = 36; b < 40; b += 0.25) drum(b, 41, 0.03 + (b - 36) * 0.035);
air(35.5, 4.5, 1.1, { peak: 0.985, tone: 0.75 });
[...Array(16)].forEach((_, i) => bell(38 + i * 0.125, 65 + [0, 4, 7, 12][i % 4] + 12 * Math.floor(i / 4) * 0.75, 0.05 + i * 0.004, { decay: 0.7, send: 0.9 }));
// 40-56: the star, and the light rolling over the valley. Everybody plays.
drum(40, 29, 1.15); drum(40, 41, 0.6); air(40, 7, 1.5, { peak: 0.01, tone: 0.85 }); air(40, 12, 0.75, { peak: 0.12, tone: 0.05, high: false, pan: 0.6 });
[89, 93, 96, 101].forEach((m, i) => bell(40 + i * 0.09, m, 0.16, { decay: 2.2, dur: 4, pan: i % 2 ? 0.6 : -0.6, send: 1 }));
const full = (s, tune, h, k) => {
  for (const [b, m, d] of tune) {
    strings(s + b, m, d, 0.34 * k, { bright: 0.34, attack: 0.05, pan: 0.15 }); strings(s + b, m - 12, d, 0.36 * k, { bright: 0.28, attack: 0.05, pan: -0.15 });
    strings(s + b, third(m, chordAt(h, b)), d, 0.2 * k, { bright: 0.24, attack: 0.06, pan: 0.5 }); bell(s + b, m, 0.21 * k); bell(s + b, m + 12, 0.08 * k, { pan: 0.4 });
  }
  for (const [b, ch, d] of h) {
    ch.forEach((m, i) => { strings(s + b, m, d, 0.2 * k, { bright: 0.18, pan: i % 2 ? 0.6 : -0.6 }); if (i) choir(s + b, m, d, 0.016 * k); });
    strings(s + b, root.get(ch), d, 0.48 * k, { bright: 0.13 }); strings(s + b, root.get(ch) - 12, d, 0.26 * k, { bright: 0.09 });
  }
  for (let b = 0; b < 16; b++) { drum(s + b, b % 4 === 0 ? root.get(chordAt(h, b)) - 5 : 41, (b % 4 === 0 ? 0.42 : b % 2 === 0 ? 0.26 : 0.1) * k); shake(s + b, 0.09); shake(s + b + 0.5, 0.05); }
  for (let b = 0; b < 16; b += 0.5) pluck(s + b, chordAt(h, b)[Math.round(b * 2) % 4] + 12, 0.12 * k, b % 1 ? 0.6 : -0.6);
};
full(40, B, hB, 1);
for (let b = 54; b < 56; b += 0.25) drum(b, 36, 0.05 + (b - 54) * 0.1);
air(53, 3, 0.9, { peak: 0.98, tone: 0.75 });
// 56-72: Happy holidays.
drum(56, 29, 0.95); air(56, 6, 1.1, { peak: 0.01, tone: 0.85 });
full(56, Z, hZ, 1.06);
[[58, 93], [59, 96], [62, 89], [63, 93], [66, 98], [67, 96], [70, 93], [71, 96]].forEach(([b, m], i) => bell(b, m, 0.07, { pan: i % 2 ? 0.7 : -0.7, send: 1 }));
// 72-81: the last chord, and the music box once more.
drum(72, 29, 0.8); air(72, 6, 0.8, { peak: 0.01, tone: 0.8 });
[29, 41, 53, 57, 60, 65, 69, 72, 77].forEach((m, i) => strings(72, m, 5.2, i < 2 ? 0.42 : 0.22, { bright: 0.16, attack: 0.05, pan: i % 2 ? 0.5 : -0.5, release: 1.4 }));
[57, 60, 65, 69].forEach((m) => choir(72, m, 5, 0.017));
[[72, 89], [73.5, 86], [74, 84], [75, 81], [76, 79], [77, 77]].forEach(([b, m]) => bell(b, m, 0.17, { decay: 1.7, dur: 3.4, send: 0.9 }));
[65, 72, 77, 84, 89].forEach((m, i) => bell(77.5 + i * 0.22, m, 0.09, { decay: 2.2, dur: 1.6, pan: i % 2 ? 0.5 : -0.5, send: 1 }));

/* ---------- the hall (combs, then allpasses) ---------- */
function hall(x, spread) {
  const out = new Float32Array(N), pre = Math.round(0.024 * SR);
  for (const d of [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]) {
    const n = d + spread, buf = new Float32Array(n); let p = 0, lp = 0;
    for (let i = 0; i < N; i++) { const y = buf[p]; lp = y * 0.74 + lp * 0.26; buf[p] = (i >= pre ? x[i - pre] : 0) * 0.05 + lp * 0.875; out[i] += y; if (++p === n) p = 0; }
  }
  for (const d of [556, 441, 341, 225]) { const n = d + spread, buf = new Float32Array(n); let p = 0; for (let i = 0; i < N; i++) { const y = buf[p], v = out[i]; out[i] = y - v; buf[p] = v + y * 0.5; if (++p === n) p = 0; } }
  return out;
}
const rl = hall(wet[0], 0), rr = hall(wet[1], 23);
// How loud each part is before anything holds it back, so that the star is the loudest thing in the film.
for (const [n, p, q] of [['night', 0, 8], ['spark', 8, 24], ['tree', 24, 40], ['star', 40, 56], ['greeting', 56, 72], ['end', 72, 80]]) {
  let d = 0, w = 0, pk = 0; for (let i = at(p); i < at(q); i++) { d += dry[0][i] ** 2; w += (rl[i] * 0.95) ** 2; pk = Math.max(pk, Math.abs(dry[0][i] + rl[i] * 0.95)); }
  const k = at(q) - at(p); console.log(n.padEnd(9), 'dry', (10 * Math.log10(d / k)).toFixed(1), 'hall', (10 * Math.log10(w / k)).toFixed(1), 'peak', pk.toFixed(2));
}
const GAIN = 0.34;
// The quiet opening is lifted a little, for phones; the star keeps its room.
const RIDE = [[0, 1.75], [8, 1.55], [24, 1.3], [38, 1.12], [40, 1], [81, 1]];
const ride = (i) => { const b = i / SR / BEAT; for (let k = 1; k < RIDE.length; k++) if (b <= RIDE[k][0]) { const [a, x] = RIDE[k - 1], [c, y] = RIDE[k]; return x + ((y - x) * (b - a)) / (c - a); } return 1; };
const L = new Float32Array(N), R = new Float32Array(N); let peak = 0;
for (let i = 0; i < N; i++) {
  L[i] = Math.tanh((dry[0][i] + rl[i] * 0.95) * GAIN * ride(i)); R[i] = Math.tanh((dry[1][i] + rr[i] * 0.95) * GAIN * ride(i));
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const o = Buffer.alloc(44 + N * 4);
o.write('RIFF', 0); o.writeUInt32LE(36 + N * 4, 4); o.write('WAVEfmt ', 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(2, 22);
o.writeUInt32LE(SR, 24); o.writeUInt32LE(SR * 4, 28); o.writeUInt16LE(4, 32); o.writeUInt16LE(16, 34); o.write('data', 36); o.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const f = Math.min(1, i / 400) * Math.min(1, (N - i) / (SR * 1.3)); o.writeInt16LE(Math.round((L[i] / peak) * 0.93 * f * 32767), 44 + i * 4); o.writeInt16LE(Math.round((R[i] / peak) * 0.93 * f * 32767), 46 + i * 4); }
writeFileSync(process.argv[2] || 'score.wav', o);
console.log('seconds', (N / SR).toFixed(2), 'peak', peak.toFixed(2));
