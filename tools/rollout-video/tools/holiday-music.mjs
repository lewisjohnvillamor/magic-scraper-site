// "Deck the Halls" (traditional) on a music box, made here note by note.
// One beat is 14 frames at 30 fps, so every bell lands on a frame of HolidayVideo.tsx.
import { writeFileSync } from "node:fs";
const SR = 44100, BEAT = 14 / 30, LEN = 18.8, N = Math.ceil(SR * LEN);
const L = new Float32Array(N), R = new Float32Array(N);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function tone(beat, midi, amp, { decay = 1.1, parts = [[1, 1], [2, 0.35], [3.01, 0.16], [5.4, 0.07]], pan = 0, attack = 0.003, dur = 2.6 } = {}) {
  const s = Math.round(beat * BEAT * SR), f = hz(midi);
  for (let i = 0; i < dur * SR && s + i < N; i++) {
    const t = i / SR; let v = 0;
    for (const [r, a] of parts) v += a * Math.sin(2 * Math.PI * f * r * t) * Math.exp((-t * (1 + r * 0.6)) / decay);
    v *= amp * Math.min(1, t / attack) * Math.min(1, (dur - t) / 0.05);
    L[s + i] += v * (1 - pan) * 0.7; R[s + i] += v * (1 + pan) * 0.7;
  }
}
let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function shake(beat, amp) {                       // sleigh bells: bright noise and a few high rings
  const s = Math.round(beat * BEAT * SR); let p = 0;
  for (let i = 0; i < 0.16 * SR && s + i < N; i++) {
    const t = i / SR, n = rnd(), h = n - p; p = n;
    const v = amp * (h * 0.35 + 0.3 * Math.sin(2 * Math.PI * 6100 * t) + 0.25 * Math.sin(2 * Math.PI * 7430 * t)) * Math.exp(-t * 26) * Math.min(1, t / 0.004);
    L[s + i] += v * 0.8; R[s + i] += v;
  }
}
const pad = (beat, notes, beats, amp) => notes.forEach((m, k) => {
  const s = Math.round(beat * BEAT * SR), d = beats * BEAT + 0.35;
  for (let i = 0; i < d * SR && s + i < N; i++) {
    const t = i / SR, e = Math.min(1, t / 0.12) * Math.min(1, (d - t) / 0.35);
    const v = amp * e * (Math.sin(2 * Math.PI * hz(m) * t) + 0.3 * Math.sin(4 * Math.PI * hz(m) * t + k));
    L[s + i] += v * (k % 2 ? 0.6 : 1); R[s + i] += v * (k % 2 ? 1 : 0.6);
  }
});
// F major. [beat, note, seconds of ring]
const TUNE = [[0, 84], [1.5, 82], [2, 81], [3, 79], [4, 77], [5, 79], [6, 81], [7, 77], [8, 79], [8.5, 81], [9, 82], [9.5, 79], [10, 81], [11.5, 79], [12, 77], [13, 76], [14, 77]];
const LOW = { 84: 81, 82: 79, 81: 77, 79: 76, 77: 72, 76: 72 };
const F = [53, 57, 60], C = [52, 55, 60, 58];
const CH = [[0, F, 3], [3, C, 1], [4, F, 1], [5, C, 1], [6, F, 2], [8, C, 2], [10, F, 3], [13, C, 1], [14, F, 2]];
// Intro: a run up to the first note.
[65, 69, 72, 77, 81, 77, 81, 82].forEach((m, i) => tone(i * 0.5, m, 0.11 + i * 0.006, { pan: i % 2 ? 0.3 : -0.3 }));
pad(0, F, 4, 0.022);
for (const [start, full] of [[4, false], [20, true]]) {
  for (const [b, m] of TUNE) {
    tone(start + b, m, full ? 0.23 : 0.25, { decay: 1.3 });
    if (full) { tone(start + b, LOW[m], 0.1, { pan: 0.35 }); tone(start + b, m - 12, 0.07, { pan: -0.35 }); }
  }
  for (const [b, ch, d] of CH) { pad(start + b, ch, d, full ? 0.034 : 0.024); tone(start + b, ch === F ? 41 : 48, full ? 0.17 : 0.12, { decay: 0.7, parts: [[1, 1], [2, 0.4], [3, 0.12]] }); }
  for (let b = 0; b < 16; b += full ? 0.5 : 1) shake(start + b, b % 1 ? 0.045 : 0.085);
}
// The star lands; then the last chord rings out.
[89, 93, 96].forEach((m, i) => tone(19 + i * 0.16, m, 0.09, { pan: 0.2 }));
[53, 65, 72, 77, 81, 84, 89].forEach((m, i) => tone(36 + i * 0.12, m, 0.12, { decay: 2, dur: 1.9, pan: i % 2 ? 0.4 : -0.4 }));
shake(36, 0.1);
// A small room.
for (const [d, g] of [[0.031, 0.2], [0.047, 0.17], [0.071, 0.15], [0.113, 0.12], [0.173, 0.09]]) {
  const k = Math.round(d * SR);
  for (let i = N - 1; i >= k; i--) { L[i] += g * R[i - k]; R[i] += g * L[i - k]; }
}
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const out = Buffer.alloc(44 + N * 4);
out.write("RIFF", 0); out.writeUInt32LE(36 + N * 4, 4); out.write("WAVEfmt ", 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22);
out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write("data", 36); out.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  const fade = Math.min(1, (N - i) / (SR * 0.9));
  out.writeInt16LE(Math.round((L[i] / peak) * 0.85 * fade * 32767), 44 + i * 4); out.writeInt16LE(Math.round((R[i] / peak) * 0.85 * fade * 32767), 46 + i * 4);
}
writeFileSync(process.argv[2], out);
console.log("peak", peak.toFixed(2), "seconds", LEN);
