import { loadFont } from "@remotion/fonts";
import { Easing, staticFile, useVideoConfig } from "remotion";

// Magic Scraper's own colours and typefaces (the extension's popup.css).
export const INK = "#17150f";
export const MUTED = "#5d574a";
export const LINE = "#e0dbd0";
export const BG = "#faf8f4";
export const SUNK = "#f3efe7";
export const WARM = "#b4491f";
export const WARM_TINT = "#f8ebe3";
export const OK_BG = "#eef9f2";
export const OK_INK = "#17703f";
export const SERIF = "Fraunces";
export const SANS = "Archivo";

await Promise.all([
  loadFont({
    family: SERIF,
    url: staticFile("fraunces-var.woff2"),
    weight: "100 900",
  }),
  loadFont({
    family: SANS,
    url: staticFile("archivo-var.woff2"),
    weight: "100 900",
  }),
]);

// True in the tall (9:16) version, for TikTok, Reels and Shorts.
export const useV = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};

export const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);

// The wand and sparkle of the toolbar icon.
export const Logo: React.FC<{ size: number; dark?: boolean }> = ({
  size,
  dark,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.22,
      background: dark ? BG : INK,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flex: "none",
    }}
  >
    <svg
      viewBox="0 0 24 24"
      width={size * 0.62}
      height={size * 0.62}
      fill="none"
      stroke={dark ? INK : BG}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 20 L14 10" />
      <path d="M18 3 v5 M15.5 5.5 h5" />
    </svg>
  </div>
);

export const Tick: React.FC<{ size: number; color?: string }> = ({
  size,
  color,
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke={color || OK_INK}
    strokeWidth={3}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 12.5 l4.5 4.5 L19 7.5" />
  </svg>
);
