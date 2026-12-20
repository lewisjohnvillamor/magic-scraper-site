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
  MUTED,
  OK_BG,
  OK_INK,
  OUT,
  SANS,
  SERIF,
  Tick,
  WARM,
} from "./theme";

const STEPS = [
  ["1", "Paste", "one address into your chat"],
  ["2", "Continue", "on the page that opens"],
  ["3", "Allow", "in Magic Scraper"],
];

// Connecting a chat: three small steps, and no code to type.
export const ConnectScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      name="Connect"
      style={{ backgroundColor: BG, fontFamily: SANS, color: INK }}
    >
      <Interactive.Div
        name="Headline"
        style={{
          position: "absolute",
          top: 96,
          left: 150,
          right: 150,
          fontFamily: SERIF,
          fontSize: 150,
          fontWeight: 600,
          letterSpacing: -2,
          opacity: interpolate(frame, [0, 14], [0, 1], CLAMP),
          translate: interpolate(frame, [0, 20], ["0px 40px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        Connect it <span style={{ color: WARM }}>once.</span>
      </Interactive.Div>

      <div
        style={{
          position: "absolute",
          left: 150,
          right: 150,
          top: 340,
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 36,
        }}
      >
        {STEPS.map((s, i) => (
          <div
            key={s[0]}
            style={{
              background: "#fff",
              border: "2px solid #e0dbd0",
              borderRadius: 32,
              padding: "40px 40px 44px",
              height: 376,
              boxShadow: "0 30px 60px -40px rgba(20,18,15,.45)",
              opacity: interpolate(
                frame,
                [16 + i * 18, 28 + i * 18],
                [0, 1],
                CLAMP,
              ),
              translate: interpolate(
                frame,
                [16 + i * 18, 38 + i * 18],
                ["0px 60px", "0px 0px"],
                { ...CLAMP, easing: OUT },
              ),
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: 42,
                  background: INK,
                  color: BG,
                  fontSize: 46,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {s[0]}
              </div>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 36,
                  background: OK_BG,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: interpolate(
                    frame,
                    [70 + i * 12, 78 + i * 12],
                    [0, 1],
                    CLAMP,
                  ),
                  scale: interpolate(
                    frame,
                    [70 + i * 12, 84 + i * 12],
                    [0.4, 1],
                    { ...CLAMP, easing: OUT },
                  ),
                }}
              >
                <Tick size={46} color={OK_INK} />
              </div>
            </div>
            <div
              style={{
                marginTop: 30,
                fontFamily: SERIF,
                fontSize: 78,
                fontWeight: 600,
                lineHeight: 1.05,
              }}
            >
              {s[1]}
            </div>
            <div style={{ marginTop: 16, fontSize: 38, color: MUTED }}>
              {s[2]}
            </div>
          </div>
        ))}
      </div>

      <Interactive.Div
        name="No code"
        style={{
          position: "absolute",
          left: 150,
          right: 150,
          bottom: 118,
          textAlign: "center",
          fontSize: 78,
          lineHeight: 1.18,
          fontWeight: 600,
          opacity: interpolate(frame, [100, 114], [0, 1], CLAMP),
          translate: interpolate(frame, [100, 120], ["0px 30px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        No account to make.
        <br />
        No code to type in Chrome or Edge.
      </Interactive.Div>
    </AbsoluteFill>
  );
};
