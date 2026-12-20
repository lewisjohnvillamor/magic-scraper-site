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
  LINE,
  Logo,
  MUTED,
  OK_BG,
  OK_INK,
  OUT,
  SANS,
  SERIF,
  SUNK,
  useV,
  WARM,
} from "./theme";

const ASK =
  "Is Magic Scraper connected? Then read the list on https://magicscraper.app/demo/catalogue, every page, and give me a table.";

// Rows from Magic Scraper's own practice page (magicscraper.app/demo/catalogue).
const PRODUCTS = [
  ["Cast Iron Mug Set, Oat", "Fieldhouse", "$239.00"],
  ["Wool Skillet, Large", "Aoyama Works", "$139.00"],
  ["Walnut Side Table, Large", "Tessa Ruiz Studio", "$64.00"],
  ["Wool Bowl, Clay", "Aoyama Works", "$55.00"],
  ["Slate Vase, Ink", "Brock Forge", "$386.00"],
  ["Oak Jug, Small", "Mirren Ceramics", "$426.00"],
];

// A chat asks on the left; the browser on the right does the reading.
export const ChatReadsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const V = useV();
  // The tall frame has room for two rows of the page, not three.
  const shown = V ? PRODUCTS.slice(0, 4) : PRODUCTS;
  const typed = ASK.slice(
    0,
    Math.round(interpolate(frame, [20, 84], [0, ASK.length], CLAMP)),
  );
  const rows = Math.round(
    interpolate(frame, [104, 188], [0, 54], { ...CLAMP, easing: OUT }),
  );
  const page = Math.min(6, 1 + Math.floor(rows / 9.01));
  const scan = interpolate((frame - 104) % 28, [0, 28], [0, 1], CLAMP);
  const reading = frame >= 104 && frame < 192;

  return (
    <AbsoluteFill
      name="Chat reads"
      style={{ backgroundColor: BG, fontFamily: SANS, color: INK }}
    >
      <Interactive.Div
        name="Headline"
        style={{
          position: "absolute",
          top: V ? 250 : 96,
          left: V ? 80 : 150,
          right: V ? 80 : 150,
          fontFamily: SERIF,
          fontSize: V ? 104 : 150,
          fontWeight: 600,
          letterSpacing: -2,
          opacity: interpolate(frame, [0, 14], [0, 1], CLAMP),
          translate: interpolate(frame, [0, 20], ["0px 40px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        You chat. <span style={{ color: WARM }}>It reads.</span>
      </Interactive.Div>

      {/* the chat */}
      <Interactive.Div
        name="Chat"
        style={{
          position: "absolute",
          left: V ? 80 : 150,
          top: V ? 410 : 330,
          width: V ? 920 : 720,
          height: V ? 600 : 640,
          background: "#fff",
          border: "2px solid #e0dbd0",
          borderRadius: 32,
          padding: 36,
          boxShadow: "0 30px 60px -40px rgba(20,18,15,.45)",
          opacity: interpolate(frame, [8, 22], [0, 1], CLAMP),
          translate: interpolate(frame, [8, 30], ["-60px 0px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        <div
          style={{
            fontSize: 30,
            fontWeight: 600,
            color: MUTED,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          Your AI chat
        </div>
        <div
          style={{
            marginTop: 26,
            marginLeft: 0,
            background: INK,
            color: BG,
            borderRadius: "28px 28px 6px 28px",
            padding: "22px 28px",
            fontSize: V ? 33 : 28,
            lineHeight: 1.36,
            minHeight: V ? 180 : 196,
            overflowWrap: "break-word",
            opacity: frame >= 20 ? 1 : 0,
          }}
        >
          {typed}
          <span style={{ opacity: frame < 90 && frame % 16 < 9 ? 1 : 0 }}>
            |
          </span>
        </div>

        <div
          style={{
            marginTop: 26,
            display: "flex",
            alignItems: "center",
            gap: 18,
            background: SUNK,
            borderRadius: 999,
            padding: "16px 26px",
            width: "fit-content",
            fontSize: 32,
            fontWeight: 500,
            opacity: interpolate(frame, [92, 102], [0, 1], CLAMP),
          }}
        >
          <Logo size={44} />
          {frame < 192 ? "Reading in your browser" : "Done"}
          {frame < 192 ? (
            <span style={{ letterSpacing: 4, color: MUTED }}>
              {".".repeat(1 + (Math.floor(frame / 8) % 3))}
            </span>
          ) : null}
        </div>

        <div
          style={{
            marginTop: 24,
            marginRight: 40,
            background: OK_BG,
            border: "2px solid #cceadb",
            borderRadius: "28px 28px 28px 6px",
            padding: "22px 28px",
            opacity: interpolate(frame, [196, 210], [0, 1], CLAMP),
            translate: interpolate(
              frame,
              [196, 218],
              ["0px 30px", "0px 0px"],
              { ...CLAMP, easing: OUT },
            ),
          }}
        >
          <div style={{ fontSize: 38, fontWeight: 700, color: OK_INK }}>
            54 products, 6 pages
          </div>
          {PRODUCTS.slice(0, 1).map((p) => (
            <div
              key={p[0]}
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 30,
                marginTop: 12,
                color: INK,
              }}
            >
              <span>{p[0]}</span>
              <span style={{ fontWeight: 600 }}>{p[2]}</span>
            </div>
          ))}
        </div>
      </Interactive.Div>

      {/* the browser */}
      <Interactive.Div
        name="Browser"
        style={{
          position: "absolute",
          left: V ? 80 : 930,
          top: V ? 1035 : 330,
          width: V ? 920 : 840,
          height: V ? 470 : 640,
          background: "#fff",
          border: "2px solid #e0dbd0",
          borderRadius: 32,
          overflow: "hidden",
          boxShadow: "0 30px 60px -40px rgba(20,18,15,.45)",
          opacity: interpolate(frame, [14, 28], [0, 1], CLAMP),
          translate: interpolate(frame, [14, 36], ["60px 0px", "0px 0px"], {
            ...CLAMP,
            easing: OUT,
          }),
        }}
      >
        <div
          style={{
            height: 78,
            background: SUNK,
            borderBottom: "2px solid #e0dbd0",
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "0 26px",
          }}
        >
          {[0, 1, 2].map((d) => (
            <div
              key={d}
              style={{
                width: 18,
                height: 18,
                borderRadius: 9,
                background: LINE,
              }}
            />
          ))}
          <div
            style={{
              marginLeft: 16,
              flex: 1,
              background: "#fff",
              borderRadius: 999,
              padding: "10px 24px",
              fontSize: 26,
              color: MUTED,
            }}
          >
            magicscraper.app/demo/catalogue
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            padding: 24,
          }}
        >
          {shown.map((p, i) => (
            <div
              key={p[0]}
              style={{
                border: "2px solid",
                borderColor:
                  reading && Math.floor(scan * shown.length) === i ? WARM : LINE,
                background:
                  reading && Math.floor(scan * shown.length) === i ? "#f8ebe3" : "#fff",
                borderRadius: 18,
                padding: "18px 22px",
              }}
            >
              <div style={{ fontSize: 28, fontWeight: 600 }}>{p[0]}</div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 8,
                  fontSize: 25,
                  color: MUTED,
                }}
              >
                <span>{p[1]}</span>
                <span style={{ color: INK, fontWeight: 600 }}>{p[2]}</span>
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            left: 24,
            right: 24,
            bottom: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: INK,
            color: BG,
            borderRadius: 20,
            padding: "18px 26px",
            opacity: interpolate(frame, [96, 108], [0, 1], CLAMP),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Logo size={48} dark />
            <span style={{ fontSize: 32, fontWeight: 600 }}>Magic Scraper</span>
          </div>
          <span
            style={{
              fontSize: 36,
              fontWeight: 700,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {rows} rows · page {frame < 104 ? 1 : page} of 6
          </span>
        </div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
