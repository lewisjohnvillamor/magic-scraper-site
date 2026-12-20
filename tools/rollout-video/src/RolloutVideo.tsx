import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { ChatReadsScene } from "./ChatReadsScene";
import { ConnectScene } from "./ConnectScene";
import { DrillScene } from "./DrillScene";
import { EndScene } from "./EndScene";
import { HookScene } from "./HookScene";
import { TrustScene } from "./TrustScene";

// Six scenes; each transition overlaps its neighbours by 12 frames.
// 105 + 240 + 165 + 150 + 135 + 195 - 5 * 12 = 930 frames (31 s at 30 fps).
// The end card stays long enough to read its two lines of small print.
export const ROLLOUT_FRAMES = 930;

export const RolloutVideo: React.FC = () => (
  <AbsoluteFill>
    <TransitionSeries>
      <TransitionSeries.Sequence name="Hook" durationInFrames={105}>
        <HookScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: 12 })}
      />
      <TransitionSeries.Sequence name="Chat reads" durationInFrames={240}>
        <ChatReadsScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: 12 })}
      />
      <TransitionSeries.Sequence name="Drill-down" durationInFrames={165}>
        <DrillScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: 12 })}
      />
      <TransitionSeries.Sequence name="Connect" durationInFrames={150}>
        <ConnectScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: 12 })}
      />
      <TransitionSeries.Sequence name="Trust" durationInFrames={135}>
        <TrustScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 12 })}
      />
      <TransitionSeries.Sequence name="End card" durationInFrames={195}>
        <EndScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <Audio
      name="Music"
      src={staticFile("music.mp3")}
      volume={(f) =>
        interpolate(f, [0, 15, ROLLOUT_FRAMES - 45, ROLLOUT_FRAMES - 1], [0, 0.9, 0.9, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
    />
  </AbsoluteFill>
);
