import { pine, valley } from "./JanuaryScenery";
import {
  brush,
  clamp01,
  type Ctx,
  ease,
  paint,
  rng,
  span,
  spatter,
  wet,
} from "./watercolor";

/* A Christmas card that paints itself, tall, for Shorts. The tune is "We Wish
   You a Merry Christmas" (traditional): a beat is 12 frames, a bar 36, and the
   first bar begins on frame 12. */

const W = 1080;
const H = 1920;
export const CHRISTMAS_FRAMES = 648; // 21.6 s
const bar = (n: number) => 12 + n * 36;
const SERIF = "Fraunces";
const SANS = "Archivo";

const TX = 540; // the tree
const BASE = 1560;
const TALL = 735;
const TIP = BASE - TALL;
const half = (y: number) => 12 + (y - TIP) * 0.33; // half its width at a height

/* ---------- letters ---------- */

const set = (k: Ctx, size: number) => {
  k.font = `700 ${size}px ${SERIF}`;
  k.textAlign = "center";
  k.wordSpacing = `${size * 0.09}px`;
};
const spare: HTMLCanvasElement[] = [];
const blank = (i: number) => {
  spare[i] =
    spare[i] ||
    Object.assign(document.createElement("canvas"), { width: W, height: H });
  const k = spare[i].getContext("2d")!;
  k.setTransform(1, 0, 0, 1, 0, 0);
  k.globalCompositeOperation = "source-over";
  k.globalAlpha = 1;
  k.clearRect(0, 0, W, H);
  return k;
};
type Line = { at: number; to: number; text: string; y: number; size: number };
/** Letters left as bare paper in the night sky, warmed with a little gold. */
const letters = (
  c: Ctx,
  f: number,
  alpha: number,
  top: number,
  height: number,
  lines: Line[],
) => {
  if (alpha <= 0 || lines.every((l) => f <= l.at)) return;
  const m = blank(0);
  lines.forEach((l, i) => {
    set(m, l.size);
    const w = m.measureText(l.text).width;
    wet(
      m,
      span(f, l.at, l.to),
      [W / 2 - w / 2 - 20, l.y - l.size, w + 40, l.size * 1.35],
      500 + i,
      (k) => {
        set(k, l.size);
        k.fillStyle = "#fff";
        k.fillText(l.text, W / 2, l.y);
        k.wordSpacing = "0px";
      },
      "left",
      "source-over",
    );
  });
  const o = blank(1);
  paint(
    o,
    0,
    top,
    W,
    height,
    (k) => {
      lines.forEach((l) => {
        const g = k.createLinearGradient(
          0,
          l.y - top - l.size * 0.45,
          0,
          l.y - top + l.size * 0.16,
        );
        g.addColorStop(0, "#ffffff");
        g.addColorStop(1, "#f7d38a");
        k.fillStyle = g;
        k.fillRect(0, l.y - top - l.size * 0.8, W, l.size * 1.1);
      });
    },
    { seed: 6, rough: 0.6 },
  );
  o.globalCompositeOperation = "destination-in";
  o.drawImage(m.canvas, 0, 0);
  c.save();
  c.globalAlpha = alpha;
  c.shadowColor = "rgba(16,26,66,.6)";
  c.shadowBlur = 16;
  c.shadowOffsetY = 3;
  c.drawImage(o.canvas, 0, 0);
  c.restore();
};

/* ---------- the tree and what is on it ---------- */

// Snow lying on the boughs.
const dusting = (k: Ctx) => {
  const r = rng(19);
  k.fillStyle = "#fff";
  for (let i = 0; i < 46; i++) {
    const y = TIP + 70 + Math.pow(r(), 0.8) * (TALL - 130);
    const x = TX + (r() * 2 - 1) * half(y) * 0.86;
    const w = 12 + r() * 26;
    k.globalAlpha = 0.85;
    k.beginPath();
    k.ellipse(x, y, w, 4 + r() * 5, (x < TX ? -1 : 1) * 0.32, 0, 7);
    k.fill();
  }
  k.globalAlpha = 1;
};

const SWAGS = [0.27, 0.45, 0.64, 0.84];
const swag = (i: number): [number, number][] => {
  const y = TIP + TALL * SWAGS[i];
  const h = half(y) * 0.95;
  const d = i % 2 ? -1 : 1;
  return [0, 0.2, 0.4, 0.6, 0.8, 1].map(
    (t) =>
      [
        TX + d * (t * 2 - 1) * h,
        y + (t - 0.5) * 46 + Math.sin(t * Math.PI) * 44,
      ] as [number, number],
  );
};

const BALLS: [number, number, number][] = [
  // along, down, size — one on every beat
  [-0.28, 0.33, 25],
  [0.42, 0.4, 27],
  [-0.52, 0.52, 30],
  [0.12, 0.5, 26],
  [0.58, 0.6, 31],
  [-0.2, 0.66, 32],
  [-0.68, 0.74, 34],
  [0.3, 0.74, 31],
  [0.56, 0.77, 34],
  [-0.38, 0.86, 35],
  [0.08, 0.89, 34],
  [0.02, 0.24, 21],
];
const COLORS = ["#c23b2c", "#e3a52c", "#3c79a8", "#d9604a"];
const ballAt = (i: number) => bar(9) + i * 12;
const ballXY = ([u, v]: [number, number, number]): [number, number] => {
  const y = TIP + TALL * v;
  return [TX + u * half(y), y];
};
const pop = (p: number) =>
  p <= 0
    ? 0
    : p >= 1
      ? 1
      : 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2);

const star = (
  k: Ctx,
  x: number,
  y: number,
  r1: number,
  r2: number,
  points: number,
  turn: number,
) => {
  k.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = turn + (i / (points * 2)) * Math.PI * 2;
    const d = i % 2 ? r2 : r1;
    k.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  k.fill();
};

const GIFTS: [number, number, number, number, string, string][] = [
  [250, 1622, 190, 134, "#c7452f", "#f1c765"],
  [640, 1636, 214, 112, "#3f7d9f", "#f7efdd"],
  [452, 1662, 150, 160, "#dba035", "#a93a2a"],
];
const gift = (
  k: Ctx,
  [x, y, w, h, box, ribbon]: (typeof GIFTS)[number],
  s: number,
) => {
  if (s <= 0) return;
  k.save();
  k.translate(x + w / 2, y);
  k.scale(s, s);
  k.fillStyle = box;
  k.fillRect(-w / 2, -h, w, h);
  k.fillStyle = "#00000022";
  k.fillRect(w * 0.2, -h, w * 0.3, h);
  k.fillStyle = ribbon;
  k.fillRect(-14, -h, 28, h);
  k.fillRect(-w / 2, -h * 0.62, w, 24);
  for (const d of [-1, 1]) {
    k.beginPath();
    k.ellipse(d * 32, -h - 18, 34, 17, d * -0.45, 0, 7);
    k.fill();
  }
  k.restore();
};

/** A red cardinal, facing left. wing from -1 (down) to 1 (up); folded when null. */
const bird = (k: Ctx, x: number, y: number, s: number, wing: number | null) => {
  k.save();
  k.translate(x, y);
  k.scale(s, s);
  const red = "#c62f27";
  k.fillStyle = "#a8261f"; // tail
  k.beginPath();
  k.moveTo(30, -34);
  k.lineTo(112, 6);
  k.lineTo(96, 24);
  k.lineTo(24, -10);
  k.fill();
  k.fillStyle = red; // body and head
  k.beginPath();
  k.ellipse(0, -32, 46, 33, 0.38, 0, 7);
  k.fill();
  k.beginPath();
  k.ellipse(-32, -64, 25, 23, 0, 0, 7);
  k.fill();
  k.beginPath(); // crest
  k.moveTo(-46, -80);
  k.lineTo(-12, -112);
  k.lineTo(-10, -70);
  k.fill();
  k.fillStyle = "#2a1d22"; // mask
  k.beginPath();
  k.ellipse(-49, -60, 11, 12, 0, 0, 7);
  k.fill();
  k.fillStyle = "#eb9a2d"; // beak
  k.beginPath();
  k.moveTo(-54, -68);
  k.lineTo(-78, -57);
  k.lineTo(-53, -51);
  k.fill();
  k.fillStyle = "#8f1f1c";
  k.beginPath();
  if (wing === null) k.ellipse(12, -30, 35, 17, 0.5, 0, 7);
  else {
    k.moveTo(-16, -44);
    k.quadraticCurveTo(10, -50 - wing * 80, 66, -36 - wing * 104);
    k.quadraticCurveTo(54, -28 - wing * 24, 30, -20);
  }
  k.fill();
  k.fillStyle = "#fffdf6";
  k.beginPath();
  k.arc(-37, -70, 3.6, 0, 7);
  k.fill();
  k.restore();
};

/* ---------- light, laid over the dry paint ---------- */

const shine = (
  c: Ctx,
  x: number,
  y: number,
  r: number,
  a: number,
  color = "255,206,110",
) => {
  if (a <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${color},${a})`);
  g.addColorStop(0.35, `rgba(${color},${a * 0.36})`);
  g.addColorStop(1, `rgba(${color},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
};

const snow = (c: Ctx, f: number) => {
  const r = rng(303);
  c.fillStyle = "#fffefa";
  for (let i = 0; i < 95; i++) {
    const x0 = r() * W;
    const y0 = r() * H;
    const near = Math.pow(r(), 3);
    const s = 2.6 + near * 9;
    const v = 1.3 + near * 3.4 + r() * 0.6;
    const ph = r() * 6;
    c.globalAlpha = 0.65 + 0.3 * r();
    c.beginPath();
    c.ellipse(
      x0 + Math.sin(f / 36 + ph) * (12 + near * 26),
      ((y0 + (f + 60) * v) % (H + 60)) - 30,
      s,
      s * 1.06,
      ph,
      0,
      7,
    );
    c.fill();
  }
  c.globalAlpha = 1;
};

/* ---------- the card ---------- */

export const drawFrame = (c: Ctx, f: number) => {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
  // a slow step back, so the picture is never quite still
  const z = 1.075 - 0.075 * (1 - Math.pow(1 - clamp01(f / 600), 2));
  c.save();
  c.translate(W / 2, 1180);
  c.scale(z, z);
  c.translate(-W / 2, -1180);

  paint(c, 0, 0, W, H, (k) => {
    valley(k, f + 24, W, H, "night", 1.9, true);
    // more night at the top, where the words go
    wet(
      k,
      span(f + 12, 0, 34),
      [0, 0, W, 760],
      41,
      (q) => {
        const g = q.createLinearGradient(0, 0, 0, 820);
        g.addColorStop(0, "#6f80b4");
        g.addColorStop(0.7, "#93a3cc");
        g.addColorStop(1, "#ffffff00");
        q.fillStyle = g;
        q.fillRect(0, 0, W, 820);
      },
      "top",
    );
    // the tree: its place kept white first, or the night would show through
    const grow = span(f, bar(0) + 6, bar(3) + 14);
    const box: [number, number, number, number] = [TX - 270, TIP, 540, TALL];
    wet(
      k,
      clamp01(grow * 1.06),
      box,
      71,
      (q) => pine(q, TX, BASE, TALL, 71, "#ffffff", "ff", 10, 1.28),
      "bottom",
      "source-over",
    );
    wet(
      k,
      grow,
      box,
      71,
      (q) => pine(q, TX, BASE, TALL, 71, "#2c7a55", "ff", 10, 1.28),
      "bottom",
    );
    wet(
      k,
      span(f, bar(1), bar(3) + 14),
      box,
      72,
      (q) => {
        q.globalAlpha = 0.55;
        pine(q, TX + 14, BASE + 2, TALL * 0.95, 74, "#3d8c78", "ff", 13, 1.05);
      },
      "bottom",
    );
    wet(
      k,
      span(f, bar(2) + 10, bar(4)),
      box,
      73,
      dusting,
      "bottom",
      "source-over",
    );
    wet(
      k,
      span(f, bar(2), bar(3) + 10),
      [TX - 330, BASE - 40, 660, 110],
      74,
      (q) => {
        const g = q.createRadialGradient(TX, BASE + 16, 10, TX, BASE + 16, 330);
        g.addColorStop(0, "#5d74b0");
        g.addColorStop(1, "#8fa3d400");
        q.fillStyle = g;
        q.save();
        q.translate(0, (BASE + 16) * 0.86);
        q.scale(1, 0.14);
        q.fillRect(TX - 330, BASE - 330, 660, 700);
        q.restore();
      },
      "middle",
    );
    // a garland on every bar
    SWAGS.forEach((_, i) => {
      const p = span(f, bar(4 + i) - 2, bar(4 + i) + 24);
      if (p <= 0) return;
      k.fillStyle = "#efb63e";
      brush(k, swag(i), 15 + i * 2, ease(p), 7 + i);
      k.fillStyle = "#c97f1f";
      brush(
        k,
        swag(i).map(([x, y]) => [x, y + 6]),
        5,
        ease(p),
        17 + i,
      );
    });
    BALLS.forEach((b, i) => {
      const s = pop(span(f, ballAt(i) - 2, ballAt(i) + 12));
      if (s <= 0) return;
      const [x, y] = ballXY(b);
      const r = b[2] * s;
      k.fillStyle = COLORS[i % 4];
      k.beginPath();
      k.arc(x, y, r, 0, 7);
      k.fill();
      k.fillStyle = "#ffffffcc";
      k.beginPath();
      k.ellipse(x - r * 0.34, y - r * 0.38, r * 0.25, r * 0.17, -0.7, 0, 7);
      k.fill();
    });
    // the star, on the tune's second time round
    const s = pop(span(f, bar(8) - 2, bar(8) + 16));
    if (s > 0) {
      k.fillStyle = "#fff6dc";
      star(k, TX, TIP - 4, 74 * s, 30 * s, 5, -Math.PI / 2);
      k.fillStyle = "#f2b430";
      star(k, TX, TIP - 4, 60 * s, 25 * s, 5, -Math.PI / 2);
      k.fillStyle = "#ffe7a6";
      spatter(k, TX, TIP - 10, 190, 20, 12, span(f, bar(8), bar(8) + 14));
    }
    GIFTS.forEach((g, i) =>
      gift(k, g, pop(span(f, bar(11) + i * 12 - 2, bar(11) + i * 12 + 13))),
    );
    // the cardinal comes down to the blue parcel
    const fly = span(f, bar(12) + 6, bar(13) + 24);
    if (fly > 0) {
      const e = 1 - Math.pow(1 - fly, 2.2);
      const bx = 1180 + (762 - 1180) * e;
      const by = 1010 + (1498 - 1010) * e + Math.sin(fly * Math.PI) * 46;
      bird(k, bx, by, 1.12, fly < 1 ? Math.sin(f * 1.25) : null);
    }
  });

  snow(c, f); // behind the words: a flake on a letter changes it
  letters(c, f, 1 - span(f, bar(7) + 6, bar(7) + 26), 260, 460, [
    { at: -8, to: 16, text: "A little", y: 392, size: 122 },
    { at: 2, to: 28, text: "Christmas card", y: 524, size: 122 },
    { at: 12, to: 38, text: "for you", y: 656, size: 122 },
  ]);
  letters(c, f, 1, 220, 420, [
    { at: bar(8) + 4, to: bar(9) + 4, text: "Merry", y: 392, size: 190 },
    { at: bar(8) + 16, to: bar(9) + 22, text: "Christmas", y: 566, size: 190 },
  ]);

  // light over the dry paint
  c.save();
  c.globalCompositeOperation = "screen";
  const lit = span(f, bar(4), bar(8));
  SWAGS.forEach((_, i) =>
    swag(i).forEach(([x, y], j) => {
      const on = span(f, bar(4 + i) + 6 + j * 3, bar(4 + i) + 16 + j * 3);
      shine(c, x, y, 62, on * (0.5 + 0.3 * Math.sin(f / 7 + i * 2 + j * 1.7)));
    }),
  );
  shine(c, TX, BASE - 330, 560, lit * 0.2);
  const st = span(f, bar(8), bar(8) + 14);
  shine(c, TX, TIP - 4, 300, st * (0.62 + 0.1 * Math.sin(f / 9)));
  shine(c, TX, TIP - 4, 680, (1 - span(f, bar(8) + 4, bar(9) + 10)) * st * 0.6);
  c.restore();
  c.restore();

  const say = (
    at: number,
    text: string,
    y: number,
    size: number,
    weight: number,
  ) => {
    const p = span(f, at, at + 18);
    if (p <= 0) return;
    c.save();
    c.globalAlpha = p;
    c.textAlign = "center";
    c.font = `${weight} ${size}px ${SANS}`;
    c.shadowColor = "rgba(24,34,72,.75)";
    c.shadowBlur = 18;
    c.fillStyle = "#fffdf6";
    c.fillText(text, W / 2, y + 16 * (1 - ease(p)));
    c.restore();
  };
  say(bar(12), "Thank you for being part of my year.", 660, 48, 600);
  const p = span(f, bar(13), bar(13) + 18);
  if (p > 0) {
    c.save();
    c.globalAlpha = p;
    c.font = `600 46px ${SERIF}`;
    const w = c.measureText("Magic Scraper").width;
    const x = (W - w - 70) / 2;
    c.fillStyle = "#17150f";
    c.beginPath();
    c.roundRect(x, 1728, 54, 54, 12);
    c.fill();
    c.save();
    c.translate(x + 10, 1738);
    c.scale(34 / 24, 34 / 24);
    c.strokeStyle = "#faf8f4";
    c.lineWidth = 2.4;
    c.lineCap = "round";
    c.stroke(new Path2D("M4 20 L14 10 M18 3 v5 M15.5 5.5 h5"));
    c.restore();
    c.fillStyle = "#22304a";
    c.fillText("Magic Scraper", x + 70, 1771);
    c.restore();
  }
};
