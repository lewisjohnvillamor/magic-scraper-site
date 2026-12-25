import { brush, type Ctx, lift, rng, span, spatter, wet } from "./watercolor";

/* The winter valley: sky, mountains, forest, a cabin, snow. Painted in the
   order a painter would, light to dark, back to front. */

export type Mood = "dawn" | "dusk" | "night";
const PAL = {
  dawn: {
    sky: ["#7fb0d2", "#bcd6e6", "#f6d9bd"],
    far: "#8ea9c4",
    mid: "#5f86a3",
    wood: "#2f6b57",
    dark: "#1f4c43",
    shade: "#bcd3e4",
    sun: "#f3c25e",
  },
  dusk: {
    sky: ["#3f5688", "#8f86b8", "#f0a98a"],
    far: "#6f79a8",
    mid: "#4d5f8e",
    wood: "#2c5a5c",
    dark: "#1d3f4a",
    shade: "#a9b6da",
    sun: "#f2a65a",
  },
  night: {
    sky: ["#26386b", "#4d659c", "#d9a3a0"],
    far: "#5f70a3",
    mid: "#435a8c",
    wood: "#285a5c",
    dark: "#1b3d49",
    shade: "#a3b4dc",
    sun: "#f2a65a",
  },
} as const;

const ridge = (
  seed: number,
  y: number,
  amp: number,
  W: number,
  rough: number,
) => {
  const r = rng(seed);
  const pts: [number, number][] = [];
  const f = [r() * 6, r() * 6, r() * 6];
  for (let x = -60; x <= W + 60; x += 24) {
    const k = x / W;
    const v =
      Math.abs(Math.sin(k * 5.1 + f[0])) * 0.62 +
      Math.abs(Math.sin(k * 11.7 + f[1])) * 0.27 +
      (r() - 0.5) * rough;
    pts.push([x, y - v * amp]);
  }
  return pts;
};
const land = (
  c: Ctx,
  pts: [number, number][],
  fill: string,
  top: number,
  fade: number,
) => {
  const g = c.createLinearGradient(0, top, 0, top + fade);
  g.addColorStop(0, fill);
  g.addColorStop(0.45, fill + "b0");
  g.addColorStop(1, fill + "00");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(pts[0][0], top + fade);
  for (const [x, y] of pts) c.lineTo(x, y);
  c.lineTo(pts[pts.length - 1][0], top + fade);
  c.fill();
};

export const pine = (
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
  color: string,
  foot = "00",
  rows = 0,
  wide = 1,
) => {
  const r = rng(seed);
  const g = c.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, color);
  if (foot !== "ff") g.addColorStop(0.7, color + "e0");
  g.addColorStop(1, color + foot);
  c.fillStyle = g;
  const tiers = rows || Math.max(5, Math.round(h / 34));
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const cy = y - h + t * h * 0.96;
    const wd =
      wide * h * (0.035 + 0.25 * Math.pow(t, 0.92)) * (0.84 + r() * 0.3);
    const dh = (h / tiers) * 1.75;
    const lean = (r() - 0.5) * wd * 0.12;
    c.beginPath();
    c.moveTo(x + lean, cy - dh * 0.35);
    // one side, then the other: drooping, ragged boughs
    c.quadraticCurveTo(
      x + wd * 0.45,
      cy + dh * 0.32,
      x + wd,
      cy + dh * (0.62 + r() * 0.2),
    );
    c.lineTo(x + wd * 0.62, cy + dh * (0.58 + r() * 0.12));
    c.lineTo(x + wd * 0.42, cy + dh * (0.8 + r() * 0.12));
    c.lineTo(x + wd * 0.12, cy + dh * 0.62);
    c.lineTo(x - wd * 0.2, cy + dh * (0.82 + r() * 0.1));
    c.lineTo(x - wd * 0.5, cy + dh * (0.58 + r() * 0.12));
    c.lineTo(x - wd * (0.96 + r() * 0.1), cy + dh * (0.64 + r() * 0.2));
    c.quadraticCurveTo(x - wd * 0.42, cy + dh * 0.3, x + lean, cy - dh * 0.35);
    c.fill();
  }
};

const cabin = (c: Ctx, x: number, y: number, s: number, light: number) => {
  c.fillStyle = "#a8693f";
  c.fillRect(x, y - 62 * s, 118 * s, 62 * s);
  c.fillStyle = "#8a4a2c";
  c.fillRect(x + 118 * s, y - 62 * s, 44 * s, 62 * s);
  // the roof is snow: bare paper, with a shadow under the eaves
  c.fillStyle = "#6f8fb4";
  c.fillRect(x - 6 * s, y - 68 * s, 174 * s, 9 * s);
  c.strokeStyle = "#9db6d0";
  c.lineWidth = 5 * s;
  c.beginPath();
  c.moveTo(x - 12 * s, y - 66 * s);
  c.lineTo(x + 28 * s, y - 116 * s);
  c.lineTo(x + 134 * s, y - 116 * s);
  c.lineTo(x + 174 * s, y - 66 * s);
  c.stroke();
  c.fillStyle = "#7a4a34";
  c.fillRect(x + 104 * s, y - 142 * s, 18 * s, 28 * s);
  c.fillStyle = light ? "#f2b13c" : "#d9a55a";
  for (const k of [18, 70]) c.fillRect(x + k * s, y - 46 * s, 28 * s, 26 * s);
};

export const valley = (
  c: Ctx,
  f: number,
  W: number,
  H: number,
  mood: Mood,
  speed = 1,
  quiet = false,
) => {
  const P = PAL[mood];
  const at = (a: number, b: number) => span(f * speed, a, b);
  const box: [number, number, number, number] = [0, 0, W, H];
  // sky, wet in wet, with clouds left as paper
  wet(
    c,
    at(0, 58),
    [0, 0, W, H * 0.62],
    3,
    (k) => {
      const g = k.createLinearGradient(0, 0, 0, H * 0.62);
      g.addColorStop(0, P.sky[0]);
      g.addColorStop(0.45, P.sky[1]);
      g.addColorStop(0.82, P.sky[2]);
      g.addColorStop(1, P.sky[2] + "00");
      k.fillStyle = g;
      k.fillRect(0, 0, W, H * 0.62);
      k.globalCompositeOperation = "destination-out";
      k.filter = "blur(26px)";
      const r = rng(21);
      for (let i = 0; i < 9; i++) {
        const cx = ((i * 0.37 + r() * 0.12) % 1) * W;
        const cy = H * (0.1 + 0.3 * r());
        const s = 0.7 + r() * 0.9;
        for (let j = 0; j < 9; j++) {
          k.globalAlpha = 0.42;
          k.beginPath();
          k.ellipse(
            cx + (j - 4) * 46 * s,
            cy - Math.sin((j / 8) * Math.PI) * 34 * s * (0.6 + r()),
            (52 + r() * 40) * s,
            (22 + r() * 22) * s,
            0,
            0,
            7,
          );
          k.fill();
        }
      }
      k.filter = "none";
    },
    "top",
  );
  const disc = (k: Ctx) => {
    k.beginPath();
    k.arc(W * 0.345, H * 0.452, 56, 0, 7);
    k.fill();
  };
  if (mood === "dawn") lift(c, at(18, 40), disc);
  if (mood === "dawn")
    wet(
      c,
      at(26, 64),
      [W * 0.3, H * 0.36, 180, 180],
      8,
      (k) => {
        k.fillStyle = P.sun;
        disc(k);
      },
      "middle",
    );
  wet(
    c,
    at(26, 74),
    [0, H * 0.3, W, H * 0.34],
    5,
    (k) => land(k, ridge(4, H * 0.56, 250, W, 0.12), P.far, H * 0.34, 300),
    "left",
  );
  wet(
    c,
    at(40, 86),
    [0, H * 0.42, W, H * 0.26],
    6,
    (k) => land(k, ridge(9, H * 0.64, 130, W, 0.1), P.mid, H * 0.52, 200),
    "left",
  );
  // the forest behind, small and soft
  wet(
    c,
    at(52, 100),
    [0, H * 0.5, W, H * 0.25],
    7,
    (k) => {
      const r = rng(33);
      for (let i = 0; i < 58; i++) {
        const x = (i / 57) * (W + 80) - 40 + (r() - 0.5) * 30;
        const u = Math.abs(x / W - 0.52);
        pine(
          k,
          x,
          H * (0.715 + 0.02 * Math.sin(i)),
          70 + r() * 62 + u * 110,
          40 + i,
          P.wood + "",
          "10",
        );
      }
    },
    "bottom",
  );
  // snow: paper, with blue lying in the hollows
  wet(
    c,
    at(62, 112),
    [0, H * 0.7, W, H * 0.3],
    11,
    (k) => {
      const hollow = (
        seed: number,
        y: number,
        amp: number,
        depth: number,
        al: number,
      ) => {
        const r = rng(seed);
        const a = r() * 6;
        const g = k.createLinearGradient(0, y - amp, 0, y + depth);
        g.addColorStop(0, P.shade);
        g.addColorStop(1, P.shade + "00");
        k.globalAlpha = al;
        k.fillStyle = g;
        k.beginPath();
        k.moveTo(-60, y + depth);
        for (let x = -60; x <= W + 60; x += 30)
          k.lineTo(
            x,
            y +
              amp * Math.sin(a + x / 330) * 0.7 +
              amp * 0.3 * Math.sin(x / 120 + a * 2),
          );
        k.lineTo(W + 60, y + depth);
        k.fill();
      };
      hollow(2, H * 0.785, 20, 74, 0.75);
      hollow(5, H * 0.865, 26, 92, 0.9);
      hollow(8, H * 0.95, 20, 90, 0.9);
    },
    "left",
  );
  if (!quiet) {
    const cx = W * 0.615;
    const cy = H * 0.79;
    lift(c, at(70, 86), (k) => {
      k.fillRect(cx - 8, cy - 86, 218, 88);
      k.beginPath();
      k.moveTo(cx - 22, cy - 78);
      k.lineTo(cx + 34, cy - 152);
      k.lineTo(cx + 170, cy - 152);
      k.lineTo(cx + 226, cy - 78);
      k.fill();
      k.fillRect(cx + 126, cy - 182, 28, 40);
    });
    wet(
      c,
      at(76, 112),
      [W * 0.6, H * 0.6, 330, 220],
      12,
      (k) => {
        cabin(k, W * 0.615, H * 0.79, 1.25, mood === "dusk" ? 1 : 0);
        k.fillStyle = "#c3c6cf";
        brush(
          k,
          [
            [W * 0.615 + 142, H * 0.79 - 182],
            [W * 0.615 + 160, H * 0.79 - 230],
            [W * 0.615 + 138, H * 0.79 - 276],
            [W * 0.615 + 172, H * 0.79 - 330],
          ],
          20,
          at(104, 130),
          9,
        );
      },
      "bottom",
    );
  }
  // big pines that frame the picture
  const big: [number, number, number, number][] = [
    [W * 0.035, H * 0.99, 640, 71],
    [W * 0.115, H * 0.93, 430, 72],
    [W * 0.178, H * 0.965, 270, 73],
    [W * 0.972, H * 1.0, 700, 74],
    [W * 0.893, H * 0.935, 420, 75],
    [W * 0.828, H * 0.97, 240, 76],
  ];
  big.forEach(([x, y, h, s], i) =>
    wet(
      c,
      at(70 + i * 5, 112 + i * 5),
      [x - h * 0.3, y - h, h * 0.6, h],
      s,
      (k) => {
        pine(k, x, y, h, s, i % 3 === 0 ? P.dark : P.wood, "ff");
        // its foot melts into the snow
        const g = k.createLinearGradient(0, y - h * 0.34, 0, y + 30);
        g.addColorStop(0, "#0000");
        g.addColorStop(1, "#000f");
        k.globalCompositeOperation = "destination-out";
        k.fillStyle = g;
        k.fillRect(x - h, y - h * 0.34, h * 2, h * 0.5);
      },
      "bottom",
    ),
  );
  if (mood !== "night")
    wet(
      c,
      at(90, 120),
      box,
      14,
      (k) => {
        k.fillStyle = P.mid;
        spatter(k, W * 0.13, H * 0.26, 210, 16, 5);
        k.fillStyle = "#c8643a";
        spatter(k, W * 0.88, H * 0.22, 190, 10, 6);
      },
      "middle",
    );
};
