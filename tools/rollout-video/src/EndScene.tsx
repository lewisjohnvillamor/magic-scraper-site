import {
  AbsoluteFill,
  Interactive,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { BG, CLAMP, INK, Logo, OUT, SANS, SERIF, useV } from "./theme";

// Where to get it.
export const EndScene: React.FC = () => {
  const frame = useCurrentFrame();
  const V = useV();
  return (
    <AbsoluteFill
      name="End card"
      style={{
        backgroundColor: INK,
        color: BG,
        fontFamily: SANS,
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: V ? 360 : 270,
      }}
    >
      <Interactive.Div
        name="Logo"
        style={{
          opacity: interpolate(frame, [4, 16], [0, 1], CLAMP),
          scale: interpolate(frame, [4, 26], [0.6, 1], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        <Logo size={120} dark />
      </Interactive.Div>
      <Interactive.Div
        name="Name"
        style={{
          marginTop: 34,
          fontFamily: SERIF,
          fontSize: V ? 132 : 160,
          fontWeight: 600,
          letterSpacing: -3,
          lineHeight: 1,
          opacity: interpolate(frame, [14, 28], [0, 1], CLAMP),
          translate: interpolate(frame, [14, 36], ["0px 40px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        Magic Scraper
      </Interactive.Div>
      <Interactive.Div
        name="Line"
        style={{
          marginTop: 30,
          fontSize: V ? 60 : 80,
          fontWeight: 500,
          color: "#d9d2c3",
          opacity: interpolate(frame, [30, 44], [0, 1], CLAMP),
        }}
      >
        Now in Claude and ChatGPT.
      </Interactive.Div>
      <Interactive.Div
        name="Address"
        style={{
          marginTop: 44,
          background: BG,
          color: INK,
          borderRadius: 999,
          padding: V ? "22px 50px" : "26px 64px",
          fontSize: V ? 60 : 78,
          fontWeight: 700,
          opacity: interpolate(frame, [46, 58], [0, 1], CLAMP),
          scale: interpolate(frame, [46, 66], [0.85, 1], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        magicscraper.app
      </Interactive.Div>
      <Interactive.Div
        name="Small print"
        style={{
          position: "absolute",
          bottom: V ? 520 : 150,
          left: V ? 70 : 150,
          right: V ? 70 : 150,
          textAlign: "center",
          fontSize: V ? 37 : 44,
          lineHeight: 1.4,
          color: "#cfc7b6",
          opacity: interpolate(frame, [50, 62], [0, 1], CLAMP),
        }}
      >
        Needs Magic Scraper Pro, a one-time purchase.
        <br />
        Claude: any plan. ChatGPT: a paid plan.
      </Interactive.Div>
    </AbsoluteFill>
  );
};
