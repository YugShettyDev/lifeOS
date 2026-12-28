import React, { useEffect, useRef, useState } from "react";
import {
  hexToHsl,
  hexToHsv,
  hexToOklch,
  hexToRgb,
  hslToHex,
  hsvToHex,
  isValidHex,
  normalizeHex,
  oklchToHex,
  rgbToHex,
  type HSV,
} from "../../utils/color";

type FormatTab = "HEX" | "OKLCH" | "HSL" | "RGB";

interface SpectrumPickerProps {
  value: string;
  onChange: (hex: string) => void;
  compact?: boolean;
}

const FORMAT_TABS: FormatTab[] = ["HEX", "OKLCH", "HSL", "RGB"];

export function SpectrumPicker({ value, onChange, compact = false }: SpectrumPickerProps) {
  const norm = normalizeHex(value);
  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(norm));
  const [format, setFormat] = useState<FormatTab>("HEX");
  const [hexDraft, setHexDraft] = useState(norm);
  const padRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const internalUpdateRef = useRef(false);

  // Sync external color changes into HSV without losing hue on grayscale
  useEffect(() => {
    if (internalUpdateRef.current) {
      internalUpdateRef.current = false;
      return;
    }
    const nextNorm = normalizeHex(value);
    const nextHsv = hexToHsv(nextNorm);
    setHsv((prev) => ({
      h: nextHsv.s < 1 ? prev.h : nextHsv.h,
      s: nextHsv.s,
      v: nextHsv.v,
    }));
    setHexDraft(nextNorm);
  }, [value]);

  const emitHsv = (next: HSV) => {
    internalUpdateRef.current = true;
    setHsv(next);
    const hex = hsvToHex(next);
    setHexDraft(hex);
    onChange(hex);
  };

  const emitHex = (hex: string) => {
    const clean = normalizeHex(hex);
    internalUpdateRef.current = true;
    const nextHsv = hexToHsv(clean);
    setHsv((prev) => ({
      h: nextHsv.s < 1 ? prev.h : nextHsv.h,
      s: nextHsv.s,
      v: nextHsv.v,
    }));
    setHexDraft(clean);
    onChange(clean);
  };

  const updateFromPadEvent = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const s = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const v = Math.max(0, Math.min(100, (1 - (clientY - rect.top) / rect.height) * 100));
    emitHsv({ h: hsv.h, s, v });
  };

  const updateFromHueEvent = (clientX: number) => {
    const el = hueRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const h = Math.max(0, Math.min(359.9, ((clientX - rect.left) / rect.width) * 360));
    emitHsv({ h, s: hsv.s, v: hsv.v });
  };

  const bindDrag = (
    e: React.PointerEvent<HTMLDivElement>,
    cb: (x: number, y: number) => void
  ) => {
    e.preventDefault();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    cb(e.clientX, e.clientY);

    const onMove = (ev: PointerEvent) => cb(ev.clientX, ev.clientY);
    const onUp = () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerup", onUp);
      target.removeEventListener("pointercancel", onUp);
    };
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerup", onUp);
    target.addEventListener("pointercancel", onUp);
  };

  const rgb = hexToRgb(norm);
  const hsl = hexToHsl(norm);
  const oklch = hexToOklch(norm);
  const pureHue = hsvToHex({ h: hsv.h, s: 100, v: 100 });

  return (
    <div className="flex flex-col gap-3 select-none">
      {/* 2D Full-Spectrum Saturation × Brightness Canvas */}
      <div
        ref={padRef}
        onPointerDown={(e) => bindDrag(e, updateFromPadEvent)}
        className={`relative w-full cursor-crosshair overflow-hidden rounded-2xl shadow-inner ${
          compact ? "h-36" : "h-44"
        }`}
        style={{
          backgroundColor: pureHue,
          backgroundImage:
            "linear-gradient(to top, #000000, rgba(0,0,0,0)), linear-gradient(to right, #FFFFFF, rgba(255,255,255,0))",
          touchAction: "none",
        }}
      >
        <span
          className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.45),0_4px_12px_rgba(0,0,0,0.35)]"
          style={{
            left: `${hsv.s}%`,
            top: `${100 - hsv.v}%`,
            backgroundColor: norm,
          }}
        />
      </div>

      {/* 360° Continuous Hue Bar + Active Swatch */}
      <div className="flex items-center gap-2.5">
        <div
          className="h-8 w-8 shrink-0 rounded-xl shadow-inner ring-1 ring-borderline/60"
          style={{ backgroundColor: norm }}
        />
        <div
          ref={hueRef}
          onPointerDown={(e) => bindDrag(e, (x) => updateFromHueEvent(x))}
          className="relative h-4 flex-1 cursor-ew-resize rounded-full shadow-inner"
          style={{
            background:
              "linear-gradient(to right, #FF0000, #FFFF00, #00FF00, #00FFFF, #0000FF, #FF00FF, #FF0000)",
            touchAction: "none",
          }}
        >
          <span
            className="pointer-events-none absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
            style={{
              left: `${(hsv.h / 360) * 100}%`,
              backgroundColor: pureHue,
            }}
          />
        </div>
      </div>

      {/* Format Tabs (HEX / OKLCH / HSL / RGB) */}
      <div className="flex items-center gap-1 rounded-xl bg-elevated/80 p-1">
        {FORMAT_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFormat(tab)}
            className={`flex-1 rounded-lg py-1 font-mono text-[10px] font-semibold tracking-wider transition ${
              format === tab
                ? "bg-card text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Precision Channel Inputs */}
      {format === "HEX" && (
        <div className="flex items-center gap-2 rounded-xl bg-elevated/70 px-3 py-2 ring-1 ring-borderline/50">
          <span className="font-mono text-[11px] font-semibold text-muted">#</span>
          <input
            value={hexDraft.replace(/^#/, "")}
            onChange={(e) => {
              const raw = e.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
              setHexDraft(`#${raw}`);
              if (isValidHex(raw) && (raw.length === 3 || raw.length === 6)) {
                emitHex(`#${raw}`);
              }
            }}
            onBlur={() => setHexDraft(norm)}
            spellCheck={false}
            className="w-full bg-transparent font-mono text-xs font-semibold uppercase tracking-wider text-ink outline-none"
          />
        </div>
      )}

      {format === "OKLCH" && (
        <div className="grid grid-cols-3 gap-2">
          <label className="flex flex-col gap-0.5 rounded-xl bg-elevated/70 px-2.5 py-1.5 ring-1 ring-borderline/50">
            <span className="font-mono text-[9px] text-muted">L (0–1)</span>
            <input
              type="number"
              min={0}
              max={1}
              step={0.01}
              value={Number(oklch.l.toFixed(2))}
              onChange={(e) => emitHex(oklchToHex(Number(e.target.value), oklch.c, oklch.h))}
              className="bg-transparent font-mono text-xs font-semibold text-ink outline-none"
            />
          </label>
          <label className="flex flex-col gap-0.5 rounded-xl bg-elevated/70 px-2.5 py-1.5 ring-1 ring-borderline/50">
            <span className="font-mono text-[9px] text-muted">C (0–0.4)</span>
            <input
              type="number"
              min={0}
              max={0.4}
              step={0.01}
              value={Number(oklch.c.toFixed(2))}
              onChange={(e) => emitHex(oklchToHex(oklch.l, Number(e.target.value), oklch.h))}
              className="bg-transparent font-mono text-xs font-semibold text-ink outline-none"
            />
          </label>
          <label className="flex flex-col gap-0.5 rounded-xl bg-elevated/70 px-2.5 py-1.5 ring-1 ring-borderline/50">
            <span className="font-mono text-[9px] text-muted">H (0–360)</span>
            <input
              type="number"
              min={0}
              max={360}
              step={1}
              value={Math.round(oklch.h)}
              onChange={(e) => emitHex(oklchToHex(oklch.l, oklch.c, Number(e.target.value)))}
              className="bg-transparent font-mono text-xs font-semibold text-ink outline-none"
            />
          </label>
        </div>
      )}

      {format === "HSL" && (
        <div className="grid grid-cols-3 gap-2">
          <label className="flex flex-col gap-0.5 rounded-xl bg-elevated/70 px-2.5 py-1.5 ring-1 ring-borderline/50">
            <span className="font-mono text-[9px] text-muted">H</span>
            <input
              type="number"
              min={0}
              max={360}
              value={Math.round(hsl.h)}
              onChange={(e) => emitHex(hslToHex(Number(e.target.value), hsl.s, hsl.l))}
              className="bg-transparent font-mono text-xs font-semibold text-ink outline-none"
            />
          </label>
          <label className="flex flex-col gap-0.5 rounded-xl bg-elevated/70 px-2.5 py-1.5 ring-1 ring-borderline/50">
            <span className="font-mono text-[9px] text-muted">S %</span>
            <input
              type="number"
              min={0}
              max={100}
              value={Math.round(hsl.s)}
              onChange={(e) => emitHex(hslToHex(hsl.h, Number(e.target.value), hsl.l))}
              className="bg-transparent font-mono text-xs font-semibold text-ink outline-none"
            />
          </label>
          <label className="flex flex-col gap-0.5 rounded-xl bg-elevated/70 px-2.5 py-1.5 ring-1 ring-borderline/50">
            <span className="font-mono text-[9px] text-muted">L %</span>
            <input
              type="number"
              min={0}
              max={100}
              value={Math.round(hsl.l)}
              onChange={(e) => emitHex(hslToHex(hsl.h, hsl.s, Number(e.target.value)))}
              className="bg-transparent font-mono text-xs font-semibold text-ink outline-none"
            />
          </label>
        </div>
      )}

      {format === "RGB" && (
        <div className="grid grid-cols-3 gap-2">
          {["R", "G", "B"].map((ch, idx) => (
            <label
              key={ch}
              className="flex flex-col gap-0.5 rounded-xl bg-elevated/70 px-2.5 py-1.5 ring-1 ring-borderline/50"
            >
              <span className="font-mono text-[9px] text-muted">{ch}</span>
              <input
                type="number"
                min={0}
                max={255}
                value={rgb[idx]}
                onChange={(e) => {
                  const next: [number, number, number] = [...rgb];
                  next[idx] = Math.max(0, Math.min(255, Number(e.target.value)));
                  emitHex(rgbToHex(next[0], next[1], next[2]));
                }}
                className="bg-transparent font-mono text-xs font-semibold text-ink outline-none"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
