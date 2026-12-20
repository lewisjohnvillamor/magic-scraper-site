import {
  AbsoluteFill,
  Interactive,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { BG, CLAMP, INK, Logo, OUT, SANS, SERIF } from "./theme";

// Where to get it.
export const EndScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      name="End card"
      style={{
        backgroundColor: INK,
        color: BG,
        fontFamily: SANS,
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 170,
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
        <Logo size={140} dark />
      </Interactive.Div>
      <Interactive.Div
        name="Name"
        style={{
          marginTop: 34,
          fontFamily: SERIF,
          fontSize: 168,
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
          fontSize: 80,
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
          padding: "26px 64px",
          fontSize: 78,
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
          bottom: 78,
          left: 150,
          right: 150,
          textAlign: "center",
          fontSize: 44,
          lineHeight: 1.4,
          color: "#cfc7b6",
          opacity: interpolate(frame, [50, 62], [0, 1], CLAMP),
        }}
      >
        Free extension. Chat websites needs Magic Scraper Pro (one payment).
        <br />
        In ChatGPT, custom connectors need a Business or Enterprise plan.
      </Interactive.Div>
    </AbsoluteFill>
  );
};
