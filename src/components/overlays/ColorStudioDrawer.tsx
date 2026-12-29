import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Moon, Palette, Plus, RotateCcw, Sparkles, Sun, Trash2, X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import type { FontMood, ThemeColors } from "../../types";
import {
  generatePaletteFromSeed,
  type HarmonyMode,
} from "../../utils/color";
import { COVER_PRESETS } from "../../utils/coverPresets";
import { SpectrumPicker } from "../ui/SpectrumPicker";

type StudioTab = "generate" | "craft" | "themes";

const TOKEN_LABELS: Array<{ key: keyof ThemeColors; label: string }> = [
  { key: "accent", label: "Accent" },
  { key: "canvas", label: "Canvas" },
  { key: "card", label: "Cards" },
  { key: "elevated", label: "Elevated" },
  { key: "border", label: "Hairline" },
  { key: "text", label: "Ink" },
  { key: "muted", label: "Muted" },
  { key: "secondary", label: "Secondary" },
  { key: "clay", label: "Clay" },
  { key: "success", label: "Success" },
  { key: "danger", label: "Danger" },
];

const HARMONIES: Array<{ id: HarmonyMode; label: string }> = [
  { id: "calm", label: "Calm" },
  { id: "analogous", label: "Analogous" },
  { id: "complementary", label: "Complement" },
  { id: "vibrant", label: "Vibrant" },
];

export function ColorStudioDrawer() {
  const {
    data,
    resolvedColors,
    isLightMode,
    colorStudioOpen,
    setColorStudioOpen,
    overrideThemeColor,
    applyThemeColorsBatch,
    resetCustomThemeColors,
    saveNewSkin,
    setSkin,
    deleteSkin,
    updateSettings,
    applyCoverImage,
    matchThemeToCover,
  } = useApp();

  const [tab, setTab] = useState<StudioTab>("generate");
  const [seedHex, setSeedHex] = useState(resolvedColors.accent);
  const [seedMode, setSeedMode] = useState<"light" | "dark">(isLightMode ? "light" : "dark");
  const [harmony, setHarmony] = useState<HarmonyMode>("calm");
  const [activeToken, setActiveToken] = useState<keyof ThemeColors>("accent");
  const [themeName, setThemeName] = useState("");
  const [liveSync, setLiveSync] = useState(true);

  const previewPalette = useMemo(
    () => generatePaletteFromSeed(seedHex, seedMode, harmony),
    [seedHex, seedMode, harmony]
  );

  const handleSeedChange = (hex: string) => {
    setSeedHex(hex);
    if (liveSync) {
      applyThemeColorsBatch(generatePaletteFromSeed(hex, seedMode, harmony), true);
    }
  };

  const handleModeSwitch = (mode: "light" | "dark") => {
    setSeedMode(mode);
    if (liveSync) {
      applyThemeColorsBatch(generatePaletteFromSeed(seedHex, mode, harmony), true);
    }
  };

  const handleHarmonySwitch = (h: HarmonyMode) => {
    setHarmony(h);
    if (liveSync) {
      applyThemeColorsBatch(generatePaletteFromSeed(seedHex, seedMode, h), true);
    }
  };

  const handleSaveGenerated = (e: React.FormEvent) => {
    e.preventDefault();
    saveNewSkin(themeName || "Custom Palette", seedMode, previewPalette);
    setThemeName("");
  };

  const handleSaveCurrentCraft = (e: React.FormEvent) => {
    e.preventDefault();
    saveNewSkin(
      themeName || "Hand-Crafted Theme",
      isLightMode ? "light" : "dark",
      resolvedColors
    );
    setThemeName("");
  };

  return (
    <AnimatePresence>
      {colorStudioOpen && (
        <motion.aside
          initial={{ x: 360, opacity: 0.7 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 360, opacity: 0.7 }}
          transition={{ type: "spring", stiffness: 360, damping: 34 }}
          className="glass-panel fixed bottom-3 right-3 top-3 z-[65] flex w-[328px] flex-col overflow-hidden rounded-[22px] shadow-[0_24px_70px_-20px_rgba(0,0,0,0.35)] ring-1 ring-borderline/70"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 pb-3 pt-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent/15 text-accent">
                <Palette className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold tracking-tight text-ink">Color Studio</h2>
                <p className="text-[10px] text-muted">Full OKLCH / RGB spectrum · live morph</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setColorStudioOpen(false)}
              className="rounded-lg p-1.5 text-muted transition hover:bg-elevated hover:text-ink"
              aria-label="Close Color Studio"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Segmented tabs */}
          <div className="px-4">
            <div className="flex gap-1 rounded-xl bg-elevated/80 p-1">
              {(
                [
                  { id: "generate", label: "Auto" },
                  { id: "craft", label: "Hand-Craft" },
                  { id: "themes", label: "Themes" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition ${
                    tab === t.id
                      ? "bg-card text-ink shadow-sm"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            {tab === "generate" && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 rounded-xl bg-elevated/70 p-0.5">
                    <button
                      type="button"
                      onClick={() => handleModeSwitch("light")}
                      className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                        seedMode === "light" ? "bg-card text-ink shadow-sm" : "text-muted"
                      }`}
                    >
                      <Sun className="h-3 w-3" />
                      Light
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModeSwitch("dark")}
                      className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                        seedMode === "dark" ? "bg-card text-ink shadow-sm" : "text-muted"
                      }`}
                    >
                      <Moon className="h-3 w-3" />
                      Dark
                    </button>
                  </div>

                  <label className="flex items-center gap-1.5 text-[11px] text-muted">
                    <input
                      type="checkbox"
                      checked={liveSync}
                      onChange={(e) => setLiveSync(e.target.checked)}
                      className="h-3.5 w-3.5"
                    />
                    <span>Live</span>
                  </label>
                </div>

                <SpectrumPicker value={seedHex} onChange={handleSeedChange} />

                {/* Harmony styles */}
                <div>
                  <span className="mb-1.5 block text-[11px] font-medium text-muted">
                    Harmony Mood
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {HARMONIES.map((hm) => (
                      <button
                        key={hm.id}
                        type="button"
                        onClick={() => handleHarmonySwitch(hm.id)}
                        className={`rounded-xl py-1.5 text-xs font-medium ring-1 transition ${
                          harmony === hm.id
                            ? "bg-accent/15 text-accent ring-accent/45"
                            : "bg-elevated/55 text-muted ring-borderline/40 hover:text-ink"
                        }`}
                      >
                        {hm.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Extracted Cover Swatches (when cover image is active) */}
                {(data.settings.coverPalette?.length ?? 0) > 0 && (
                  <div className="rounded-2xl bg-elevated/50 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-muted">From Your Cover</span>
                      <button
                        type="button"
                        onClick={() => matchThemeToCover(seedMode, harmony)}
                        className="text-[11px] font-semibold text-accent hover:underline"
                      >
                        Match Cover
                      </button>
                    </div>
                    <div className="flex gap-1.5">
                      {data.settings.coverPalette!.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => handleSeedChange(hex)}
                          title={`Use ${hex} as seed`}
                          className="h-6 flex-1 rounded-lg ring-1 ring-black/10 transition hover:scale-105"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Surface Style & Typography Mood */}
                <div className="flex flex-col gap-2 rounded-xl bg-elevated/50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-muted">Card Surface</span>
                    <div className="flex rounded-lg bg-card/70 p-0.5">
                      {(["solid", "frosted"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateSettings({ surfaceStyle: st })}
                          className={`rounded-md px-2.5 py-1 text-[10px] font-semibold capitalize transition ${
                            (data.settings.surfaceStyle ?? "solid") === st
                              ? "accent-btn"
                              : "text-muted hover:text-ink"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-muted">Font Mood</span>
                    <div className="flex rounded-lg bg-card/70 p-0.5">
                      {(
                        [
                          { id: "sans", label: "Clean" },
                          { id: "serif", label: "Serif" },
                          { id: "mono", label: "Mono" },
                        ] as Array<{ id: FontMood; label: string }>
                      ).map((fm) => (
                        <button
                          key={fm.id}
                          type="button"
                          onClick={() => updateSettings({ fontMood: fm.id })}
                          className={`rounded-md px-2 py-1 text-[10px] font-semibold transition ${
                            (data.settings.fontMood ?? "sans") === fm.id
                              ? "accent-btn"
                              : "text-muted hover:text-ink"
                          }`}
                        >
                          {fm.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Built-in Curated Covers (0 KB bloat) */}
                <div>
                  <span className="mb-1.5 block text-[11px] font-medium text-muted">
                    Curated Covers (1-click theme match)
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {COVER_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          applyCoverImage(preset.svgDataUrl, preset.palette);
                          setSeedHex(preset.seed);
                          setSeedMode(preset.mode);
                          applyThemeColorsBatch(
                            generatePaletteFromSeed(preset.seed, preset.mode, harmony),
                            true
                          );
                        }}
                        className="group relative h-11 overflow-hidden rounded-xl ring-1 ring-borderline/60 transition hover:scale-[1.03] hover:ring-accent"
                        title={`${preset.name} (${preset.mode})`}
                      >
                        <img
                          src={preset.svgDataUrl}
                          alt={preset.name}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-black/35 px-1 py-0.5 text-center text-[8.5px] font-medium text-white backdrop-blur-sm">
                          {preset.name.split(" ")[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generated swatch strip */}
                <div className="flex overflow-hidden rounded-xl ring-1 ring-borderline/50">
                  {[
                    previewPalette.canvas,
                    previewPalette.card,
                    previewPalette.elevated,
                    previewPalette.accent,
                    previewPalette.secondary,
                    previewPalette.clay,
                    previewPalette.text,
                  ].map((hex, i) => (
                    <div
                      key={i}
                      className="h-7 flex-1"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>

                {!liveSync && (
                  <button
                    type="button"
                    onClick={() => applyThemeColorsBatch(previewPalette, true)}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-elevated py-2 text-xs font-semibold text-ink hover:bg-card"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-accent" />
                    Preview on App
                  </button>
                )}

                <form onSubmit={handleSaveGenerated} className="flex gap-2">
                  <input
                    value={themeName}
                    onChange={(e) => setThemeName(e.target.value)}
                    placeholder="Name your theme..."
                    className="min-w-0 flex-1 rounded-xl bg-elevated/70 px-3 py-2 text-xs text-ink placeholder:text-muted/65 ring-1 ring-borderline/50 outline-none focus:ring-accent/60"
                  />
                  <button
                    type="submit"
                    className="accent-btn flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold shadow-sm transition hover:brightness-105"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Save
                  </button>
                </form>
              </div>
            )}

            {tab === "craft" && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-1.5">
                  {TOKEN_LABELS.map(({ key, label }) => {
                    const active = activeToken === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveToken(key)}
                        className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium ring-1 transition ${
                          active
                            ? "bg-card text-ink ring-accent/60 shadow-sm"
                            : "bg-elevated/50 text-muted ring-borderline/35 hover:text-ink"
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                          style={{ backgroundColor: resolvedColors[key] }}
                        />
                        {label}
                      </button>
                    );
                  })}
                </div>

                <SpectrumPicker
                  value={resolvedColors[activeToken]}
                  onChange={(hex) => {
                    overrideThemeColor(activeToken, hex);
                    if (activeToken === "accent") {
                      updateSettings({ heatmapBaseColor: hex });
                    }
                  }}
                />

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted">
                    Editing: <strong className="text-ink">{activeToken}</strong>
                  </span>
                  {Object.keys(data.settings.customColors).length > 0 && (
                    <button
                      type="button"
                      onClick={resetCustomThemeColors}
                      className="flex items-center gap-1 text-muted hover:text-ink"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset overrides
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveCurrentCraft} className="flex gap-2 border-t border-borderline/50 pt-3">
                  <input
                    value={themeName}
                    onChange={(e) => setThemeName(e.target.value)}
                    placeholder="Save as named theme..."
                    className="min-w-0 flex-1 rounded-xl bg-elevated/70 px-3 py-2 text-xs text-ink placeholder:text-muted/65 ring-1 ring-borderline/50 outline-none focus:ring-accent/60"
                  />
                  <button
                    type="submit"
                    className="accent-btn flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold shadow-sm"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Save
                  </button>
                </form>
              </div>
            )}

            {tab === "themes" && (
              <div className="flex flex-col gap-2">
                {data.skins.map((skin) => {
                  const active = skin.id === data.settings.activeSkinId;
                  return (
                    <div
                      key={skin.id}
                      className={`group flex items-center justify-between gap-2 rounded-2xl p-2.5 ring-1 transition ${
                        active
                          ? "bg-card ring-accent/65 shadow-sm"
                          : "bg-elevated/45 ring-borderline/40 hover:bg-card/70"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSkin(skin.id)}
                        className="flex flex-1 items-center gap-3 text-left"
                      >
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-inner ring-1 ring-black/10"
                          style={{ backgroundColor: skin.colors.canvas }}
                        >
                          <span
                            className="h-4 w-4 rounded-full"
                            style={{ backgroundColor: skin.colors.accent }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-ink">
                              {skin.name}
                            </span>
                            {skin.isCustom && (
                              <span className="rounded bg-accent/15 px-1 py-0.5 font-mono text-[8px] font-bold text-accent">
                                CUSTOM
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] capitalize text-muted">
                            {skin.mode} mode
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1">
                        {active && <Check className="h-4 w-4 text-accent" />}
                        {skin.isCustom && (
                          <button
                            type="button"
                            onClick={() => deleteSkin(skin.id)}
                            className="rounded-lg p-1.5 text-muted opacity-0 transition hover:bg-danger/15 hover:text-danger group-hover:opacity-100"
                            title="Delete custom theme"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
