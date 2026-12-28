import type { ThemeColors } from "../types";

export type HarmonyMode = "calm" | "analogous" | "complementary" | "vibrant";

export interface HSV {
  h: number; // 0..360
  s: number; // 0..100
  v: number; // 0..100
}

export interface HSL {
  h: number; // 0..360
  s: number; // 0..100
  l: number; // 0..100
}

export interface OKLCH {
  l: number; // 0..1
  c: number; // 0..0.4
  h: number; // 0..360
}

export function normalizeHex(hex: string, fallback = "#3B6EF5"): string {
  const cleaned = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned
      .split("")
      .map((c) => c + c)
      .join("")
      .toUpperCase()}`;
  }
  return fallback;
}

export function isValidHex(hex: string): boolean {
  return /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex.trim());
}

export function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex);
  const raw = norm.slice(1);
  return [
    parseInt(raw.slice(0, 2), 16),
    parseInt(raw.slice(2, 4), 16),
    parseInt(raw.slice(4, 6), 16),
  ];
}

export function hexToRgbTriplet(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function rgbToHsv(r: number, g: number, b: number): HSV {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return { h, s, v };
}

export function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const hh = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const vn = Math.max(0, Math.min(100, v)) / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = vn - c;

  let rn = 0;
  let gn = 0;
  let bn = 0;
  if (hh < 60) [rn, gn, bn] = [c, x, 0];
  else if (hh < 120) [rn, gn, bn] = [x, c, 0];
  else if (hh < 180) [rn, gn, bn] = [0, c, x];
  else if (hh < 240) [rn, gn, bn] = [0, x, c];
  else if (hh < 300) [rn, gn, bn] = [x, 0, c];
  else [rn, gn, bn] = [c, 0, x];

  return [
    Math.round((rn + m) * 255),
    Math.round((gn + m) * 255),
    Math.round((bn + m) * 255),
  ];
}

export function hexToHsv(hex: string): HSV {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHsv(r, g, b);
}

export function hsvToHex(hsv: HSV): string {
  const [r, g, b] = hsvToRgb(hsv.h, hsv.s, hsv.v);
  return rgbToHex(r, g, b);
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l: l * 100 };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (max === rn) h = ((gn - bn) / d) % 6;
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return { h, s: s * 100, l: l * 100 };
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hh = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ln - c / 2;

  let rn = 0;
  let gn = 0;
  let bn = 0;
  if (hh < 60) [rn, gn, bn] = [c, x, 0];
  else if (hh < 120) [rn, gn, bn] = [x, c, 0];
  else if (hh < 180) [rn, gn, bn] = [0, c, x];
  else if (hh < 240) [rn, gn, bn] = [0, x, c];
  else if (hh < 300) [rn, gn, bn] = [x, 0, c];
  else [rn, gn, bn] = [c, 0, x];

  return [
    Math.round((rn + m) * 255),
    Math.round((gn + m) * 255),
    Math.round((bn + m) * 255),
  ];
}

export function hexToHsl(hex: string): HSL {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHsl(r, g, b);
}

export function hslToHex(h: number, s: number, l: number): string {
  const [r, g, b] = hslToRgb(h, s, l);
  return rgbToHex(r, g, b);
}

// Perceptual sRGB <-> Oklab <-> OKLCH conversions for true uniform full-spectrum palettes
function srgbToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  const clamped = Math.max(0, Math.min(1, c));
  const v = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(v * 255);
}

export function hexToOklch(hex: string): OKLCH {
  const [r, g, b] = hexToRgb(hex);
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l_ = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m_ = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s_ = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const lRoot = Math.cbrt(l_);
  const mRoot = Math.cbrt(m_);
  const sRoot = Math.cbrt(s_);

  const L = 0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot;
  const a = 1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot;
  const bk = 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot;

  const C = Math.hypot(a, bk);
  let H = (Math.atan2(bk, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return {
    l: Math.max(0, Math.min(1, L)),
    c: Math.max(0, C),
    h: Number.isNaN(H) ? 0 : H,
  };
}

export function oklchToHex(l: number, c: number, h: number): string {
  const L = Math.max(0, Math.min(1, l));
  const C = Math.max(0, Math.min(0.4, c));
  const rad = (((h % 360) + 360) % 360) * (Math.PI / 180);
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);

  const lRoot = L + 0.3963377774 * a + 0.2158037573 * b;
  const mRoot = L - 0.1055613458 * a - 0.0638541728 * b;
  const sRoot = L - 0.0894841775 * a - 1.291485548 * b;

  const l_ = lRoot * lRoot * lRoot;
  const m_ = mRoot * mRoot * mRoot;
  const s_ = sRoot * sRoot * sRoot;

  const lr = +4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  const lg = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  const lb = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;

  return rgbToHex(linearToSrgb(lr), linearToSrgb(lg), linearToSrgb(lb));
}

export function mixHex(hexA: string, hexB: string, ratioB: number): string {
  const t = Math.max(0, Math.min(1, ratioB));
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

/**
 * Generates 5 contribution intensity shades from ANY user-chosen base color.
 */
export function generateHeatmapShades(
  baseHex: string,
  emptyTileHex: string,
  isLightMode: boolean
): [string, string, string, string, string] {
  const base = normalizeHex(baseHex);
  const empty = normalizeHex(emptyTileHex);
  if (isLightMode) {
    return [
      mixHex(empty, "#000000", 0.05),
      mixHex(empty, base, 0.24),
      mixHex(empty, base, 0.48),
      mixHex(empty, base, 0.74),
      base,
    ];
  }
  return [
    mixHex(empty, "#FFFFFF", 0.04),
    mixHex(empty, base, 0.26),
    mixHex(empty, base, 0.49),
    mixHex(empty, base, 0.74),
    base,
  ];
}

export function getContrastText(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? "#141416" : "#F8F8FA";
}

/**
 * Generates an Apple-grade, perceptually balanced ThemeColors palette from ANY
 * single seed color across the full OKLCH spectrum.
 */
export function generatePaletteFromSeed(
  seedHex: string,
  mode: "light" | "dark",
  harmony: HarmonyMode = "calm"
): ThemeColors {
  const ok = hexToOklch(seedHex);
  const h = ok.h;
  const seedChroma = Math.min(0.24, Math.max(0.05, ok.c));

  const secShift =
    harmony === "complementary" ? 180 : harmony === "analogous" ? 38 : harmony === "vibrant" ? 65 : 135;
  const clayShift =
    harmony === "complementary" ? -35 : harmony === "analogous" ? -32 : harmony === "vibrant" ? -55 : -145;

  const tintScale = harmony === "vibrant" ? 1.7 : harmony === "calm" ? 0.65 : 1.05;
  const accentBoost = harmony === "vibrant" ? 1.25 : 1.0;

  if (mode === "light") {
    const canvas = oklchToHex(0.968, Math.min(0.014, seedChroma * 0.08 * tintScale), h);
    const card = oklchToHex(0.996, Math.min(0.004, seedChroma * 0.025 * tintScale), h);
    const elevated = oklchToHex(0.942, Math.min(0.016, seedChroma * 0.1 * tintScale), h);
    const border = oklchToHex(0.885, Math.min(0.018, seedChroma * 0.11 * tintScale), h);
    const text = oklchToHex(0.22, Math.min(0.018, seedChroma * 0.09), h);
    const muted = oklchToHex(0.51, Math.min(0.022, seedChroma * 0.12), h);
    const accent = oklchToHex(
      Math.max(0.45, Math.min(0.66, ok.l)),
      Math.min(0.24, Math.max(0.09, seedChroma * accentBoost)),
      h
    );
    const secondary = oklchToHex(
      0.55,
      Math.min(0.16, Math.max(0.07, seedChroma * 0.72)),
      (h + secShift) % 360
    );
    const clay = oklchToHex(
      0.58,
      Math.min(0.16, Math.max(0.08, seedChroma * 0.75)),
      (h + clayShift + 360) % 360
    );
    return {
      canvas,
      card,
      elevated,
      border,
      text,
      muted,
      accent,
      secondary,
      clay,
      success: "#2F8A61",
      danger: "#D04444",
    };
  }

  // Dark mode — deep calm obsidian subtly tinted by the seed hue
  const canvas = oklchToHex(0.175, Math.min(0.024, seedChroma * 0.12 * tintScale), h);
  const card = oklchToHex(0.222, Math.min(0.028, seedChroma * 0.14 * tintScale), h);
  const elevated = oklchToHex(0.268, Math.min(0.032, seedChroma * 0.16 * tintScale), h);
  const border = oklchToHex(0.325, Math.min(0.03, seedChroma * 0.15 * tintScale), h);
  const text = oklchToHex(0.945, Math.min(0.012, seedChroma * 0.05), h);
  const muted = oklchToHex(0.69, Math.min(0.022, seedChroma * 0.1), h);
  const accent = oklchToHex(
    Math.max(0.64, Math.min(0.8, ok.l)),
    Math.min(0.22, Math.max(0.09, seedChroma * accentBoost)),
    h
  );
  const secondary = oklchToHex(
    0.66,
    Math.min(0.15, Math.max(0.07, seedChroma * 0.7)),
    (h + secShift) % 360
  );
  const clay = oklchToHex(
    0.68,
    Math.min(0.16, Math.max(0.08, seedChroma * 0.72)),
    (h + clayShift + 360) % 360
  );
  return {
    canvas,
    card,
    elevated,
    border,
    text,
    muted,
    accent,
    secondary,
    clay,
    success: "#3FB27F",
    danger: "#E05A5A",
  };
}
