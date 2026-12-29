import { hexToOklch, rgbToHex } from "./color";

/**
 * Resizes and compresses a user-selected image file locally on an offscreen canvas
 * so backups and lifeos-data.json stay crisp, lightweight (~60-140 KB), and 100% offline.
 */
export async function compressCoverImage(
  file: File,
  maxWidth = 1280,
  maxHeight = 520,
  quality = 0.78
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(objectUrl);
    const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const webp = canvas.toDataURL("image/webp", quality);
    if (webp.startsWith("data:image/webp")) return webp;
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image"));
    img.src = src;
  });
}

function colorDistance(a: [number, number, number], b: [number, number, number]): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Extracts 6 visually distinct dominant color swatches from an image data URL
 * using bucketed quantization + perceptual chroma ranking. 100% local, zero deps.
 */
export async function extractPaletteFromImage(
  dataUrl: string,
  count = 6
): Promise<{ swatches: string[]; bestSeed: string }> {
  const img = await loadHtmlImage(dataUrl);
  const sampleW = 64;
  const sampleH = 40;
  const canvas = document.createElement("canvas");
  canvas.width = sampleW;
  canvas.height = sampleH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { swatches: [], bestSeed: "#3A6EA5" };
  ctx.drawImage(img, 0, 0, sampleW, sampleH);

  const pixels = ctx.getImageData(0, 0, sampleW, sampleH).data;
  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();

  for (let i = 0; i < pixels.length; i += 4) {
    const a = pixels[i + 3];
    if (a < 180) continue;
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];

    // Quantize to 24-step buckets for crisp dominant clusters
    const qr = Math.round(r / 24) * 24;
    const qg = Math.round(g / 24) * 24;
    const qb = Math.round(b / 24) * 24;
    const key = `${qr},${qg},${qb}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.r += r;
      existing.g += g;
      existing.b += b;
      existing.n += 1;
    } else {
      buckets.set(key, { r, g, b, n: 1 });
    }
  }

  const ranked = [...buckets.values()]
    .map((b) => {
      const avg: [number, number, number] = [b.r / b.n, b.g / b.n, b.b / b.n];
      const hex = rgbToHex(avg[0], avg[1], avg[2]);
      const ok = hexToOklch(hex);
      // Prefer balanced mid-tone saturated colors for harmonious UI accents
      const midtoneBoost = 1 - Math.abs(ok.l - 0.56) * 0.85;
      const seedScore = b.n * (0.35 + ok.c * 4.5) * Math.max(0.25, midtoneBoost);
      return { avg, hex, count: b.n, chroma: ok.c, light: ok.l, seedScore };
    })
    .sort((a, b) => b.count - a.count);

  const chosen: typeof ranked = [];
  for (const cand of ranked) {
    if (chosen.length >= count) break;
    if (chosen.every((c) => colorDistance(c.avg, cand.avg) > 46)) {
      chosen.push(cand);
    }
  }

  // Fallback fill if image is nearly monochrome
  if (chosen.length < count) {
    for (const cand of ranked) {
      if (chosen.length >= count) break;
      if (!chosen.some((c) => c.hex === cand.hex)) {
        chosen.push(cand);
      }
    }
  }

  const bestSeedCandidate = [...ranked].sort((a, b) => b.seedScore - a.seedScore)[0];
  const swatches = chosen.map((c) => c.hex);
  const bestSeed = bestSeedCandidate?.hex ?? swatches[0] ?? "#3A6EA5";

  return { swatches, bestSeed };
}
