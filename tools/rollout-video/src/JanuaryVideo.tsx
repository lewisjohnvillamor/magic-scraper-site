import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import {
  AbsoluteFill,
  Img,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { pine, valley } from "./JanuaryScenery";
import { CLAMP, Logo, OUT, SANS, SERIF } from "./theme";
import {
  brush,
  type Ctx,
  ease,
  lift,
  Paint,
  ringPoints,
  rng,
  span,
  spatter,
  wet,
} from "./watercolor";

/* "Coming in January": what 2.1.14 brings, in a painted world. The screens are
   photographs of the real extension (public/january), reading the practice
   pages on magicscraper.app; every business in them is invented. */

const W = 1920;
const H = 1080;
const INK = "#22304a"; // indigo, as a painter mixes a black
const RUST = "#b8502a";
const PINE = "#2f6b57";

// Scenes begin on a bar of the music (70 frames): 0, 140, 420, 630, 910, 1050.
const S = [155, 295, 225, 295, 155, 210];
const X = 15;
export const JANUARY_FRAMES = S.reduce((a, b) => a + b, 0) - X * (S.length - 1); // 1260, 42 s

/* ---------- pieces ---------- */

const words = (
  c: Ctx,
  f: number,
  at: number,
  lines: [string, string][],
  x: number,
  y: number,
  size: number,
  align: CanvasTextAlign = "left",
) =>
  lines.forEach(([text, color], i) => {
    c.save();
    c.font = `700 ${size}px ${SERIF}`;
    c.wordSpacing = `${size * 0.09}px`;
    const w = c.measureText(text).width;
    c.restore();
    const yy = y + i * size * 1.1;
    const x0 = align === "center" ? x - w / 2 : x;
    wet(
      c,
      span(f, at + i * 9, at + 30 + i * 9),
      [x0 - 20, yy - size, w + 40, size * 1.35],
      60 + i,
      (k) => {
        k.font = `700 ${size}px ${SERIF}`;
        k.wordSpacing = `${size * 0.09}px`;
        k.textAlign = align;
        k.fillStyle = color;
        k.fillText(text, x, yy);
      },
    );
  });

/** A painted title: the same paint, in a steadier hand than the landscape. */
const Title: React.FC<{
  at: number;
  lines: [string, string][];
  x: number;
  y: number;
  size: number;
  align?: CanvasTextAlign;
}> = ({ at, lines, x, y, size, align = "left" }) => {
  const h = Math.round(size * (1.5 + lines.length * 1.1));
  return (
    <div style={{ position: "absolute", left: 0, top: y - size * 1.3 }}>
      <Paint
        width={W}
        height={h}
        glass
        seed={21}
        rough={0.26}
        draw={(c, f) => words(c, f, at, lines, x, size * 1.3, size, align)}
      />
    </div>
  );
};

// The pool of colour a screen sits on.
const pool = (
  c: Ctx,
  p: number,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: string[],
  seed: number,
) => {
  const r = rng(seed);
  wet(
    c,
    p,
    [x - 60, y - 60, w + 120, h + 120],
    seed,
    (k) => {
      for (let i = 0; i < 16; i++) {
        k.globalAlpha = 0.34;
        k.fillStyle = colors[i % colors.length];
        k.beginPath();
        k.ellipse(
          x + (0.12 + r() * 0.76) * w,
          y + (0.12 + r() * 0.76) * h,
          w * (0.22 + r() * 0.2),
          h * (0.2 + r() * 0.18),
          r() * 3,
          0,
          7,
        );
        k.fill();
      }
    },
    "middle",
  );
};

const ground = (c: Ctx, f: number, seed: number) => {
  wet(c, span(f, 0, 34), [0, H * 0.84, W, H * 0.16], seed, (k) => {
    const g = k.createLinearGradient(0, H * 0.9, 0, H);
    g.addColorStop(0, "#a9c4da");
    g.addColorStop(1, "#a9c4da00");
    k.fillStyle = g;
    k.beginPath();
    k.moveTo(-40, H + 20);
    for (let x = -40; x <= W + 40; x += 30)
      k.lineTo(
        x,
        H * 0.935 + 20 * Math.sin(x / 260 + seed) + 7 * Math.sin(x / 80),
      );
    k.lineTo(W + 40, H + 20);
    k.fill();
  });
};
const grove = (c: Ctx, f: number, list: [number, number][], seed: number) =>
  list.forEach(([x, h], i) =>
    wet(
      c,
      span(f, 8 + i * 5, 36 + i * 5),
      [x - h * 0.3, H * 0.975 - h, h * 0.6, h],
      seed + i,
      (k) => pine(k, x, H * 0.975, h, seed + i, i % 2 ? PINE : "#234f49", "30"),
      "bottom",
    ),
  );

const Copy: React.FC<{
  at: number;
  top: number;
  size?: number;
  color?: string;
  left?: number;
  width?: number;
  name: string;
  children: React.ReactNode;
}> = ({
  at,
  top,
  size = 46,
  color = "#3b4760",
  left = 112,
  width = 800,
  name,
  children,
}) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name={name}
      style={{
        position: "absolute",
        left,
        top,
        width,
        fontFamily: SANS,
        fontWeight: 500,
        fontSize: size,
        lineHeight: 1.36,
        color,
        opacity: interpolate(frame, [at, at + 16], [0, 1], CLAMP),
        translate: interpolate(frame, [at, at + 22], ["0px 18px", "0px 0px"], {
          ...CLAMP,
          easing: OUT,
        }),
      }}
    >
      {children}
    </Interactive.Div>
  );
};

const Tape: React.FC<{
  left: number | string;
  top: number;
  turn: number;
  color: string;
}> = ({ left, top, turn, color }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width: 170,
      height: 46,
      rotate: `${turn}deg`,
      background: color,
      opacity: 0.78,
      clipPath:
        "polygon(0 8%,2% 30%,0 52%,2% 76%,0 100%,100% 94%,98% 70%,100% 46%,98% 22%,100% 0)",
    }}
  />
);

/** A real screen, taped to the paper like a print. */
const Print: React.FC<{
  srcs: string[];
  index: number;
  left: number;
  top: number;
  width: number;
  native?: [number, number];
  at: number;
  turn?: number;
  tape?: string;
  round?: boolean;
  children?: (k: number) => React.ReactNode;
}> = ({
  srcs,
  index,
  left,
  top,
  width,
  native = [460, 500],
  at,
  turn = 0,
  tape = "#e9c98b",
  round,
  children,
}) => {
  const frame = useCurrentFrame();
  const k = width / native[0];
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        height: native[1] * k,
        boxSizing: "content-box",
        border: "14px solid #fffdf8",
        background: "#fffdf8",
        boxShadow:
          "0 2px 3px rgba(34,48,74,.25), 0 26px 50px -18px rgba(34,48,74,.42)",
        rotate: `${turn}deg`,
        opacity: interpolate(frame, [at, at + 12], [0, 1], CLAMP),
        translate: interpolate(frame, [at, at + 24], ["40px 36px", "0px 0px"], {
          ...CLAMP,
          easing: OUT,
        }),
      }}
    >
      <div
        style={{
          position: "relative",
          width,
          height: native[1] * k,
          borderRadius: round ? 14 * k : 0,
          overflow: "hidden",
        }}
      >
        {srcs.map((s, i) => (
          <Img
            key={s}
            src={staticFile(`january/${s}.png`)}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width,
              display: "block",
              scale: round ? "1.012" : undefined,
              opacity: i === index ? 1 : 0,
            }}
          />
        ))}
      </div>
      <Tape left={-62} top={-34} turn={-32} color={tape} />
      <Tape left={width - 80} top={-36} turn={30} color={tape} />
      {children ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width,
            height: native[1] * k,
          }}
        >
          {children(k)}
        </div>
      ) : null}
    </div>
  );
};

/** Circled with a loaded brush, over the screen. box is in the screen's own pixels. */
const Circled: React.FC<{
  k: number;
  box: number[];
  at: number;
  off?: number;
  seed?: number;
  pad?: number[];
}> = ({ k, box, at, off = 1e9, seed = 3, pad = [22, 17] }) => {
  const frame = useCurrentFrame();
  const [x, y, w, h] = box.map((v) => v * k);
  const room = 90;
  const cw = Math.round(w + room * 2);
  const ch = Math.round(h + room * 2);
  if (frame < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - room,
        top: y - room,
        opacity: interpolate(frame, [off, off + 8], [1, 0], CLAMP),
      }}
    >
      <Paint
        width={cw}
        height={ch}
        glass
        seed={seed}
        rough={0.55}
        draw={(c, f) => {
          c.fillStyle = "#c4512a";
          c.globalAlpha = 0.93;
          brush(
            c,
            ringPoints(cw / 2, ch / 2, w / 2 + pad[0], h / 2 + pad[1]),
            11,
            ease(span(f, at, at + 20)),
            seed,
          );
        }}
      />
    </div>
  );
};

/** The pointer: comes in, and presses at each stop. Points are in screen pixels. */
const Pointer: React.FC<{
  k: number;
  stops: { f: number; x: number; y: number }[];
  from: [number, number];
  out: number;
}> = ({ k, stops, from, out }) => {
  const frame = useCurrentFrame();
  const fs = [
    stops[0].f - 30,
    ...stops.flatMap((s, i) => (i ? [s.f - 22, s.f - 2] : [s.f - 2])),
  ];
  const xs = [
    from[0],
    ...stops.flatMap((s, i) => (i ? [stops[i - 1].x, s.x] : [s.x])),
  ];
  const ys = [
    from[1],
    ...stops.flatMap((s, i) => (i ? [stops[i - 1].y, s.y] : [s.y])),
  ];
  const o = { ...CLAMP, easing: OUT };
  const press = Math.max(
    ...stops.map((s) =>
      interpolate(frame, [s.f - 3, s.f, s.f + 7], [0, 1, 0], CLAMP),
    ),
  );
  return (
    <svg
      width={64}
      height={64}
      viewBox="0 0 24 24"
      style={{
        position: "absolute",
        left: interpolate(frame, fs, xs, o) * k,
        top: interpolate(frame, fs, ys, o) * k,
        scale: `${1 - press * 0.2}`,
        transformOrigin: "15% 10%",
        opacity: interpolate(
          frame,
          [fs[0], fs[0] + 8, out, out + 8],
          [0, 1, 1, 0],
          CLAMP,
        ),
        filter: "drop-shadow(0 4px 5px rgba(34,48,74,.4))",
      }}
    >
      <path
        d="M4 2.5 L4 19 L8.4 15 L11.2 21.4 L14 20.2 L11.2 14 L17 13.7 Z"
        fill={INK}
        stroke="#fff"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
};

const Snow: React.FC<{ n?: number; from?: number }> = ({
  n = 70,
  from = 60,
}) => {
  const frame = useCurrentFrame();
  const r = rng(77);
  return (
    <AbsoluteFill
      style={{ opacity: interpolate(frame, [from, from + 40], [0, 1], CLAMP) }}
    >
      {Array.from({ length: n }, (_, i) => {
        const x0 = r() * W,
          y0 = r() * H,
          s = 5 + r() * 9,
          v = 1.1 + r() * 1.5,
          ph = r() * 6;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width: s,
              height: s * 1.05,
              borderRadius: "50% 46% 52% 48%",
              background: "#fffefa",
              opacity: 0.92,
              boxShadow: "0 1px 1px rgba(60,80,120,.35)",
              left: x0 + Math.sin(frame / 34 + ph) * 22,
              top: ((y0 + frame * v) % (H + 40)) - 20,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- scenes ---------- */

const Opening: React.FC = () => (
  <AbsoluteFill name="Opening">
    <Paint
      width={W}
      height={H}
      draw={(c, f) => {
        valley(c, f + 10, W, H, "dawn", 1.3);
        const g = span(f, 42, 62);
        lift(c, g * 0.62, (k) => {
          k.filter = "blur(60px)";
          k.beginPath();
          k.ellipse(W / 2, H * 0.235, 640, 170, 0, 0, 7);
          k.fill();
        });
      }}
    />
    <Title
      at={52}
      lines={[["Coming in January", INK]]}
      x={W / 2}
      y={290}
      size={176}
      align="center"
    />
    <Snow />
    <OpeningName />
  </AbsoluteFill>
);
const OpeningName: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Name"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 344,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 22,
        fontFamily: SERIF,
        fontWeight: 600,
        fontSize: 58,
        color: INK,
        opacity: interpolate(frame, [82, 98], [0, 1], CLAMP),
      }}
    >
      <Logo size={66} /> Magic Scraper
    </Interactive.Div>
  );
};

const RUNS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `d-run${i}`);
const SCROLL = Array.from(
  { length: 45 },
  (_, i) => `d-s${String(i).padStart(2, "0")}`,
);
const DETAIL = ["d-before", ...RUNS, ...SCROLL];
const Details: React.FC = () => {
  const frame = useCurrentFrame();
  const click = 92;
  const each = 9;
  const done = click + 6 + 8 * each;
  const index =
    frame < click + 2
      ? 0
      : frame < done
        ? 1 + Math.min(7, Math.floor((frame - click - 2) / each))
        : 9 +
          Math.round(
            interpolate(frame, [done + 16, done + 70], [0, 44], CLAMP),
          );
  return (
    <AbsoluteFill name="Get the details">
      <Paint
        width={W}
        height={H}
        seed={1}
        draw={(c, f) => {
          pool(
            c,
            span(f, 4, 46),
            960,
            40,
            900,
            960,
            ["#9cc4dc", "#c3dcea", "#8fb6d6"],
            12,
          );
          ground(c, f, 2);
          grove(
            c,
            f,
            [
              [70, 250],
              [840, 190],
            ],
            90,
          );
          // eight little pages, one painted as each is read
          for (let i = 0; i < 8; i++) {
            const p = span(f, click + 2 + i * each, click + 24 + i * each);
            const x = 200 + (i % 4) * 158;
            const y = 640 + Math.floor(i / 4) * 176;
            wet(
              c,
              p,
              [x - 20, y - 20, 150, 170],
              200 + i,
              (k) => {
                k.save();
                k.translate(x + 52, y + 68);
                k.rotate((((i * 37) % 9) - 4) * 0.018);
                k.fillStyle = ["#f0c98d", "#a9cfdf", "#e9b19b", "#a8cbb0"][
                  i % 4
                ];
                k.fillRect(-52, -68, 108, 138);
                k.fillStyle = ["#b87b2c", "#3f7896", "#b8502a", "#2f6b57"][
                  i % 4
                ];
                k.fillRect(-36, -50, 62, 13);
                for (let j = 0; j < 4; j++)
                  k.fillRect(-36, -20 + j * 21, 74 - ((j * 23) % 34), 7);
                k.restore();
              },
              "top",
            );
          }
        }}
      />
      <Title
        at={8}
        lines={[
          ["Get the details", INK],
          ["in one press", RUST],
        ]}
        x={108}
        y={232}
        size={122}
      />
      <Copy name="Line" at={34} top={410}>
        Opens each row&rsquo;s own page and adds what is there: address, phone,
        email.
      </Copy>
      <Print
        srcs={DETAIL}
        index={index}
        left={1000}
        top={66}
        width={808}
        at={18}
        turn={0.7}
      >
        {(k) => (
          <>
            <Circled k={k} box={[196, 202, 95, 26]} at={52} off={click + 3} />
            <Pointer
              k={k}
              from={[380, 420]}
              stops={[{ f: click, x: 246, y: 217 }]}
              out={click + 14}
            />
          </>
        )}
      </Print>
    </AbsoluteFill>
  );
};

const Claude: React.FC = () => {
  const frame = useCurrentFrame();
  const a = 74;
  const b = 134;
  return (
    <AbsoluteFill name="Connect Claude">
      <Paint
        width={W}
        height={H}
        seed={4}
        draw={(c, f) => {
          pool(
            c,
            span(f, 2, 42),
            1010,
            50,
            850,
            960,
            ["#f0c3a0", "#f6dcc0", "#e8a98c"],
            31,
          );
          ground(c, f, 5);
          grove(
            c,
            f,
            [
              [78, 210],
              [900, 230],
            ],
            110,
          );
          // two places, and the line that joins them
          const blot = (x: number, color: string, seed: number, p: number) =>
            wet(
              c,
              p,
              [x - 120, 610, 240, 240],
              seed,
              (k) => {
                k.fillStyle = color;
                k.beginPath();
                const r = rng(seed);
                for (let i = 0; i <= 24; i++) {
                  const t = (i / 24) * Math.PI * 2;
                  const d = 96 * (0.93 + r() * 0.12);
                  k.lineTo(x + Math.cos(t) * d, 730 + Math.sin(t) * d);
                }
                k.fill();
              },
              "middle",
            );
          blot(250, "#7fb39b", 301, span(f, 40, 66));
          blot(752, "#e39a74", 302, span(f, 48, 74));
          c.fillStyle = "#3f6f94";
          brush(
            c,
            [
              [338, 734],
              [420, 690],
              [502, 762],
              [584, 694],
              [664, 728],
            ],
            17,
            ease(span(f, b + 2, b + 26)),
            5,
          );
          spatter(c, 502, 720, 120, 16, 9, span(f, b + 18, b + 34));
        }}
      />
      <Title
        at={6}
        lines={[
          ["Connect Claude", INK],
          ["with one button", RUST],
        ]}
        x={108}
        y={232}
        size={118}
      />
      <Copy name="Line" at={30} top={402}>
        Claude opens with everything filled in. You allow it once.
      </Copy>
      <Copy
        name="Left label"
        at={62}
        top={850}
        left={100}
        width={300}
        size={38}
        color={INK}
      >
        <div style={{ textAlign: "center" }}>Your browser</div>
      </Copy>
      <Copy
        name="Right label"
        at={70}
        top={850}
        left={602}
        width={300}
        size={38}
        color={INK}
      >
        <div style={{ textAlign: "center" }}>Claude</div>
      </Copy>
      <Print
        srcs={["ai0", "ai1"]}
        index={frame < a + 2 ? 0 : 1}
        native={[
          392,
          interpolate(frame, [a + 2, a + 12], [304, 447], {
            ...CLAMP,
            easing: OUT,
          }),
        ]}
        round
        left={1050}
        top={96}
        width={760}
        at={14}
        turn={-0.6}
        tape="#a9cbb6"
      >
        {(k) => (
          <>
            <Circled
              k={k}
              box={[17, 227, 343, 37]}
              at={a + 18}
              off={b + 6}
              seed={6}
            />
            <Pointer
              k={k}
              from={[300, 290]}
              stops={[
                { f: a, x: 104, y: 154 },
                { f: b, x: 200, y: 247 },
              ]}
              out={b + 14}
            />
          </>
        )}
      </Print>
    </AbsoluteFill>
  );
};

const ASK = "Read this page every day at 5:30 and keep the list for me.";
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const Daily: React.FC = () => {
  const frame = useCurrentFrame();
  const typed = ASK.slice(
    0,
    Math.round(interpolate(frame, [36, 88], [0, ASK.length], CLAMP)),
  );
  const click = 162;
  return (
    <AbsoluteFill name="Every day">
      <Paint
        width={W}
        height={H}
        seed={7}
        draw={(c, f) => {
          pool(
            c,
            span(f, 2, 44),
            960,
            50,
            900,
            700,
            ["#f7dca2", "#f3c9a4", "#fbe9c4"],
            44,
          );
          ground(c, f, 9);
          grove(
            c,
            f,
            [
              [66, 200],
              [880, 170],
            ],
            130,
          );
          // five mornings, rising one after another
          for (let i = 0; i < 5; i++) {
            const p = span(f, click + 14 + i * 12, click + 40 + i * 12);
            const x = 1062 + i * 178;
            const y = 912 - ease(p) * 26;
            wet(
              c,
              p,
              [x - 80, y - 90, 160, 160],
              400 + i,
              (k) => {
                k.fillStyle = "#f0b23f";
                k.beginPath();
                k.arc(x, y, 46, 0, 7);
                k.fill();
                k.fillStyle = "#e07f45";
                for (let j = 0; j < 11; j++) {
                  const t = (j / 11) * Math.PI * 2 + 0.2;
                  brush(
                    k,
                    [
                      [x + Math.cos(t) * 60, y + Math.sin(t) * 60],
                      [x + Math.cos(t) * 80, y + Math.sin(t) * 80],
                    ],
                    8,
                    1,
                    j,
                  );
                }
              },
              "middle",
            );
          }
        }}
      />
      <Title
        at={6}
        lines={[
          ["Read it every day,", INK],
          ["by itself", RUST],
        ]}
        x={108}
        y={232}
        size={118}
      />
      <Interactive.Div
        name="Chat"
        style={{
          position: "absolute",
          left: 112,
          top: 474,
          width: 750,
          background: INK,
          color: "#fdfaf3",
          borderRadius: "34px 34px 34px 8px",
          padding: "34px 42px",
          fontFamily: SANS,
          fontWeight: 500,
          fontSize: 46,
          lineHeight: 1.34,
          minHeight: 124,
          boxSizing: "content-box",
          boxShadow: "0 24px 44px -20px rgba(34,48,74,.55)",
          opacity: interpolate(frame, [28, 38], [0, 1], CLAMP),
          scale: interpolate(frame, [28, 44], [0.94, 1], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        {typed}
        <span style={{ opacity: frame < 94 && frame % 16 < 9 ? 1 : 0 }}>|</span>
      </Interactive.Div>
      <Copy name="Who" at={34} top={414} size={34} color="#5f6a80">
        You, to ChatGPT or Claude
      </Copy>
      <Copy name="Line" at={104} top={730} width={800}>
        Click Allow once. It runs in your browser while it is open.
      </Copy>
      <Print
        srcs={["schedule"]}
        index={0}
        native={[460, 383]}
        left={1010}
        top={64}
        width={790}
        at={98}
        turn={0.8}
        tape="#e7a78c"
      >
        {(k) => (
          <>
            <Circled
              k={k}
              box={[235, 280, 201, 37]}
              at={128}
              off={1e6}
              seed={8}
            />
            <Pointer
              k={k}
              from={[300, 380]}
              stops={[{ f: click, x: 338, y: 300 }]}
              out={click + 14}
            />
          </>
        )}
      </Print>
      {DAYS.map((d, i) => (
        <Copy
          key={d}
          name={d}
          at={click + 26 + i * 12}
          left={1062 + i * 178 - 80}
          width={160}
          top={978}
          size={36}
          color={INK}
        >
          <div style={{ textAlign: "center", fontWeight: 600 }}>{d}</div>
        </Copy>
      ))}
    </AbsoluteFill>
  );
};

const PickIt: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill name="Pick it myself">
      <Paint
        width={W}
        height={H}
        seed={10}
        draw={(c, f) => {
          pool(
            c,
            span(f, 2, 40),
            980,
            170,
            880,
            700,
            ["#b9d8c4", "#d5e8d9", "#9cc7b0"],
            58,
          );
          ground(c, f, 12);
          grove(
            c,
            f,
            [
              [60, 230],
              [1860, 260],
            ],
            150,
          );
          for (let i = 0; i < 5; i++) {
            c.fillStyle = [
              "#a9cfdf",
              "#a9cfdf",
              "#f0b98d",
              "#a9cfdf",
              "#a9cfdf",
            ][i];
            brush(
              c,
              [
                [190, 640 + i * 66],
                [440, 634 + i * 66],
                [790, 642 + i * 66],
              ],
              36,
              ease(span(f, 24 + i * 5, 48 + i * 5)),
              20 + i,
            );
          }
          c.fillStyle = "#c4512a";
          brush(
            c,
            ringPoints(490, 772, 360, 46),
            13,
            ease(span(f, 84, 106)),
            31,
          );
        }}
      />
      <Title
        at={4}
        lines={[
          ["No list found?", INK],
          ["Pick it yourself", RUST],
        ]}
        x={108}
        y={232}
        size={118}
      />
      <Copy name="Line" at={26} top={402}>
        It waits for slow pages. Still nothing? Click one row, and it finds the
        rest.
      </Copy>
      <Print
        srcs={["p-look", "p-none"]}
        index={frame < 50 ? 0 : 1}
        native={[460, 330]}
        left={1040}
        top={196}
        width={770}
        at={14}
        turn={-0.7}
        tape="#e9c98b"
      >
        {(k) => <Circled k={k} box={PICK} pad={[17, 11]} at={66} seed={11} />}
      </Print>
    </AbsoluteFill>
  );
};
const PICK = [18, 66, 94, 26];

const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill name="Ending">
      <Paint
        width={W}
        height={H}
        seed={2}
        draw={(c, f) => {
          valley(c, f + 34, W, H, "dusk", 1.6);
          lift(c, span(f, 14, 34) * 0.7, (k) => {
            k.filter = "blur(70px)";
            k.beginPath();
            k.ellipse(W / 2, H * 0.3, 780, 260, 0, 0, 7);
            k.fill();
          });
        }}
      />
      <Title
        at={22}
        lines={[["What should I build next?", INK]]}
        x={W / 2}
        y={250}
        size={132}
        align="center"
      />
      <Snow from={0} />
      <Interactive.Div
        name="Address"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 318,
          display: "flex",
          justifyContent: "center",
          opacity: interpolate(frame, [58, 72], [0, 1], CLAMP),
          scale: interpolate(frame, [58, 78], [0.92, 1], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        <div
          style={{
            background: INK,
            color: "#fdfaf3",
            borderRadius: 999,
            padding: "24px 60px",
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 66,
          }}
        >
          magicscraper.app/requests
        </div>
      </Interactive.Div>
      <Copy
        name="Vote"
        at={76}
        top={456}
        left={260}
        width={1400}
        size={46}
        color={INK}
      >
        <div style={{ textAlign: "center", fontWeight: 600 }}>
          See the ideas, vote, or add your own.
        </div>
      </Copy>
      <Interactive.Div
        name="Foot"
        style={{
          position: "absolute",
          left: 420,
          right: 420,
          bottom: 44,
          background: "rgba(255,253,248,.93)",
          borderRadius: 26,
          padding: "24px 30px",
          textAlign: "center",
          fontFamily: SANS,
          fontSize: 38,
          lineHeight: 1.4,
          color: INK,
          opacity: interpolate(frame, [92, 108], [0, 1], CLAMP),
        }}
      >
        <b>A free update for everyone, in January.</b>
        <br />
        AI assistants and daily reads are part of Pro.
      </Interactive.Div>
    </AbsoluteFill>
  );
};

const SCENES: [string, React.FC][] = [
  ["Opening", Opening],
  ["Get the details", Details],
  ["Connect Claude", Claude],
  ["Every day", Daily],
  ["Pick it yourself", PickIt],
  ["Ending", Ending],
];

export const JanuaryVideo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#faf7ef" }}>
    <TransitionSeries>
      {SCENES.flatMap(([name, Scene], i) => [
        ...(i
          ? [
              <TransitionSeries.Transition
                key={`t${name}`}
                presentation={fade()}
                timing={linearTiming({ durationInFrames: X })}
              />,
            ]
          : []),
        <TransitionSeries.Sequence
          key={name}
          name={name}
          durationInFrames={S[i]}
        >
          <Scene />
        </TransitionSeries.Sequence>,
      ])}
    </TransitionSeries>
    <Audio name="Music" src={staticFile("january.mp3")} />
  </AbsoluteFill>
);
