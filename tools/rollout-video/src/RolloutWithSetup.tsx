import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ChatReadsScene } from "./ChatReadsScene";
import { DrillScene } from "./DrillScene";
import { EndScene } from "./EndScene";
import { HookScene } from "./HookScene";
import {
  CARD,
  GuideAllow,
  GuideConnect,
  GuideCtx,
  GuideInstall,
  GuidePro,
  Step,
} from "./SetupGuide";
import { CLAMP, MUTED, OUT, WARM } from "./theme";

// One video: what it does, then how to set it up, in five steps.
// 90 + 270 + 165 + 118 + 129 + 150 + 150 + 150 + 180 - 8 * 10 = 1322 frames (44.1 s).
export const COMBINED_FRAMES = 1322;
const SPEED = 1.4;

// Step 4, for either chat: where to click there, and the one address to paste.
const AddToChat: React.FC = () => {
  const frame = useCurrentFrame() * SPEED;
  return (
    <Step
      n={4}
      title="Add it to your chat."
      sub="Paste the address Magic Scraper shows you."
    >
      <div style={{ ...CARD, width: 790, padding: "40px 46px" }}>
        {[
          ["Claude", "Settings › Connectors › Add custom connector"],
          ["ChatGPT", "Plugins › + › Add custom MCP server"],
        ].map((r, i) => (
          <div
            key={r[0]}
            style={{
              marginBottom: 30,
              opacity: interpolate(
                frame,
                [24 + i * 22, 38 + i * 22],
                [0, 1],
                CLAMP,
              ),
              translate: interpolate(
                frame,
                [24 + i * 22, 46 + i * 22],
                ["0px 24px", "0px 0px"],
                { ...CLAMP, easing: OUT },
              ),
            }}
          >
            <div
              style={{
                fontSize: 32,
                fontWeight: 700,
                color: MUTED,
                letterSpacing: 2,
                textTransform: "uppercase",
              }}
            >
              In {r[0]}
            </div>
            <div style={{ marginTop: 8, fontSize: 40, fontWeight: 600, lineHeight: 1.25 }}>
              {r[1]}
            </div>
          </div>
        ))}
        <div
          style={{
            border: `4px dashed ${WARM}`,
            background: "#f8ebe3",
            borderRadius: 20,
            padding: "24px 26px",
            fontFamily: "ui-monospace, monospace",
            fontSize: 29,
            fontWeight: 700,
            whiteSpace: "nowrap",
            opacity: interpolate(frame, [80, 94], [0, 1], CLAMP),
            scale: interpolate(frame, [80, 102], [0.9, 1], {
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

const T = () => (
  <TransitionSeries.Transition
    presentation={slide({ direction: "from-right" })}
    timing={linearTiming({ durationInFrames: 10 })}
  />
);

export const RolloutWithSetup: React.FC = () => (
  <AbsoluteFill>
    <GuideCtx.Provider value={{ speed: SPEED, total: 5 }}>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Hook" durationInFrames={90}>
          <HookScene />
        </TransitionSeries.Sequence>
        {T()}
        <TransitionSeries.Sequence name="Chat reads" durationInFrames={270}>
          <ChatReadsScene />
        </TransitionSeries.Sequence>
        {T()}
        <TransitionSeries.Sequence name="Drill-down" durationInFrames={165}>
          <DrillScene />
        </TransitionSeries.Sequence>
        {T()}
        <TransitionSeries.Sequence name="1 Install" durationInFrames={118}>
          <GuideInstall />
        </TransitionSeries.Sequence>
        {T()}
        <TransitionSeries.Sequence name="2 Pro" durationInFrames={129}>
          <GuidePro />
        </TransitionSeries.Sequence>
        {T()}
        <TransitionSeries.Sequence name="3 Allow" durationInFrames={150}>
          <GuideAllow />
        </TransitionSeries.Sequence>
        {T()}
        <TransitionSeries.Sequence name="4 Add to chat" durationInFrames={150}>
          <AddToChat />
        </TransitionSeries.Sequence>
        {T()}
        <TransitionSeries.Sequence name="5 Continue, Allow" durationInFrames={150}>
          <GuideConnect />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 10 })}
        />
        <TransitionSeries.Sequence name="End card" durationInFrames={180}>
          <EndScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </GuideCtx.Provider>
    <Audio
      name="Music"
      src={staticFile("music.mp3")}
      volume={(f) =>
        interpolate(
          f,
          [0, 15, COMBINED_FRAMES - 45, COMBINED_FRAMES - 1],
          [0, 0.8, 0.8, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      }
    />
  </AbsoluteFill>
);
