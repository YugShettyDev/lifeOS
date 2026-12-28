export function normalizeHex(hex: string, fallback = "#E2B05E"): string {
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
 * Generates 5 contribution intensity shades from any base HEX color + theme canvas/card color.
 * Index 0 = 0% (empty tile), 1 = 1-25%, 2 = 26-50%, 3 = 51-79%, 4 = 80-100%+ (solid base)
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
      mixHex(empty, "#000000", 0.045),
      mixHex(empty, base, 0.25),
      mixHex(empty, base, 0.48),
      mixHex(empty, base, 0.72),
      base,
    ];
  }
  return [
    mixHex(empty, "#FFFFFF", 0.03),
    mixHex(empty, base, 0.24),
    mixHex(empty, base, 0.46),
    mixHex(empty, base, 0.7),
    base,
  ];
}

export function getContrastText(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? "#111827" : "#F8F6F2";
}
