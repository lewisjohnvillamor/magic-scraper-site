import {
  AbsoluteFill,
  Interactive,
  interpolate,
  useCurrentFrame,
} from "remotion";
import {
  BG,
  CLAMP,
  INK,
  Logo,
  MUTED,
  OUT,
  SANS,
  SERIF,
  useV,
  WARM,
} from "./theme";

const WORDS = ["Ask", "your", "AI", "chat", "for", "the", "list."];

// The one thing to notice: the promise, word by word.
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const V = useV();
  return (
    <AbsoluteFill
      name="Hook"
      style={{
        backgroundColor: BG,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: SANS,
      }}
    >
      <Interactive.Div
        name="Brand"
        style={{
          position: "absolute",
          top: V ? 270 : 110,
          left: V ? 80 : 150,
          display: "flex",
          alignItems: "center",
          gap: 26,
          opacity: interpolate(frame, [0, 14], [0, 1], CLAMP),
        }}
      >
        <Logo size={84} />
        <div
          style={{
            fontFamily: SERIF,
            fontSize: 58,
            fontWeight: 600,
            color: INK,
          }}
        >
          Magic Scraper
        </div>
      </Interactive.Div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: V ? "0 32px" : "0 44px",
          width: V ? 920 : 1560,
          fontFamily: SERIF,
          fontSize: V ? 150 : 184,
          fontWeight: 600,
          lineHeight: 1.08,
          color: INK,
          letterSpacing: -3,
        }}
      >
        {WORDS.map((w, i) => [
          <span
            key={w}
            style={{
              display: "inline-block",
              color: i >= 2 && i <= 3 ? WARM : INK,
              opacity: interpolate(
                frame,
                [8 + i * 5, 20 + i * 5],
                [0, 1],
                CLAMP,
              ),
              translate: interpolate(
                frame,
                [8 + i * 5, 26 + i * 5],
                ["0px 70px", "0px 0px"],
                { ...CLAMP, easing: OUT },
              ),
            }}
          >
            {w}
          </span>,
          // the tall frame: one line each for "Ask your", "AI chat", "for the list."
          V && (i === 1 || i === 3) ? (
            <span key={w + "-br"} style={{ flexBasis: "100%", height: 0 }} />
          ) : null,
        ])}
      </div>

      <Interactive.Div
        name="Subline"
        style={{
          marginTop: 56,
          width: V ? 860 : undefined,
          textAlign: "center",
          lineHeight: 1.2,
          fontSize: V ? 58 : 80,
          fontWeight: 500,
          color: MUTED,
          opacity: interpolate(frame, [52, 66], [0, 1], CLAMP),
          translate: interpolate(frame, [52, 72], ["0px 30px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        Magic Scraper reads it, in your own browser.
      </Interactive.Div>
    </AbsoluteFill>
  );
};
