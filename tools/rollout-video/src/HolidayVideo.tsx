import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BG, CLAMP, INK, Logo, MUTED, OUT, SANS, SERIF, WARM } from "./theme";

// "Deck the Halls" at 14 frames a beat (tools/holiday-music.mjs): each bell
// picks one word out of the night and puts it in its place in the table.
const BEAT = 14;
export const HOLIDAY_FRAMES = 555;
const TUNE = 4 * BEAT; // the first note
const STAR = 19 * BEAT;
const CLICK = 20 * BEAT; // the second time round
const NOTES = [0, 1.5, 2, 3, 4, 5, 6, 7, 8, 8.5, 9, 9.5, 10, 11.5, 12, 13, 14];
const TWICE = [0, 4, 7, 12]; // the notes that bring two words

const GREEN = "#17703f";
const COLOURS: Record<string, [string, string]> = {
  g: [GREEN, "#ffffff"],
  d: ["#0f5230", "#ffffff"],
  l: ["#dff0e6", "#14603a"],
  r: [WARM, "#ffffff"],
  y: ["#f3d27a", "#3a2c07"],
};
const ROWS = [
  "Joy:r",
  "Rest:g|Cocoa:l",
  "Lights:y|Family:d|Snow:g",
  "Friends:l|Cookies:g|Music:r|Naps:d",
  "Laughter:g|Candles:y|Stories:g|Pie:l|Hugs:g",
  "Peace:d|Mittens:l|Games:g|Thanks:r|Movies:g|Cinnamon:y",
].map((r) => r.split("|").map((c) => c.split(":")));

const CW = 124;
const CH = 54;
const GAP = 8;
const TREE_W = 6 * CW + 5 * GAP;
const STAR_H = 92;
const BTN_Y = STAR_H + 6 * (CH + GAP) + 4;
const BTN_H = 62;
const TREE_H = BTN_Y + BTN_H;

// Bottom row first, left to right, up to Joy.
const CELLS = (() => {
  const hits: number[] = [];
  NOTES.forEach((n, i) => {
    hits.push(n);
    if (TWICE.includes(i)) hits.push(n);
  });
  const out: { word: string; tone: string; x: number; y: number; at: number }[] =
    [];
  for (let r = 5; r >= 0; r--) {
    const w = (r + 1) * CW + r * GAP;
    ROWS[r].forEach(([word, tone], c) => {
      out.push({
        word,
        tone,
        x: (TREE_W - w) / 2 + c * (CW + GAP),
        y: STAR_H + r * (CH + GAP),
        at: TUNE + hits[out.length] * BEAT,
      });
    });
  }
  return out;
})();

type Box = { x: number; y: number; s: number };
const useLayout = () => {
  const { width: W, height: H } = useVideoConfig();
  const kind = W > H ? "wide" : W === H ? "square" : "tall";
  const mid = (s: number, dy = 0): Box => ({
    s,
    x: (W - TREE_W * s) / 2,
    y: (H - TREE_H * s) / 2 + dy,
  });
  const a = kind === "wide" ? mid(1.62) : mid(1.24, kind === "tall" ? -40 : 0);
  const b: Box =
    kind === "wide"
      ? { s: 1.04, x: W - 110 - TREE_W * 1.04, y: (H - TREE_H * 1.04) / 2 - 20 }
      : kind === "square"
        ? { s: 0.86, x: (W - TREE_W * 0.86) / 2, y: 58 }
        : { s: 1.16, x: (W - TREE_W * 1.16) / 2, y: 290 };
  return { W, H, kind, a, b };
};

const Snow: React.FC<{ color: string; n: number }> = ({ color, n }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const r = 2.5 + random(`r${i}`) * 5;
        const fall = random(`y${i}`) * (H + 40) + frame * (0.5 + r * 0.32);
        return (
          <circle
            key={i}
            cx={random(`x${i}`) * W + Math.sin(frame / 34 + i) * 14}
            cy={(fall % (H + 40)) - 20}
            r={r}
            fill={color}
          />
        );
      })}
    </svg>
  );
};

const Sparkle: React.FC = () => (
  <svg width={92} height={92} viewBox="0 0 100 100" style={{ display: "block", overflow: "visible" }}>
    <path d="M50 2C54 34 66 46 98 50 66 54 54 66 50 98 46 66 34 54 2 50 34 46 46 34 50 2Z" fill="#e0a526" />
    <path d="M84 8c1 9 4 12 13 13-9 1-12 4-13 13-1-9-4-12-13-13 9-1 12-4 13-13Z" fill={WARM} />
  </svg>
);

// The tree, the same in both lights so that the flood of cream passes over it.
const Tree: React.FC<{ night: boolean }> = ({ night }) => {
  const frame = useCurrentFrame();
  const { W, H, kind, a, b } = useLayout();
  const move = interpolate(frame, [CLICK + 3, CLICK + 24], [0, 1], {
    ...CLAMP,
    easing: Easing.bezier(0.65, 0, 0.2, 1),
  });
  const s = a.s + (b.s - a.s) * move;
  const x = a.x + (b.x - a.x) * move;
  const y = a.y + (b.y - a.y) * move;
  const cols = kind === "wide" ? 7 : 3;
  const lines = 21 / cols;
  const found = CELLS.filter((c) => frame >= c.at).length;
  const done = frame >= STAR;
  const press = interpolate(frame, [CLICK - 3, CLICK, CLICK + 6], [1, 0.92, 1], CLAMP);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", translate: `${x}px ${y}px`, scale: s }}>
      {CELLS.map((c, i) => {
        // Where the word drifts before it is picked, in the tree's own units.
        const slot = (i * 8) % 21;
        const sx = ((slot % cols) + 0.5 + (random(`sx${i}`) - 0.5) * 0.36) * (W / cols);
        const sy = (Math.floor(slot / cols) + 0.5 + (random(`sy${i}`) - 0.5) * 0.4) * (H / lines);
        const fromX = (sx - a.x) / a.s - CW / 2 + Math.sin(frame / 26 + i * 2) * 5;
        let restY = (sy - a.y) / a.s - CH / 2;
        // Not behind the bottom row or the counter: under them instead.
        if (restY > BTN_Y - CH - 40 && restY < BTN_Y + BTN_H + 8)
          restY = BTN_Y + BTN_H + 8 + random(`u${i}`) * 14;
        const fromY = restY + Math.cos(frame / 30 + i) * 5;
        const go = interpolate(frame, [c.at - 11, c.at], [0, 1], { ...CLAMP, easing: Easing.bezier(0.5, 0, 0.3, 1) });
        const pop = interpolate(frame, [c.at - 1, c.at + 3, c.at + 10], [1, 1.14, 1], CLAMP);
        const [bg, fg] = COLOURS[c.tone];
        return (
          <div
            key={c.word}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: CW,
              height: CH,
              translate: `${fromX + (c.x - fromX) * go}px ${fromY + (c.y - fromY) * go}px`,
              rotate: `${(1 - go) * (random(`a${i}`) - 0.5) * 26}deg`,
              scale: pop,
              zIndex: go > 0 && go < 1 ? 5 : go === 1 ? 2 : 1,
              opacity: interpolate(frame, [38 + i * 0.5, 50 + i * 0.5], [0, 1], CLAMP),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 22,
            }}
          >
            <div style={{ position: "absolute", inset: 0, borderRadius: 9, background: bg, opacity: go }} />
            <span style={{ position: "relative", color: fg, opacity: go }}>{c.word}</span>
            <span style={{ position: "absolute", color: "#a79f8e", opacity: 1 - go }}>{c.word}</span>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: TREE_W / 2 - 46,
          top: -4,
          opacity: interpolate(frame, [STAR - 8, STAR - 2], [0, 1], CLAMP),
          translate: interpolate(frame, [STAR - 8, STAR], ["0px -120px", "0px 0px"], { ...CLAMP, easing: Easing.in(Easing.quad) }),
          scale:
            interpolate(frame, [STAR, STAR + 4, STAR + 12], [1, 1.35, 1], CLAMP) *
            (1 + (frame > STAR + 12 ? Math.sin((frame - STAR) / 9) * 0.035 : 0)),
        }}
      >
        <Sparkle />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: TREE_W,
          top: BTN_Y,
          height: BTN_H,
          display: "flex",
          justifyContent: "center",
          opacity: interpolate(frame, [TUNE - 6, TUNE + 6], [0, 1], CLAMP),
        }}
      >
        <div
          style={{
            height: BTN_H,
            padding: "0 30px",
            borderRadius: done ? 11 : 31,
            background: done ? (night ? BG : INK) : "transparent",
            border: done ? "none" : "2px solid #5b5546",
            color: done ? (night ? INK : BG) : "#d9d2c3",
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 22,
            fontVariantNumeric: "tabular-nums",
            whiteSpace: "nowrap",
            scale: press * interpolate(frame, [STAR, STAR + 4, STAR + 11], [1, 1.1, 1], CLAMP),
          }}
        >
          {done ? (
            <>
              <svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v13m-6-6 6 6 6-6M4 21h16" />
              </svg>
              Export cheer
            </>
          ) : (
            `${found} good ${found === 1 ? "thing" : "things"} found`
          )}
        </div>
      </div>
    </div>
  );
};

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { kind } = useLayout();
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        color: BG,
        fontFamily: SERIF,
        fontWeight: 600,
        fontSize: kind === "wide" ? 168 : 132,
        lineHeight: 1.04,
        letterSpacing: "-0.025em",
        opacity: interpolate(frame, [42, 50], [1, 0], CLAMP),
        // There from the first frame, which is the one a feed shows as the picture.
        scale: interpolate(frame, [0, 50], [1, 1.05], CLAMP),
        translate: interpolate(frame, [42, 50], ["0px 0px", "0px -40px"], { ...CLAMP, easing: OUT }),
      }}
    >
      <div>
        One last list
        <br />
        <span style={{ color: "#e2784a" }}>for this year.</span>
      </div>
    </AbsoluteFill>
  );
};

const Cursor: React.FC = () => {
  const frame = useCurrentFrame();
  const { W, H, a } = useLayout();
  const bx = a.x + (TREE_W / 2 + 60) * a.s;
  const by = a.y + (BTN_Y + BTN_H * 0.62) * a.s;
  const go = interpolate(frame, [CLICK - 24, CLICK - 5], [0, 1], { ...CLAMP, easing: Easing.bezier(0.4, 0, 0.15, 1) });
  return (
    <svg
      width={74}
      height={74}
      viewBox="0 0 24 24"
      style={{
        position: "absolute",
        left: W * 0.86 + (bx - W * 0.86) * go,
        top: H * 0.98 + (by - H * 0.98) * go,
        transformOrigin: "15% 10%",
        scale: interpolate(frame, [CLICK - 3, CLICK, CLICK + 5], [1, 0.8, 1], CLAMP),
        opacity: interpolate(frame, [CLICK - 24, CLICK - 18, CLICK + 4, CLICK + 8], [0, 1, 1, 0], CLAMP),
      }}
    >
      <path d="M4 2.5 19 12.2l-6.6 1.1 3.6 6.9-3 1.5-3.5-7L4.6 19z" fill="#fff" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
    </svg>
  );
};

// Bits of the table, thrown up by the click.
const Burst: React.FC = () => {
  const frame = useCurrentFrame();
  const { a } = useLayout();
  const t = frame - CLICK;
  if (t < 0 || t > 60) return null;
  const x0 = a.x + (TREE_W / 2) * a.s;
  const y0 = a.y + (BTN_Y + BTN_H / 2) * a.s;
  const pal = [GREEN, WARM, "#f3d27a", "#8fc9a8", "#e0a526"];
  return (
    <>
      {Array.from({ length: 46 }, (_, i) => {
        const ang = -Math.PI / 2 + (random(`b${i}`) - 0.5) * 2.7;
        const v = 14 + random(`v${i}`) * 26;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x0 + Math.cos(ang) * v * t * 0.8,
              top: y0 + Math.sin(ang) * v * t + 0.55 * t * t,
              width: 26,
              height: 13,
              borderRadius: 4,
              background: pal[i % pal.length],
              rotate: `${t * (8 + random(`s${i}`) * 14) * (i % 2 ? 1 : -1)}deg`,
              opacity: interpolate(t, [0, 2, 40, 58], [0, 1, 1, 0], CLAMP),
            }}
          />
        );
      })}
    </>
  );
};

const Greeting: React.FC = () => {
  const frame = useCurrentFrame();
  const { W, kind, b } = useLayout();
  const wide = kind === "wide";
  const f = frame - CLICK;
  const up = (at: number, by = 46) => ({
    opacity: interpolate(f, [at, at + 9], [0, 1], CLAMP),
    translate: interpolate(f, [at, at + 18], [`0px ${by}px`, "0px 0px"], { ...CLAMP, easing: OUT }),
  });
  const top = wide ? undefined : b.y + TREE_H * b.s + (kind === "tall" ? 84 : 44);
  return (
    <div
      style={{
        position: "absolute",
        left: wide ? 120 : 0,
        width: wide ? 860 : W,
        top: wide ? 0 : top,
        height: wide ? "100%" : undefined,
        display: "flex",
        flexDirection: "column",
        justifyContent: wide ? "center" : undefined,
        alignItems: wide ? "flex-start" : "center",
        textAlign: wide ? "left" : "center",
        fontFamily: SANS,
        color: INK,
      }}
    >
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 600,
          letterSpacing: "-0.025em",
          lineHeight: 0.98,
          fontSize: wide ? 176 : kind === "tall" ? 188 : 122,
        }}
      >
        <div style={{ display: kind === "square" ? "inline-block" : "block", ...up(1.5 * BEAT) }}>Happy{kind === "square" ? "\u00a0" : ""}</div>
        <div style={{ display: kind === "square" ? "inline-block" : "block", color: WARM, ...up(2 * BEAT) }}>holidays.</div>
      </div>
      <div style={{ marginTop: kind === "square" ? 26 : 40, fontSize: kind === "square" ? 34 : 42, lineHeight: 1.36, color: MUTED, fontWeight: 500 }}>
        <div style={up(4 * BEAT, 26)}>Thank you for being part of our year.</div>
        <div style={up(6 * BEAT, 26)}>
          May your list be full and your inbox empty.
        </div>
      </div>
      <div style={{ marginTop: kind === "square" ? 30 : 54, display: "flex", alignItems: "center", gap: 20, ...up(8 * BEAT, 26) }}>
        <Logo size={kind === "square" ? 62 : 80} />
        <div style={{ textAlign: "left" }}>
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: kind === "square" ? 40 : 52, lineHeight: 1.05 }}>Magic Scraper</div>
          <div style={{ fontSize: kind === "square" ? 26 : 32, color: MUTED, fontWeight: 500, marginTop: 5 }}>magicscraper.app</div>
        </div>
      </div>
    </div>
  );
};

export const HolidayVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { W, H, a } = useLayout();
  const cx = a.x + (TREE_W / 2) * a.s;
  const cy = a.y + (BTN_Y + BTN_H / 2) * a.s;
  const flood = interpolate(frame, [CLICK, CLICK + 20], [0, Math.hypot(W, H)], { ...CLAMP, easing: Easing.bezier(0.5, 0, 0.6, 1) });
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {frame < CLICK + 22 ? (
        <AbsoluteFill>
          <Snow color="rgba(250,248,244,0.34)" n={64} />
          <Tree night />
          <Title />
          <Burst />
        </AbsoluteFill>
      ) : null}
      {frame >= CLICK ? (
        <AbsoluteFill style={{ backgroundColor: BG, clipPath: `circle(${flood}px at ${cx}px ${cy}px)` }}>
          <Snow color="#ebe5d8" n={64} />
          <Tree night={false} />
          <Burst />
          <Greeting />
        </AbsoluteFill>
      ) : null}
      <Cursor />
      <Audio name="Music" src={staticFile("holiday.mp3")} />
    </AbsoluteFill>
  );
};
