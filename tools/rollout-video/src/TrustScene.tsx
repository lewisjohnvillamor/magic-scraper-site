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
  OK_BG,
  OK_INK,
  OUT,
  SANS,
  SERIF,
  Tick,
  WARM,
} from "./theme";

const POINTS = [
  "Only reads. Never clicks or types.",
  "You approve each site.",
  "Rows are passed on, never kept.",
];

// Why it is safe to switch on.
export const TrustScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      name="Trust"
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
        Your browser. <span style={{ color: WARM }}>Your rules.</span>
      </Interactive.Div>

      <div
        style={{
          position: "absolute",
          left: 150,
          right: 150,
          top: 400,
          display: "flex",
          flexDirection: "column",
          gap: 52,
        }}
      >
        {POINTS.map((p, i) => (
          <div
            key={p}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 36,
              opacity: interpolate(
                frame,
                [18 + i * 20, 30 + i * 20],
                [0, 1],
                CLAMP,
              ),
              translate: interpolate(
                frame,
                [18 + i * 20, 40 + i * 20],
                ["-50px 0px", "0px 0px"],
                { ...CLAMP, easing: OUT },
              ),
            }}
          >
            <div
              style={{
                width: 112,
                height: 112,
                borderRadius: 56,
                background: OK_BG,
                border: "2px solid #cceadb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flex: "none",
              }}
            >
              <Tick size={64} color={OK_INK} />
            </div>
            <div style={{ fontSize: 88, fontWeight: 600, lineHeight: 1.1 }}>
              {p}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
