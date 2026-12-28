import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Moon } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatClockTime, formatReadableDate, fromDateKey } from "../../utils/date";
import { getNextMoveSummary } from "../../utils/metrics";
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
  } = useApp();

  const summary = useMemo(
    () => getNextMoveSummary(data, selectedDateKey),
    [data, selectedDateKey]
  );

  const selectedDate = useMemo(() => fromDateKey(selectedDateKey), [selectedDateKey]);
  const weekday = selectedDate.toLocaleDateString("en-US", { weekday: "long" });
  const monthDay = selectedDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
  const barColor = summary.locked ? resolvedColors.success : resolvedColors.accent;
  const isToday = selectedDateKey === todayKey;

  return (
    <div className="flex flex-col gap-6">
      {/* Calm Apple / Notion Editorial Hero */}
      <header className="flex flex-wrap items-end justify-between gap-4 pb-1">
        <div className="min-w-0">
          <div className="flex items-baseline gap-3">
            <h1 className="text-[28px] font-bold leading-none tracking-[-0.03em] text-ink">
              {weekday}
            </h1>
            <span className="text-[20px] font-medium leading-none tracking-[-0.02em] text-muted/80">
              {monthDay}
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-3">
            <p className="text-[13px] text-muted">
              <span className="font-medium text-ink/90">{summary.headline}</span>
              {summary.subline ? ` · ${summary.subline}` : ""}
            </p>
          </div>

          {/* Whisper-thin animated progress hairline */}
          <div className="mt-3 flex items-center gap-2.5">
            <div className="h-[3px] w-48 overflow-hidden rounded-full bg-borderline/70">
              <motion.div
                initial={false}
                animate={{ width: `${Math.min(100, summary.percent)}%` }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full"
                style={{ backgroundColor: barColor }}
              />
            </div>
            <span
              className="font-mono text-[11px] font-semibold tabular-nums"
              style={{ color: barColor }}
            >
              {summary.percent}%
            </span>
            <span className="font-mono text-[11px] text-muted/70">
              · {formatClockTime(now)}
            </span>
          </div>
        </div>

        {/* Calm Date Switcher + Night Wrap-up Pill */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full bg-card px-1 py-1 shadow-sm ring-1 ring-borderline/50">
            <button
              type="button"
              onClick={() => stepSelectedDate(-1)}
              className="rounded-full p-1.5 text-muted transition hover:bg-elevated hover:text-ink"
              title="Previous day"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={goToToday}
              className={`min-w-[68px] rounded-full px-2.5 py-1 text-center text-xs font-semibold transition ${
                isToday ? "text-accent" : "text-ink hover:bg-elevated"
              }`}
            >
              {formatReadableDate(selectedDateKey, todayKey)}
            </button>
            <button
              type="button"
              onClick={() => stepSelectedDate(1)}
              className="rounded-full p-1.5 text-muted transition hover:bg-elevated hover:text-ink"
              title="Next day"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setNightWrapUpOpen(true)}
            className="flex items-center gap-1.5 rounded-full bg-card px-3.5 py-2 text-xs font-medium text-ink shadow-sm ring-1 ring-borderline/50 transition hover:ring-accent/45"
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
