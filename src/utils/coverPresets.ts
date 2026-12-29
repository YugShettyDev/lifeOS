export interface CoverPreset {
  id: string;
  name: string;
  mode: "light" | "dark";
  seed: string;
  palette: string[];
  svgDataUrl: string;
}

function makeMeshSvg(bg: string, c1: string, c2: string, c3: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="g1" cx="22%" cy="28%" r="58%">
      <stop offset="0%" stop-color="${c1}" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="76%" cy="32%" r="60%">
      <stop offset="0%" stop-color="${c2}" stop-opacity="0.82"/>
      <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g3" cx="54%" cy="86%" r="55%">
      <stop offset="0%" stop-color="${c3}" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="${c3}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="420" fill="${bg}"/>
  <rect width="1200" height="420" fill="url(#g1)"/>
  <rect width="1200" height="420" fill="url(#g2)"/>
  <rect width="1200" height="420" fill="url(#g3)"/>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    id: "coastal-mist",
    name: "Coastal Mist",
    mode: "light",
    seed: "#4A7C9B",
    palette: ["#4A7C9B", "#8EB4C9", "#DCE8EF", "#2F5C75", "#D4B896"],
    svgDataUrl: makeMeshSvg("#E8EEF2", "#8FB4CA", "#D8C8B4", "#5F8FA8"),
  },
  {
    id: "kyoto-fog",
    name: "Kyoto Fog",
    mode: "light",
    seed: "#5C7F6B",
    palette: ["#5C7F6B", "#9FBAA8", "#E6EBE7", "#3A5A48", "#C8A986"],
    svgDataUrl: makeMeshSvg("#EDF0EC", "#9EC0AB", "#DFD3BE", "#6A8F7A"),
  },
  {
    id: "warm-sand",
    name: "Warm Sand",
    mode: "light",
    seed: "#C48B4B",
    palette: ["#C48B4B", "#DFBE96", "#F4ECE0", "#8A5F36", "#6B869E"],
    svgDataUrl: makeMeshSvg("#F5EFE6", "#E2B98A", "#C4D0DA", "#C98D5A"),
  },
  {
    id: "midnight-horizon",
    name: "Midnight Horizon",
    mode: "dark",
    seed: "#5A84C4",
    palette: ["#5A84C4", "#243B5E", "#0E1624", "#D8A85A", "#4C9C91"],
    svgDataUrl: makeMeshSvg("#0B111C", "#294D7A", "#1C5A68", "#8B6941"),
  },
  {
    id: "alpine-dusk",
    name: "Alpine Dusk",
    mode: "dark",
    seed: "#8E72C4",
    palette: ["#8E72C4", "#443666", "#13111C", "#D47A68", "#5080B0"],
    svgDataUrl: makeMeshSvg("#110F18", "#5A438A", "#8B4E5C", "#34597E"),
  },
  {
    id: "studio-brass",
    name: "Studio Brass",
    mode: "dark",
    seed: "#D4A359",
    palette: ["#D4A359", "#4C3E2A", "#101614", "#4CA67A", "#9B6A4A"],
    svgDataUrl: makeMeshSvg("#0E1412", "#6E5532", "#275847", "#483324"),
  },
];
