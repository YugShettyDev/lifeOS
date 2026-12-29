import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Moon,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatClockTime, formatReadableDate, fromDateKey } from "../../utils/date";
import { getDayConsistency } from "../../utils/metrics";
import { compressCoverImage, extractPaletteFromImage } from "../../utils/imageColor";
import { ProgressRing } from "../ui/ProgressRing";
import { TodoSection } from "./TodoSection";
import { PulseAndDump } from "./PulseAndDump";
import { FocusHUD } from "./FocusHUD";
import { TrackerBento } from "./TrackerBento";
import { ColdTurkeyModule } from "./ColdTurkeyModule";

export function TodayView() {
  const {
    data,
    now,
    todayKey,
    selectedDateKey,
    stepSelectedDate,
    goToToday,
    setNightWrapUpOpen,
    resolvedColors,
    applyCoverImage,
    clearCoverImage,
    matchThemeToCover,
    updateSettings,
    pushToast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [busyCover, setBusyCover] = useState(false);

  const consistency = useMemo(
    () => getDayConsistency(data, selectedDateKey),
    [data, selectedDateKey]
  );

  const selectedDate = useMemo(() => fromDateKey(selectedDateKey), [selectedDateKey]);
  const weekday = selectedDate.toLocaleDateString("en-US", { weekday: "long" });
  const monthDay = selectedDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
  const ringColor = consistency.locked ? resolvedColors.success : resolvedColors.accent;
  const isToday = selectedDateKey === todayKey;
  const coverImage = data.settings.coverImage ?? null;
  const coverPosY = data.settings.coverPositionY ?? 50;

  const handlePickCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusyCover(true);
    try {
      const compressed = await compressCoverImage(file);
      const { swatches, bestSeed } = await extractPaletteFromImage(compressed, 6);
      const ordered = [bestSeed, ...swatches.filter((s) => s !== bestSeed)].slice(0, 6);
      applyCoverImage(compressed, ordered);
    } catch (err) {
      pushToast(`Could not load cover image: ${String(err)}`, "danger");
    } finally {
      setBusyCover(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePickCover}
        className="hidden"
      />

      {/* Optional Slim Notion-Style Cover Banner + Adaptive Controls */}
      {coverImage && (
        <div className="group relative h-40 w-full overflow-hidden rounded-[24px] shadow-sm sm:h-48">
          <img
            src={coverImage}
            alt="Today cover"
            className="h-full w-full object-cover transition-all duration-300"
            style={{ objectPosition: `center ${coverPosY}%` }}
          />
          {/* Smooth ambient fade into active canvas */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, transparent 45%, rgb(var(--bg-canvas) / 0.92) 100%)`,
            }}
          />

          {/* Floating frosted glass cover controls on hover */}
          <div className="absolute right-3 top-3 flex flex-wrap items-center gap-1.5 opacity-0 transition duration-200 group-hover:opacity-100">
            <button
              type="button"
              onClick={() => matchThemeToCover()}
              className="glass-pill flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-ink transition hover:scale-[1.02]"
              title="Extract dominant color and adapt the entire theme"
            >
              <Sparkles className="h-3 w-3 text-accent" />
              <span>Match Theme</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={busyCover}
              className="glass-pill flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-ink transition hover:scale-[1.02]"
            >
              <ImagePlus className="h-3 w-3" />
              <span>{busyCover ? "Loading…" : "Change"}</span>
            </button>
            <button
              type="button"
              onClick={clearCoverImage}
              className="glass-pill flex h-7 w-7 items-center justify-center rounded-full text-danger transition hover:scale-105"
              title="Remove cover image"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Subtle vertical reposition slider on bottom-right hover */}
          <div className="glass-pill absolute bottom-3 right-3 flex items-center gap-2 rounded-full px-3 py-1 opacity-0 transition duration-200 group-hover:opacity-100">
            <span className="font-mono text-[9px] uppercase text-muted">Crop</span>
            <input
              type="range"
              min={0}
              max={100}
              value={coverPosY}
              onChange={(e) => updateSettings({ coverPositionY: Number(e.target.value) })}
              className="w-16"
            />
          </div>
        </div>
      )}

      {/* Calm Apple Journal Editorial Hero (no rigid Next Move line) */}
      <header
        className={`group flex flex-wrap items-center justify-between gap-4 pb-1 ${
          coverImage ? "-mt-10 relative z-10 px-1" : ""
        }`}
      >
        <div className="flex min-w-0 items-center gap-4">
          <ProgressRing
            size={48}
            strokeWidth={4.2}
            percent={consistency.percent}
            color={ringColor}
            trackColor="rgb(var(--border-color) / 0.55)"
          >
            <span
              className="font-mono text-[10px] font-bold tabular-nums"
              style={{ color: ringColor }}
            >
              {consistency.percent}%
            </span>
          </ProgressRing>

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h1 className="editorial-heading text-[30px] font-bold leading-none tracking-[-0.03em] text-ink">
                {weekday}
              </h1>
              <span className="text-[19px] font-medium leading-none tracking-[-0.02em] text-muted/80">
                {monthDay}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2 font-mono text-[11px] text-muted/80">
              <span className="tabular-nums">{formatClockTime(now)}</span>
              {consistency.locked && (
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: `${resolvedColors.success}1C`,
                    color: resolvedColors.success,
                  }}
                >
                  Locked
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Frosted Floating Pills */}
        <div className="flex items-center gap-2">
          {!coverImage && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={busyCover}
              className="flex items-center gap-1.5 rounded-full bg-elevated/60 px-3 py-2 text-xs font-medium text-muted opacity-70 transition hover:bg-elevated hover:text-ink hover:opacity-100"
              title="Add optional header cover & adapt theme colors"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>{busyCover ? "Loading…" : "Cover"}</span>
            </button>
          )}

          <div className="glass-pill flex items-center rounded-full px-1 py-1">
            <button
              type="button"
              onClick={() => stepSelectedDate(-1)}
              className="rounded-full p-1.5 text-muted transition hover:bg-elevated/80 hover:text-ink"
              title="Previous day"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={goToToday}
              className={`min-w-[68px] rounded-full px-2.5 py-1 text-center text-xs font-semibold transition ${
                isToday ? "text-accent" : "text-ink hover:bg-elevated/80"
              }`}
            >
              {formatReadableDate(selectedDateKey, todayKey)}
            </button>
            <button
              type="button"
              onClick={() => stepSelectedDate(1)}
              className="rounded-full p-1.5 text-muted transition hover:bg-elevated/80 hover:text-ink"
              title="Next day"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setNightWrapUpOpen(true)}
            className="glass-pill flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-ink transition hover:scale-[1.02]"
          >
            <Moon className="h-3.5 w-3.5 text-accent" />
            <span>Wrap-up</span>
          </button>
        </div>
      </header>

      {/* Airy 2-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-6">
          <TodoSection />
          <PulseAndDump />
        </div>

        <div className="flex flex-col gap-5 lg:col-span-6">
          <FocusHUD />
          <TrackerBento />
          <ColdTurkeyModule />
        </div>
      </div>
    </div>
  );
}
