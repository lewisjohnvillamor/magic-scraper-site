import { pine, valley } from "./JanuaryScenery";
import { brush, clamp01, type Ctx, ease, lift, paint, ringPoints, rng, span, spatter, wet } from "./watercolor";

/* "Coming in January": what 2.1.14 brings, in a painted world. Every frame is
   drawn on one canvas, from the frame number alone. The screens are photographs
   of the real extension (public/january) reading the practice pages on
   magicscraper.app; every business in them is invented. */

export const W = 1920;
export const H = 1080;
const INK = "#22304a"; // indigo, as a painter mixes a black
const RUST = "#b8502a";
const PINE = "#2f6b57";
const SERIF = "Fraunces";
const SANS = "Archivo";
const BLACK = "#17150f";

/* ---------- pictures ---------- */

const two = (i: number) => String(i).padStart(2, "0");
const RUNS = Array.from({ length: 8 }, (_, i) => `d-run${i}`);
const SCROLL = Array.from({ length: 45 }, (_, i) => `d-s${two(i)}`);
const DETAIL = ["d-before", ...RUNS, ...SCROLL];
const ALL = [...DETAIL, "ai0", "ai1", "schedule", "p-look", "p-none"];
const pics = new Map<string, HTMLImageElement>();
export const loadPictures = (url: (name: string) => string) =>
  Promise.all(
    ALL.map(async (s) => {
      const im = new Image();
      im.src = url(`january/${s}.png`);
      await im.decode();
      pics.set(s, im);
    }),
  );

/* ---------- pieces ---------- */

type Lines = [string, string][];
const words = (c: Ctx, f: number, at: number, lines: Lines, x: number, y: number, size: number, align: CanvasTextAlign) =>
  lines.forEach(([text, color], i) => {
    const set = (k: Ctx) => {
      k.font = `700 ${size}px ${SERIF}`;
      k.wordSpacing = `${size * 0.09}px`;
    };
    c.save();
    set(c);
    const w = c.measureText(text).width;
    c.restore();
    const yy = y + i * size * 1.1;
    const x0 = align === "center" ? x - w / 2 : x;
    wet(c, span(f, at + i * 9, at + 30 + i * 9), [x0 - 20, yy - size, w + 40, size * 1.35], 60 + i, (k) => {
      set(k);
      k.textAlign = align;
      k.fillStyle = color;
      k.fillText(text, x, yy);
      k.wordSpacing = "0px";
    });
  });

/** A painted title: the same paint, in a steadier hand than the landscape. */
const title = (c: Ctx, f: number, at: number, lines: Lines, x: number, y: number, size: number, align: CanvasTextAlign = "left") =>
  paint(c, 0, Math.round(y - size * 1.3), W, Math.round(size * (1.5 + lines.length * 1.1)), (k) => words(k, f, at, lines, x, size * 1.3, size, align), { glass: true, seed: 21, rough: 0.26 });

/** Plain words, faded and slid into place. */
const say = (
  c: Ctx, f: number, at: number, lines: string[], x: number, y: number,
  { size = 46, weight = 500, color = "#3b4760", align = "left" as CanvasTextAlign } = {},
) => {
  const p = span(f, at, at + 16);
  if (p <= 0) return;
  c.save();
  c.globalAlpha *= p;
  c.font = `${weight} ${size}px ${SANS}`;
  c.fillStyle = color;
  c.textAlign = align;
  const dy = 18 * (1 - ease(span(f, at, at + 22)));
  lines.forEach((l, i) => c.fillText(l, x, y + i * size * 1.36 + dy));
  c.restore();
};

// The pool of colour a screen sits on.
const pool = (c: Ctx, p: number, x: number, y: number, w: number, h: number, colors: string[], seed: number) => {
  const r = rng(seed);
  wet(c, p, [x - 60, y - 60, w + 120, h + 120], seed, (k) => {
    for (let i = 0; i < 16; i++) {
      k.globalAlpha = 0.34;
      k.fillStyle = colors[i % colors.length];
      k.beginPath();
      k.ellipse(x + (0.12 + r() * 0.76) * w, y + (0.12 + r() * 0.76) * h, w * (0.22 + r() * 0.2), h * (0.2 + r() * 0.18), r() * 3, 0, 7);
      k.fill();
    }
  }, "middle");
};

const ground = (c: Ctx, f: number, seed: number) =>
  wet(c, span(f, 0, 34), [0, H * 0.84, W, H * 0.16], seed, (k) => {
    const g = k.createLinearGradient(0, H * 0.9, 0, H);
    g.addColorStop(0, "#a9c4da");
    g.addColorStop(1, "#a9c4da00");
    k.fillStyle = g;
    k.beginPath();
    k.moveTo(-40, H + 20);
    for (let x = -40; x <= W + 40; x += 30) k.lineTo(x, H * 0.935 + 20 * Math.sin(x / 260 + seed) + 7 * Math.sin(x / 80));
    k.lineTo(W + 40, H + 20);
    k.fill();
  });

const grove = (c: Ctx, f: number, list: [number, number][], seed: number) =>
  list.forEach(([x, h], i) =>
    wet(c, span(f, 8 + i * 5, 36 + i * 5), [x - h * 0.3, H * 0.975 - h, h * 0.6, h], seed + i, (k) => pine(k, x, H * 0.975, h, seed + i, i % 2 ? PINE : "#234f49", "30"), "bottom"));

const TORN = [[0, 0.08], [0.02, 0.3], [0, 0.52], [0.02, 0.76], [0, 1], [1, 0.94], [0.98, 0.7], [1, 0.46], [0.98, 0.22], [1, 0]];
const tapeOn = (c: Ctx, x: number, y: number, turn: number, color: string) => {
  c.save();
  c.translate(x + 85, y + 23);
  c.rotate((turn * Math.PI) / 180);
  c.globalAlpha *= 0.78;
  c.fillStyle = color;
  c.beginPath();
  TORN.forEach(([u, v]) => c.lineTo(u * 170 - 85, v * 46 - 23));
  c.fill();
  c.restore();
};

const EDGE = 14;
type PrintOpt = { left: number; top: number; width: number; native?: [number, number]; at: number; turn?: number; tape?: string; round?: boolean };
/** A real screen, taped to the paper like a print. over() draws on top of it, in the screen's own place. */
const print = (c: Ctx, f: number, name: string, { left, top, width, native = [460, 500], at, turn = 0, tape = "#e9c98b", round }: PrintOpt, over?: (c: Ctx, k: number) => void) => {
  const shown = span(f, at, at + 12);
  if (shown <= 0) return;
  const s = 1 - ease(span(f, at, at + 24));
  const k = width / native[0];
  const height = native[1] * k;
  const w = width + EDGE * 2;
  const h = height + EDGE * 2;
  const im = pics.get(name)!;
  c.save();
  c.globalAlpha *= shown;
  c.translate(left + w / 2 + s * 40, top + h / 2 + s * 36);
  c.rotate((turn * Math.PI) / 180);
  c.translate(-w / 2, -h / 2);
  c.save();
  c.fillStyle = "#fffdf8";
  c.shadowColor = "rgba(34,48,74,.40)";
  c.shadowBlur = 44;
  c.shadowOffsetY = 22;
  c.fillRect(0, 0, w, h);
  c.shadowColor = "rgba(34,48,74,.25)";
  c.shadowBlur = 4;
  c.shadowOffsetY = 2;
  c.fillRect(0, 0, w, h);
  c.restore();
  c.save();
  c.beginPath();
  c.roundRect(EDGE, EDGE, width, height, round ? 14 * k : 0);
  c.clip();
  c.imageSmoothingQuality = "high";
  const iw = width * (round ? 1.012 : 1);
  c.drawImage(im, EDGE - (iw - width) / 2, EDGE - (iw - width) / 2, iw, (iw * im.naturalHeight) / im.naturalWidth);
  c.restore();
  tapeOn(c, -48, -20, -32, tape);
  tapeOn(c, width - 66, -22, 30, tape);
  c.translate(EDGE, EDGE);
  over?.(c, k);
  c.restore();
};

/** Circled with a loaded brush. box is in the screen's own pixels. */
const circled = (c: Ctx, f: number, k: number, box: number[], at: number, off = 1e9, seed = 3, pad = [22, 17]) => {
  if (f < at || f > off + 8) return;
  const [x, y, w, h] = box.map((v) => v * k);
  const room = 90;
  const cw = Math.round(w + room * 2);
  const ch = Math.round(h + room * 2);
  c.save();
  c.globalAlpha *= 1 - span(f, off, off + 8);
  paint(c, x - room, y - room, cw, ch, (q) => {
    q.fillStyle = "#c4512a";
    brush(q, ringPoints(cw / 2, ch / 2, w / 2 + pad[0], h / 2 + pad[1]), 11, ease(span(f, at, at + 20)), seed);
  }, { glass: true, seed, rough: 0.55 });
  c.restore();
};

/** The pointer: comes in, and presses at each stop. */
const pointer = (c: Ctx, f: number, k: number, from: [number, number], stops: { f: number; x: number; y: number }[], out: number) => {
  let [x, y] = from;
  const start = stops[0].f - 30;
  if (f < start || f > out + 8) return;
  stops.forEach((s, i) => {
    const p = ease(span(f, i ? s.f - 22 : start, s.f - 2));
    x += (s.x - x) * p;
    y += (s.y - y) * p;
  });
  const press = Math.max(...stops.map((s) => (f < s.f ? span(f, s.f - 3, s.f) : 1 - span(f, s.f, s.f + 7))));
  c.save();
  c.globalAlpha *= span(f, start, start + 8) * (1 - span(f, out, out + 8));
  c.translate(x * k + 10, y * k + 6);
  const z = (64 / 24) * (1 - press * 0.2);
  c.scale(z, z);
  c.shadowColor = "rgba(34,48,74,.4)";
  c.shadowBlur = 8;
  c.shadowOffsetY = 4;
  const p = new Path2D("M0 0 L0 16.5 L4.4 12.5 L7.2 18.9 L10 17.7 L7.2 11.5 L13 11.2 Z");
  c.fillStyle = INK;
  c.fill(p);
  c.shadowColor = "transparent";
  c.strokeStyle = "#fff";
  c.lineWidth = 1.5;
  c.lineJoin = "round";
  c.stroke(p);
  c.restore();
};

const snow = (c: Ctx, f: number, from: number, n = 70) => {
  const r = rng(77);
  c.save();
  c.globalAlpha *= 0.92 * span(f, from, from + 40);
  c.fillStyle = "#fffefa";
  c.shadowColor = "rgba(60,80,120,.35)";
  c.shadowBlur = 2;
  c.shadowOffsetY = 1;
  for (let i = 0; i < n; i++) {
    const x0 = r() * W;
    const y0 = r() * H;
    const s = 5 + r() * 9;
    const v = 1.1 + r() * 1.5;
    const ph = r() * 6;
    c.beginPath();
    c.ellipse(x0 + Math.sin(f / 34 + ph) * 22, ((y0 + f * v) % (H + 40)) - 20, s / 2, s * 0.53, ph, 0, 7);
    c.fill();
  }
  c.restore();
};

const logo = (c: Ctx, x: number, y: number, s: number) => {
  c.save();
  c.translate(x, y);
  c.fillStyle = BLACK;
  c.beginPath();
  c.roundRect(0, 0, s, s, s * 0.22);
  c.fill();
  c.translate(s * 0.19, s * 0.19);
  c.scale((s * 0.62) / 24, (s * 0.62) / 24);
  c.strokeStyle = "#faf8f4";
  c.lineWidth = 2.4;
  c.lineCap = "round";
  c.stroke(new Path2D("M4 20 L14 10 M18 3 v5 M15.5 5.5 h5"));
  c.restore();
};

const panel = (c: Ctx, x: number, y: number, w: number, h: number, r: number | number[], fill: string, shadow = false) => {
  c.save();
  if (shadow) {
    c.shadowColor = "rgba(34,48,74,.42)";
    c.shadowBlur = 34;
    c.shadowOffsetY = 18;
  }
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
  c.restore();
};

const page = (c: Ctx, seed: number, draw: (k: Ctx) => void) => paint(c, 0, 0, W, H, draw, { seed });
const glow = (k: Ctx, p: number, y: number, rx: number, ry: number) =>
  lift(k, p, (q) => {
    q.filter = "blur(64px)";
    q.beginPath();
    q.ellipse(W / 2, y, rx, ry, 0, 0, 7);
    q.fill();
    q.filter = "none";
  });

/* ---------- scenes ---------- */

const opening = (c: Ctx, f: number) => {
  page(c, 0, (k) => {
    valley(k, f + 10, W, H, "dawn", 1.3);
    glow(k, span(f, 42, 62) * 0.62, H * 0.235, 640, 170);
  });
  title(c, f, 52, [["Coming in January", INK]], W / 2, 290, 176, "center");
  snow(c, f, 60);
  const p = span(f, 82, 98);
  if (p > 0) {
    c.save();
    c.globalAlpha *= p;
    c.font = `600 58px ${SERIF}`;
    const w = c.measureText("Magic Scraper").width;
    const x = (W - (66 + 22 + w)) / 2;
    logo(c, x, 344, 66);
    c.fillStyle = INK;
    c.fillText("Magic Scraper", x + 88, 397);
    c.restore();
  }
};

const details = (c: Ctx, f: number) => {
  const click = 92;
  const each = 9;
  const done = click + 6 + 8 * each;
  const index = f < click + 2 ? 0 : f < done ? 1 + Math.min(7, Math.floor((f - click - 2) / each)) : 9 + Math.round(span(f, done + 14, done + 68) * 44);
  page(c, 1, (k) => {
    pool(k, span(f, 4, 46), 960, 40, 900, 960, ["#9cc4dc", "#c3dcea", "#8fb6d6"], 12);
    ground(k, f, 2);
    grove(k, f, [[70, 250], [840, 190]], 90);
    // eight little pages, one painted as each is read
    for (let i = 0; i < 8; i++) {
      const x = 200 + (i % 4) * 158;
      const y = 640 + Math.floor(i / 4) * 176;
      wet(k, span(f, click + 2 + i * each, click + 24 + i * each), [x - 20, y - 20, 150, 170], 200 + i, (q) => {
        q.save();
        q.translate(x + 52, y + 68);
        q.rotate((((i * 37) % 9) - 4) * 0.018);
        q.fillStyle = ["#f0c98d", "#a9cfdf", "#e9b19b", "#a8cbb0"][i % 4];
        q.fillRect(-52, -68, 108, 138);
        q.fillStyle = ["#b87b2c", "#3f7896", "#b8502a", "#2f6b57"][i % 4];
        q.fillRect(-36, -50, 62, 13);
        for (let j = 0; j < 4; j++) q.fillRect(-36, -20 + j * 21, 74 - ((j * 23) % 34), 7);
        q.restore();
      }, "top");
    }
  });
  title(c, f, 8, [["Get the details", INK], ["in one press", RUST]], 108, 232, 122);
  say(c, f, 34, ["Opens each row’s own page and adds", "what is there: address, phone, email."], 112, 457);
  print(c, f, DETAIL[index], { left: 1000, top: 66, width: 808, at: 18, turn: 0.7 }, (q, k) => {
    circled(q, f, k, [196, 202, 95, 26], 52, click + 1);
    pointer(q, f, k, [380, 420], [{ f: click, x: 246, y: 217 }], click + 12);
  });
};

const claude = (c: Ctx, f: number) => {
  const a = 74;
  const b = 134;
  page(c, 4, (k) => {
    pool(k, span(f, 2, 42), 1010, 50, 850, 960, ["#f0c3a0", "#f6dcc0", "#e8a98c"], 31);
    ground(k, f, 5);
    grove(k, f, [[78, 210], [900, 230]], 110);
    // two places, and the line that joins them
    const blot = (x: number, color: string, seed: number, p: number) =>
      wet(k, p, [x - 120, 610, 240, 240], seed, (q) => {
        q.fillStyle = color;
        q.beginPath();
        const r = rng(seed);
        for (let i = 0; i < 24; i++) {
          const t = (i / 24) * Math.PI * 2;
          const d = 96 * (0.93 + r() * 0.12);
          q.lineTo(x + Math.cos(t) * d, 730 + Math.sin(t) * d);
        }
        q.fill();
      }, "middle");
    blot(250, "#7fb39b", 301, span(f, 40, 66));
    blot(752, "#e39a74", 302, span(f, 48, 74));
    const p = span(f, b + 2, b + 26);
    if (p > 0) {
      k.fillStyle = "#3f6f94";
      brush(k, [[338, 734], [420, 690], [502, 762], [584, 694], [664, 728]], 17, ease(p), 5);
      spatter(k, 502, 720, 120, 16, 9, span(f, b + 18, b + 34));
    }
  });
  title(c, f, 6, [["Connect Claude", INK], ["with one button", RUST]], 108, 232, 118);
  say(c, f, 30, ["Claude opens with everything filled in.", "You allow it once."], 112, 449);
  say(c, f, 62, ["Your browser"], 250, 889, { size: 38, color: INK, align: "center" });
  say(c, f, 70, ["Claude"], 752, 889, { size: 38, color: INK, align: "center" });
  print(c, f, f < a + 2 ? "ai0" : "ai1", { left: 1050, top: 96, width: 760, native: [392, 304 + 143 * ease(span(f, a + 2, a + 14))], at: 14, turn: -0.6, tape: "#a9cbb6", round: true }, (q, k) => {
    circled(q, f, k, [17, 227, 343, 37], a + 18, b + 6, 6);
    pointer(q, f, k, [300, 290], [{ f: a, x: 104, y: 154 }, { f: b, x: 200, y: 247 }], b + 14);
  });
};

const ASK = "Read this page every day at 5:30 and keep the list for me.";
const BREAK = "Read this page every day at 5:30 ".length;
const daily = (c: Ctx, f: number) => {
  const click = 162;
  page(c, 7, (k) => {
    pool(k, span(f, 2, 44), 960, 50, 900, 700, ["#f7dca2", "#f3c9a4", "#fbe9c4"], 44);
    ground(k, f, 9);
    grove(k, f, [[66, 200], [880, 170]], 130);
    // five mornings, rising one after another
    for (let i = 0; i < 5; i++) {
      const p = span(f, click + 14 + i * 12, click + 40 + i * 12);
      const x = 1062 + i * 178;
      const y = 912 - ease(p) * 26;
      wet(k, p, [x - 80, y - 90, 160, 160], 400 + i, (q) => {
        q.fillStyle = "#f0b23f";
        q.beginPath();
        q.arc(x, y, 46, 0, 7);
        q.fill();
        q.fillStyle = "#e07f45";
        for (let j = 0; j < 11; j++) {
          const t = (j / 11) * Math.PI * 2 + 0.2;
          brush(q, [[x + Math.cos(t) * 60, y + Math.sin(t) * 60], [x + Math.cos(t) * 80, y + Math.sin(t) * 80]], 8, 1, j);
        }
      }, "middle");
    }
  });
  title(c, f, 6, [["Read it every day,", INK], ["by itself", RUST]], 108, 232, 118);
  say(c, f, 34, ["You, to ChatGPT or Claude"], 112, 449, { size: 34, color: "#5f6a80" });
  const on = span(f, 28, 38);
  if (on > 0) {
    c.save();
    c.globalAlpha *= on;
    const z = 0.94 + 0.06 * ease(span(f, 28, 44));
    c.translate(529, 570);
    c.scale(z, z);
    c.translate(-529, -570);
    panel(c, 112, 474, 834, 192, [34, 34, 34, 8], INK, true);
    c.fillStyle = "#fdfaf3";
    c.font = `500 46px ${SANS}`;
    const typed = ASK.slice(0, Math.round(span(f, 36, 88) * ASK.length));
    const cursor = f < 94 && f % 16 < 9 ? "|" : "";
    const first = typed.slice(0, BREAK);
    const second = typed.slice(BREAK);
    c.fillText(first + (second ? "" : cursor), 154, 555);
    if (second) c.fillText(second + cursor, 154, 617);
    c.restore();
  }
  say(c, f, 104, ["Click Allow once. It runs in your", "browser while it is open."], 112, 777);
  ["Mon", "Tue", "Wed", "Thu", "Fri"].forEach((d, i) => say(c, f, click + 26 + i * 12, [d], 1062 + i * 178, 1014, { size: 36, weight: 600, color: INK, align: "center" }));
  print(c, f, "schedule", { left: 1010, top: 64, width: 790, native: [460, 383], at: 98, turn: 0.8, tape: "#e7a78c" }, (q, k) => {
    circled(q, f, k, [235, 280, 201, 37], 128, 1e6, 8);
    pointer(q, f, k, [300, 380], [{ f: click, x: 338, y: 300 }], click + 14);
  });
};

const pickIt = (c: Ctx, f: number) => {
  page(c, 10, (k) => {
    pool(k, span(f, 2, 40), 980, 170, 880, 700, ["#b9d8c4", "#d5e8d9", "#9cc7b0"], 58);
    ground(k, f, 12);
    grove(k, f, [[60, 230], [1860, 260]], 150);
    for (let i = 0; i < 5; i++) {
      const p = span(f, 24 + i * 5, 48 + i * 5);
      if (p <= 0) continue;
      k.fillStyle = i === 2 ? "#f0b98d" : "#a9cfdf";
      brush(k, [[190, 640 + i * 66], [440, 634 + i * 66], [790, 642 + i * 66]], 36, ease(p), 20 + i);
    }
    const p = span(f, 84, 106);
    if (p > 0) {
      k.fillStyle = "#c4512a";
      brush(k, ringPoints(490, 772, 360, 46), 13, ease(p), 31);
    }
  });
  title(c, f, 4, [["No list found?", INK], ["Pick it yourself", RUST]], 108, 232, 118);
  say(c, f, 26, ["It waits for slow pages. Still nothing?", "Click one row, and it finds the rest."], 112, 449);
  print(c, f, f < 50 ? "p-look" : "p-none", { left: 1040, top: 196, width: 770, native: [460, 330], at: 14, turn: -0.7 }, (q, k) => circled(q, f, k, [18, 66, 94, 26], 66, 1e6, 11, [17, 11]));
};

const ending = (c: Ctx, f: number) => {
  page(c, 2, (k) => {
    valley(k, f + 34, W, H, "dusk", 1.6);
    glow(k, span(f, 14, 34) * 0.7, H * 0.3, 780, 260);
  });
  title(c, f, 22, [["What should I build next?", INK]], W / 2, 250, 132, "center");
  snow(c, f, 0);
  const p = span(f, 58, 72);
  if (p > 0) {
    c.save();
    c.globalAlpha *= p;
    const z = 0.92 + 0.08 * ease(span(f, 58, 78));
    c.translate(W / 2, 375);
    c.scale(z, z);
    c.font = `700 66px ${SANS}`;
    c.textAlign = "center";
    const w = c.measureText("magicscraper.app/requests").width + 120;
    panel(c, -w / 2, -60, w, 120, 60, INK);
    c.fillStyle = "#fdfaf3";
    c.fillText("magicscraper.app/requests", 0, 23);
    c.restore();
  }
  say(c, f, 76, ["See the ideas, vote, or add your own."], W / 2, 503, { weight: 600, color: INK, align: "center" });
  const q = span(f, 92, 108);
  if (q > 0) {
    c.save();
    c.globalAlpha *= q;
    panel(c, 420, 872, 1080, 162, 26, "rgba(255,253,248,.93)");
    c.restore();
    say(c, f, 92, ["A free update for everyone, in January."], W / 2, 940, { size: 40, weight: 700, color: INK, align: "center" });
    say(c, f, 92, ["AI assistants and daily reads are part of Pro."], W / 2, 994, { size: 38, color: INK, align: "center" });
  }
};

/* ---------- the film ---------- */

// Scenes begin on a bar of the music, which is 70 frames long.
const STARTS = [0, 140, 420, 630, 910, 1050];
const SCENES = [opening, details, claude, daily, pickIt, ending];
export const JANUARY_FRAMES = 1260; // 42 s
const X = 15;
let other: HTMLCanvasElement | null = null;

export const drawJanuary = (c: Ctx, frame: number) => {
  let i = STARTS.length - 1;
  while (STARTS[i] > frame) i--;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  const p = clamp01((frame - STARTS[i]) / X);
  if (i && p < 1) {
    SCENES[i - 1](c, frame - STARTS[i - 1]);
    other = other || Object.assign(document.createElement("canvas"), { width: W, height: H });
    const o = other.getContext("2d")!;
    o.setTransform(1, 0, 0, 1, 0, 0);
    SCENES[i](o, frame - STARTS[i]);
    c.globalAlpha = p;
    c.drawImage(other, 0, 0);
    c.globalAlpha = 1;
  } else SCENES[i](c, frame - STARTS[i]);
};
export { drawJanuary as drawFrame };
