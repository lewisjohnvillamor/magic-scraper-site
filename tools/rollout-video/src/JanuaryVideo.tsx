import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { drawJanuary, H, JANUARY_FRAMES, loadPictures, W } from "./january";
import "./theme"; // loads the typefaces

export { JANUARY_FRAMES };

/* For watching it in the Studio. The film itself is made by
   tools/render-january.mjs, which saves the canvas directly: in a long render
   the browser's screenshots lost pieces of the picture. */
export const JanuaryVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [hold] = useState(() => delayRender("Loading the screens"));
  useEffect(() => {
    loadPictures(staticFile).then(() => setReady(true)).catch(cancelRender);
  }, []);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!ready || !c) return;
    drawJanuary(c, frame);
    continueRender(hold);
  }, [frame, hold, ready]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} />
      <Audio name="Music" src={staticFile("january.mp3")} />
    </AbsoluteFill>
  );
};
