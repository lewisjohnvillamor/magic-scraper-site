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
  OUT,
  SANS,
  SERIF,
  SUNK,
  Tick,
  useV,
  WARM,
} from "./theme";

// Made-up businesses, said to be so on screen.
const ROWS = [
  ["Fieldhouse Supply", "Leeds", "0113 555 0142", "hello@fieldhouse.example"],
  ["Aoyama Works", "Bristol", "0117 555 0118", "studio@aoyama.example"],
  ["Brock Forge", "Sheffield", "0114 555 0177", "orders@brockforge.example"],
  ["Mirren Ceramics", "Glasgow", "0141 555 0109", "shop@mirren.example"],
  ["Oakleaf Mill", "Norwich", "01603 555 0163", "team@oakleaf.example"],
];

// Each row's own page is opened, and its details land in new columns.
export const DrillScene: React.FC = () => {
  const frame = useCurrentFrame();
  const V = useV();
  return (
    <AbsoluteFill
      name="Drill-down"
      style={{ backgroundColor: BG, fontFamily: SANS, color: INK }}
    >
      <Interactive.Div
        name="Headline"
        style={{
          position: "absolute",
          top: V ? 380 : 96,
          left: V ? 80 : 150,
          right: V ? 80 : 150,
          fontFamily: SERIF,
          fontSize: V ? 100 : 150,
          fontWeight: 600,
          letterSpacing: -2,
          lineHeight: 1.05,
          opacity: interpolate(frame, [0, 14], [0, 1], CLAMP),
          translate: interpolate(frame, [0, 20], ["0px 40px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        Then it opens <span style={{ color: WARM }}>every row.</span>
      </Interactive.Div>

      <Interactive.Div
        name="Table"
        style={{
          position: "absolute",
          left: V ? 80 : 150,
          right: V ? 80 : 150,
          top: V ? 660 : 330,
          background: "#fff",
          border: "2px solid #e0dbd0",
          borderRadius: 32,
          overflow: "hidden",
          boxShadow: "0 30px 60px -40px rgba(20,18,15,.45)",
          opacity: interpolate(frame, [10, 24], [0, 1], CLAMP),
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: V ? "1.2fr 1fr 1.7fr" : "1.25fr 0.8fr 1.05fr 1.6fr",
            columnGap: V ? 14 : 0,
            background: SUNK,
            borderBottom: "2px solid #e0dbd0",
            fontSize: V ? 27 : 32,
            fontWeight: 700,
            padding: V ? "20px 24px" : "22px 36px",
          }}
        >
          <span>Business</span>
          {V ? null : <span>Town</span>}
          <span
            style={{
              color: WARM,
              opacity: interpolate(frame, [34, 46], [0, 1], CLAMP),
            }}
          >
            + Phone
          </span>
          <span
            style={{
              color: WARM,
              opacity: interpolate(frame, [34, 46], [0, 1], CLAMP),
            }}
          >
            + Email
          </span>
        </div>
        {ROWS.map((r, i) => (
          <div
            key={r[0]}
            style={{
              display: "grid",
              gridTemplateColumns: V ? "1.2fr 1fr 1.7fr" : "1.25fr 0.8fr 1.05fr 1.6fr",
            columnGap: V ? 14 : 0,
              alignItems: "center",
              padding: V ? "20px 24px" : "21px 36px",
              fontSize: V ? 27 : 36,
              borderBottom: i < ROWS.length - 1 ? "2px solid #f3efe7" : "none",
              background: interpolate(
                frame,
                [44 + i * 16, 52 + i * 16, 66 + i * 16],
                [0, 1, 0],
                CLAMP,
              )
                ? `rgba(248,235,227,${interpolate(
                    frame,
                    [44 + i * 16, 52 + i * 16, 66 + i * 16],
                    [0, 1, 0],
                    CLAMP,
                  )})`
                : "transparent",
            }}
          >
            <span style={{ fontWeight: 600 }}>{r[0]}</span>
            {V ? null : <span style={{ color: MUTED }}>{r[1]}</span>}
            <span
              style={{
                fontVariantNumeric: "tabular-nums",
                opacity: interpolate(
                  frame,
                  [50 + i * 16, 58 + i * 16],
                  [0, 1],
                  CLAMP,
                ),
              }}
            >
              {r[2]}
            </span>
            <span
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: interpolate(
                  frame,
                  [54 + i * 16, 62 + i * 16],
                  [0, 1],
                  CLAMP,
                ),
              }}
            >
              {r[3]}
              {V ? null : <Tick size={40} />}
            </span>
          </div>
        ))}
      </Interactive.Div>

      <Interactive.Div
        name="Footnote"
        style={{
          position: "absolute",
          left: V ? 80 : 150,
          right: V ? 80 : 150,
          bottom: V ? undefined : 92,
          top: V ? 1170 : undefined,
          flexDirection: V ? "column" : "row",
          gap: V ? 10 : 0,
          display: "flex",
          justifyContent: "space-between",
          fontSize: 34,
          color: MUTED,
          opacity: interpolate(frame, [40, 54], [0, 1], CLAMP),
        }}
      >
        <span>Phone, email, address: whatever each page shows.</span>
        <span>Sample data</span>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
