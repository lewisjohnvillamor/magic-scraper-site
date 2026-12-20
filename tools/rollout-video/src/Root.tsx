import { Composition, Folder } from "remotion";
import { ChatReadsScene } from "./ChatReadsScene";
import { ConnectScene } from "./ConnectScene";
import { DrillScene } from "./DrillScene";
import { EndScene } from "./EndScene";
import { HookScene } from "./HookScene";
import { ROLLOUT_FRAMES, RolloutVideo } from "./RolloutVideo";
import { TrustScene } from "./TrustScene";

const size = { width: 1920, height: 1080, fps: 30 };

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Rollout-Scenes">
      <Composition id="Hook" component={HookScene} durationInFrames={105} {...size} />
      <Composition id="ChatReads" component={ChatReadsScene} durationInFrames={240} {...size} />
      <Composition id="DrillDown" component={DrillScene} durationInFrames={165} {...size} />
      <Composition id="Connect" component={ConnectScene} durationInFrames={150} {...size} />
      <Composition id="Trust" component={TrustScene} durationInFrames={135} {...size} />
      <Composition id="EndCard" component={EndScene} durationInFrames={195} {...size} />
    </Folder>
    <Composition id="Rollout" component={RolloutVideo} durationInFrames={ROLLOUT_FRAMES} {...size} />
  </>
);
