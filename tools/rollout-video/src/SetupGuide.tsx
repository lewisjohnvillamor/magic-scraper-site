import { createContext, useContext } from "react";
import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  BG,
  CLAMP,
  INK,
  Logo,
  MUTED,
  OK_BG,
  OK_INK,
  OUT,
  SANS,
  SERIF,
  SUNK,
  Tick,
  useV,
  WARM,
} from "./theme";

// A setup guide for connecting Magic Scraper to Claude: six steps, on the real
// screens of Magic Scraper 2.1.13 (public/guide, photographed from the
// extension and the relay's sign-in page).
// 90 + 165 + 180 + 210 + 210 + 210 + 165 + 165 - 7 * 10 = 1325 frames (44.2 s).
export const GUIDE_FRAMES = 1325;

// The combined video plays the steps a little faster, and has five of them.
export const GuideCtx = createContext({ speed: 1, total: 6 });
const useF = () => useCurrentFrame() * useContext(GuideCtx).speed;

export const CARD = {
  background: "#fff",
  border: "2px solid #e0dbd0",
  borderRadius: 32,
  boxShadow: "0 30px 60px -40px rgba(20,18,15,.45)",
} as const;

// The ring that shows where to click, in the screenshot's own pixels.
const Ring: React.FC<{
  k: number;
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
}> = ({ k, x, y, w, h, at }) => {
  const frame = useF();
  const pulse = interpolate((frame - at) % 30, [0, 15, 30], [0, 1, 0], CLAMP);
  return (
    <div
      style={{
        position: "absolute",
        left: x * k - 10,
        top: y * k - 10,
        width: w * k + 20,
        height: h * k + 20,
        borderRadius: 18,
        border: `6px solid ${WARM}`,
        boxShadow: `0 0 0 ${6 + pulse * 10}px rgba(180,73,31,${0.28 - pulse * 0.2})`,
        opacity: interpolate(frame, [at, at + 8], [0, 1], CLAMP),
        scale: interpolate(frame, [at, at + 14], [1.25, 1], {
          ...CLAMP,
          easing: OUT,
        }),
      }}
    />
  );
};

// A real screen, shown at a given width, cropped to a height if asked.
const Shot: React.FC<{
  src: string;
  native: number;
  full?: number;
  width: number;
  crop?: { top: number; height: number };
  children?: (k: number) => React.ReactNode;
}> = ({ src, native, full, width, crop, children }) => {
  const k = width / native;
  return (
    <div
      style={{
        ...CARD,
        position: "relative",
        width,
        height: crop ? crop.height * k : undefined,
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          display: "block",
          width: (full || native) * k,
          maxWidth: "none",
          marginTop: crop ? -crop.top * k : 0,
        }}
      />
      {children ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: crop ? -crop.top * k : 0,
          }}
        >
          {children(k)}
        </div>
      ) : null}
    </div>
  );
};

export const Step: React.FC<{
  n: number;
  label?: string;
  title: string;
  sub: string;
  children: React.ReactNode;
}> = ({ n, label, title, sub, children }) => {
  const frame = useF();
  const V = useV();
  const { total } = useContext(GuideCtx);
  return (
    <AbsoluteFill
      style={{ backgroundColor: BG, fontFamily: SANS, color: INK }}
    >
      <div
        style={{
          position: "absolute",
          left: V ? 80 : 150,
          top: V ? 250 : 190,
          width: V ? 920 : 760,
          opacity: interpolate(frame, [0, 12], [0, 1], CLAMP),
          translate: interpolate(frame, [0, 18], ["0px 36px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 18,
            background: INK,
            color: BG,
            borderRadius: 999,
            padding: "14px 34px",
            fontSize: V ? 40 : 44,
            fontWeight: 700,
          }}
        >
          {label || `Step ${n}`}
          {label ? null : (
            <span style={{ color: "#a89f8d", fontWeight: 500 }}>of {total}</span>
          )}
        </div>
        <div
          style={{
            marginTop: 40,
            fontFamily: SERIF,
            fontSize: V ? 104 : 132,
            fontWeight: 600,
            lineHeight: 1.02,
            letterSpacing: -2,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: V ? 26 : 34,
            fontSize: V ? 46 : 60,
            lineHeight: 1.22,
            color: MUTED,
          }}
        >
          {sub}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: V ? 80 : 980,
          right: V ? 80 : 150,
          top: V ? 800 : 150,
          bottom: V ? 400 : 150,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: interpolate(frame, [8, 22], [0, 1], CLAMP),
          scale: V ? 1.15 : 1,
          translate: interpolate(frame, [8, 30], ["50px 0px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const GuideTitle: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        fontFamily: SANS,
        color: INK,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ opacity: interpolate(frame, [0, 12], [0, 1], CLAMP) }}>
        <Logo size={130} />
      </div>
      <div
        style={{
          marginTop: 44,
          fontFamily: SERIF,
          fontSize: 160,
          fontWeight: 600,
          letterSpacing: -3,
          lineHeight: 1.04,
          textAlign: "center",
          width: 1560,
          opacity: interpolate(frame, [6, 20], [0, 1], CLAMP),
          translate: interpolate(frame, [6, 28], ["0px 40px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        Magic Scraper in <span style={{ color: WARM }}>Claude</span>
      </div>
      <div
        style={{
          marginTop: 36,
          fontSize: 80,
          fontWeight: 500,
          color: MUTED,
          opacity: interpolate(frame, [26, 40], [0, 1], CLAMP),
        }}
      >
        Set it up in six steps.
      </div>
    </AbsoluteFill>
  );
};

export const GuideInstall: React.FC = () => {
  const frame = useF();
  return (
    <Step
      n={1}
      title="Install it."
      sub="From your browser's store. Start at magicscraper.app."
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        {["Chrome", "Edge", "Firefox"].map((b, i) => (
          <div
            key={b}
            style={{
              ...CARD,
              width: 640,
              padding: "34px 44px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 56,
              fontWeight: 600,
              opacity: interpolate(
                frame,
                [20 + i * 10, 32 + i * 10],
                [0, 1],
                CLAMP,
              ),
              translate: interpolate(
                frame,
                [20 + i * 10, 40 + i * 10],
                ["0px 30px", "0px 0px"],
                { ...CLAMP, easing: OUT },
              ),
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 26 }}>
              <Logo size={76} />
              {b}
            </span>
            <span
              style={{
                background: i === 0 ? INK : SUNK,
                color: i === 0 ? BG : INK,
                borderRadius: 999,
                padding: "12px 30px",
                fontSize: 40,
              }}
            >
              Add
            </span>
          </div>
        ))}
      </div>
    </Step>
  );
};

export const GuidePro: React.FC = () => (
  <Step
    n={2}
    title="Switch on Pro."
    sub="Click the Magic Scraper icon, then Upgrade to Pro. Paste your key and press Activate."
  >
    <Shot src="guide/pro-key.png" native={430} full={480} width={790}>
      {(k) => <Ring k={k} x={224} y={55} w={194} h={37} at={40} />}
    </Shot>
  </Step>
);

export const GuideAllow: React.FC = () => {
  const frame = useF();
  return (
    <Step
      n={3}
      title="Allow chat websites."
      sub="Click the gear, then AI assistants, and tick the box."
    >
      <div style={{ position: "relative", width: 790, height: 700 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            opacity: interpolate(frame, [96, 108], [1, 0], CLAMP),
          }}
        >
          <Shot src="guide/gear-menu.png" native={480} width={790}>
            {(k) => <Ring k={k} x={283} y={172.5} w={180} h={31.5} at={36} />}
          </Shot>
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: interpolate(frame, [100, 114], [0, 1], CLAMP),
          }}
        >
          <Shot
            src="guide/ai-screen.png"
            native={390}
            width={790}
            crop={{ top: 150, height: 262 }}
          >
            {(k) => <Ring k={k} x={12} y={176} w={320} h={30} at={124} />}
          </Shot>
        </div>
      </div>
    </Step>
  );
};

export const GuideAdd: React.FC = () => {
  const frame = useF();
  return (
    <Step
      n={4}
      title="Add it to Claude."
      sub="Paste the address Magic Scraper shows you."
    >
      <div style={{ ...CARD, width: 790, padding: "44px 48px" }}>
        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            color: MUTED,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          In Claude
        </div>
        {["Settings", "Connectors", "Add custom connector"].map((t, i) => (
          <div
            key={t}
            style={{
              marginTop: 22,
              display: "flex",
              alignItems: "center",
              gap: 22,
              fontSize: 52,
              fontWeight: i === 2 ? 700 : 500,
              opacity: interpolate(
                frame,
                [24 + i * 14, 36 + i * 14],
                [0, 1],
                CLAMP,
              ),
            }}
          >
            <span
              style={{
                width: 62,
                height: 62,
                borderRadius: 31,
                background: SUNK,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 34,
                fontWeight: 700,
                flex: "none",
              }}
            >
              {i + 1}
            </span>
            {t}
          </div>
        ))}
        <div
          style={{
            marginTop: 36,
            border: `4px dashed ${WARM}`,
            background: "#f8ebe3",
            borderRadius: 20,
            padding: "26px 28px",
            fontFamily: "ui-monospace, monospace",
            fontSize: 29,
            fontWeight: 700,
            whiteSpace: "nowrap",
            opacity: interpolate(frame, [78, 92], [0, 1], CLAMP),
            scale: interpolate(frame, [78, 100], [0.9, 1], {
              ...CLAMP,
              easing: OUT,
            }),
          }}
        >
          https://relay.magicscraper.app/mcp
        </div>
      </div>
    </Step>
  );
};

export const GuideConnect: React.FC = () => {
  const frame = useF();
  return (
    <Step
      n={5}
      title="Continue, then Allow."
      sub="A page opens. Press Continue, then Allow in Magic Scraper's window."
    >
      <div style={{ position: "relative", width: 790, height: 700 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            opacity: interpolate(frame, [100, 112], [1, 0], CLAMP),
          }}
        >
          <Shot src="guide/signin.png" native={640} width={790}>
            {(k) => <Ring k={k} x={60} y={225} w={264} h={46} at={36} />}
          </Shot>
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 0,
            opacity: interpolate(frame, [104, 118], [0, 1], CLAMP),
          }}
        >
          <div
            style={{
              ...CARD,
              width: 700,
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div style={{ height: 212, overflow: "hidden" }}>
              <Img
                src={staticFile("guide/allow-window.png")}
                style={{ display: "block", width: 700 }}
              />
            </div>
            <div
              style={{ height: 96, overflow: "hidden", position: "relative" }}
            >
              <Img
                src={staticFile("guide/allow-window.png")}
                style={{ display: "block", width: 700, marginTop: -418 }}
              />
            </div>
            <div style={{ position: "absolute", left: 0, top: -206 }}>
              <Ring k={700 / 460} x={235} y={280} w={201} h={37} at={128} />
            </div>
          </div>
        </div>
      </div>
    </Step>
  );
};

export const GuideCode: React.FC = () => {
  const frame = useF();
  return (
    <Step
      n={0}
      label="If it asks for a code"
      title="Type the code."
      sub="On a phone, in Firefox or in another browser. Press Show a code in Magic Scraper, type it on the page, then Allow."
    >
      <div style={{ position: "relative", width: 790, height: 700 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 26,
            opacity: interpolate(frame, [96, 108], [1, 0], CLAMP),
          }}
        >
          <div style={{ fontSize: 40, fontWeight: 600, color: MUTED }}>
            In Magic Scraper &rsaquo; gear &rsaquo; AI assistants
          </div>
          <Shot
            src="guide/ai-screen-code.png"
            native={272}
            full={390}
            width={790}
            crop={{ top: 472, height: 58 }}
          >
            {(k) => <Ring k={k} x={111} y={482.5} w={151.5} h={35.5} at={36} />}
          </Shot>
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: interpolate(frame, [100, 114], [0, 1], CLAMP),
          }}
        >
          <Shot
            src="guide/signin-code.png"
            native={640}
            width={760}
            crop={{ top: 130, height: 316 }}
          >
            {(k) => (
              <>
                <Ring k={k} x={60} y={242} w={520} h={49} at={124} />
                <Ring k={k} x={60} y={360.5} w={110} h={46} at={164} />
              </>
            )}
          </Shot>
        </div>
      </div>
    </Step>
  );
};

export const GuideAsk: React.FC = () => {
  const frame = useF();
  const ASK =
    "Is Magic Scraper connected? Then read the list on https://magicscraper.app/demo/catalogue, every page, and give me a table.";
  const typed = ASK.slice(
    0,
    Math.round(interpolate(frame, [22, 86], [0, ASK.length], CLAMP)),
  );
  return (
    <Step n={6} title="Ask for a list." sub="The first time, allow the site.">
      <div style={{ ...CARD, width: 790, padding: 40 }}>
        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            color: MUTED,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          Your chat
        </div>
        <div
          style={{
            marginTop: 26,
            marginLeft: 0,
            background: INK,
            color: BG,
            borderRadius: "28px 28px 6px 28px",
            padding: "24px 30px",
            fontSize: 31,
            lineHeight: 1.36,
            minHeight: 216,
            overflowWrap: "break-word",
          }}
        >
          {typed}
        </div>
        <div
          style={{
            marginTop: 26,
            marginRight: 60,
            background: OK_BG,
            border: "2px solid #cceadb",
            borderRadius: "28px 28px 28px 6px",
            padding: "26px 32px",
            display: "flex",
            alignItems: "center",
            gap: 24,
            fontSize: 50,
            fontWeight: 700,
            color: OK_INK,
            opacity: interpolate(frame, [98, 112], [0, 1], CLAMP),
            translate: interpolate(frame, [98, 120], ["0px 30px", "0px 0px"], {
              ...CLAMP,
              easing: OUT,
            }),
          }}
        >
          <Tick size={56} color={OK_INK} />
          54 rows, 6 pages
        </div>
      </div>
    </Step>
  );
};

export const GuideEnd: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: INK,
        color: BG,
        fontFamily: SANS,
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 110,
      }}
    >
      <div
        style={{
          fontFamily: SERIF,
          fontSize: 190,
          fontWeight: 600,
          letterSpacing: -3,
          opacity: interpolate(frame, [4, 18], [0, 1], CLAMP),
          translate: interpolate(frame, [4, 26], ["0px 40px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        That&rsquo;s it.
      </div>
      <div
        style={{
          marginTop: 40,
          background: BG,
          color: INK,
          borderRadius: 999,
          padding: "26px 60px",
          fontSize: 72,
          fontWeight: 700,
          opacity: interpolate(frame, [24, 36], [0, 1], CLAMP),
        }}
      >
        magicscraper.app/ai-assistants
      </div>
      <div
        style={{
          marginTop: 60,
          width: 1560,
          textAlign: "center",
          fontSize: 48,
          lineHeight: 1.4,
          color: "#d9d2c3",
          opacity: interpolate(frame, [40, 54], [0, 1], CLAMP),
        }}
      >
        Needs Magic Scraper Pro (one payment).
        <br />
        Works on every Claude plan; the free plan allows one connector.
      </div>
    </AbsoluteFill>
  );
};

const T = () => (
  <TransitionSeries.Transition
    presentation={slide({ direction: "from-right" })}
    timing={linearTiming({ durationInFrames: 10 })}
  />
);

export const SetupGuide: React.FC = () => (
  <AbsoluteFill>
    <TransitionSeries>
      <TransitionSeries.Sequence name="Title" durationInFrames={90}>
        <GuideTitle />
      </TransitionSeries.Sequence>
      {T()}
      <TransitionSeries.Sequence name="1 Install" durationInFrames={165}>
        <GuideInstall />
      </TransitionSeries.Sequence>
      {T()}
      <TransitionSeries.Sequence name="2 Pro" durationInFrames={180}>
        <GuidePro />
      </TransitionSeries.Sequence>
      {T()}
      <TransitionSeries.Sequence name="3 Allow" durationInFrames={210}>
        <GuideAllow />
      </TransitionSeries.Sequence>
      {T()}
      <TransitionSeries.Sequence name="4 Add to Claude" durationInFrames={210}>
        <GuideAdd />
      </TransitionSeries.Sequence>
      {T()}
      <TransitionSeries.Sequence name="5 Continue, Allow" durationInFrames={210}>
        <GuideConnect />
      </TransitionSeries.Sequence>
      {T()}
      <TransitionSeries.Sequence name="6 Ask" durationInFrames={165}>
        <GuideAsk />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 10 })}
      />
      <TransitionSeries.Sequence name="End" durationInFrames={165}>
        <GuideEnd />
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <Audio
      name="Music"
      src={staticFile("music.mp3")}
      volume={(f) =>
        interpolate(
          f,
          [0, 15, GUIDE_FRAMES - 45, GUIDE_FRAMES - 1],
          [0, 0.55, 0.55, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      }
    />
  </AbsoluteFill>
);
