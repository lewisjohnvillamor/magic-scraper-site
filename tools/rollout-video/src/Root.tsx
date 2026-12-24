import { Composition, Folder } from "remotion";
import { ChatReadsScene } from "./ChatReadsScene";
import { ConnectScene } from "./ConnectScene";
import { DrillScene } from "./DrillScene";
import { EndScene } from "./EndScene";
import { HOLIDAY_FRAMES, HolidayVideo } from "./HolidayVideo";
import { HookScene } from "./HookScene";
import { ROLLOUT_FRAMES, RolloutVideo } from "./RolloutVideo";
import { JANUARY_FRAMES, JanuaryVideo } from "./JanuaryVideo";
import { TrustScene } from "./TrustScene";
import { COMBINED_FRAMES, RolloutWithSetup } from "./RolloutWithSetup";
import {
  GUIDE_FRAMES,
  GuideAdd,
  GuideAllow,
  GuideAsk,
  GuideConnect,
  GuideEnd,
  GuideInstall,
  GuidePro,
  GuideTitle,
  SetupGuide,
} from "./SetupGuide";

const size = { width: 1920, height: 1080, fps: 30 };

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Rollout-Scenes">
      <Composition id="Hook" component={HookScene} durationInFrames={105} {...size} />
      <Composition id="ChatReads" component={ChatReadsScene} durationInFrames={270} {...size} />
      <Composition id="DrillDown" component={DrillScene} durationInFrames={165} {...size} />
      <Composition id="Connect" component={ConnectScene} durationInFrames={150} {...size} />
      <Composition id="Trust" component={TrustScene} durationInFrames={135} {...size} />
      <Composition id="EndCard" component={EndScene} durationInFrames={195} {...size} />
    </Folder>
    <Composition id="Rollout" component={RolloutVideo} durationInFrames={ROLLOUT_FRAMES} {...size} />
    <Folder name="Guide-Scenes">
      <Composition id="GuideTitle" component={GuideTitle} durationInFrames={90} {...size} />
      <Composition id="GuideInstall" component={GuideInstall} durationInFrames={165} {...size} />
      <Composition id="GuidePro" component={GuidePro} durationInFrames={180} {...size} />
      <Composition id="GuideAllow" component={GuideAllow} durationInFrames={210} {...size} />
      <Composition id="GuideAdd" component={GuideAdd} durationInFrames={210} {...size} />
      <Composition id="GuideConnect" component={GuideConnect} durationInFrames={210} {...size} />
      <Composition id="GuideAsk" component={GuideAsk} durationInFrames={165} {...size} />
      <Composition id="GuideEnd" component={GuideEnd} durationInFrames={165} {...size} />
    </Folder>
    <Composition id="SetupGuide" component={SetupGuide} durationInFrames={GUIDE_FRAMES} {...size} />
    <Composition id="RolloutWithSetup" component={RolloutWithSetup} durationInFrames={COMBINED_FRAMES} {...size} />
    <Composition
      id="RolloutWithSetupVertical"
      component={RolloutWithSetup}
      durationInFrames={COMBINED_FRAMES}
      width={1080}
      height={1920}
      fps={30}
    />
    <Composition id="January" component={JanuaryVideo} durationInFrames={JANUARY_FRAMES} {...size} />
    <Folder name="Holiday">
      <Composition id="Holiday" component={HolidayVideo} durationInFrames={HOLIDAY_FRAMES} {...size} />
      <Composition id="HolidaySquare" component={HolidayVideo} durationInFrames={HOLIDAY_FRAMES} width={1080} height={1080} fps={30} />
      <Composition id="HolidayVertical" component={HolidayVideo} durationInFrames={HOLIDAY_FRAMES} width={1080} height={1920} fps={30} />
    </Folder>
  </>
);
