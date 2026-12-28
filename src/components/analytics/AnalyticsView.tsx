import React, { useMemo, useState } from "react";
import {
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Grid3X3,
  LayoutGrid,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { generateHeatmapShades, getContrastText } from "../../utils/color";
import {
  buildHeatmapWeeks,
  buildLastNDays,
  buildMonthGrid,
  DAY_LETTERS,
  formatMinutesCompact,
  formatReadableDate,
  fromDateKey,
} from "../../utils/date";
import {
  getColdTurkeyStats,
  getConsistencyStreak,
  getDayConsistency,
  getWeeklyRecap,
} from "../../utils/metrics";
import { ColorPicker } from "../ui/ColorPicker";

type CalendarMode = "heatmap" | "100d" | "month";

export function AnalyticsView() {
  const {
    data,
    todayKey,
    resolvedColors,
    isLightMode,
    updateSettings,
    setInspectorDateKey,
  } = useApp();

  const [mode, setMode] = useState<CalendarMode>("heatmap");
  const todayDate = useMemo(() => fromDateKey(todayKey), [todayKey]);
  const [monthCursor, setMonthCursor] = useState<{ year: number; month: number }>({
    year: todayDate.getFullYear(),
    month: todayDate.getMonth(),
  });

  const shades = useMemo(
    () =>
      generateHeatmapShades(
        data.settings.heatmapBaseColor,
        resolvedColors.elevated,
        isLightMode
      ),
    [data.settings.heatmapBaseColor, resolvedColors.elevated, isLightMode]
  );

  const weeks = useMemo(() => buildHeatmapWeeks(todayKey, 52), [todayKey]);
  const last100 = useMemo(() => buildLastNDays(todayKey, 100), [todayKey]);
  const monthGrid = useMemo(
    () => buildMonthGrid(monthCursor.year, monthCursor.month),
    [monthCursor]
  );

  const consistencyStreak = useMemo(
    () => getConsistencyStreak(data, todayKey),
    [data, todayKey]
  );
  const ctStats = useMemo(
    () => getColdTurkeyStats(data, todayKey),
    [data, todayKey]
  );
  const weekly = useMemo(() => getWeeklyRecap(data, todayKey), [data, todayKey]);

  const lockedTotal = useMemo(
    () =>
      Object.keys(data.dayRecords).filter((k) => getDayConsistency(data, k).locked).length,
    [data]
  );

  const shiftMonth = (delta: number) => {
    setMonthCursor((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-4">
      {/* Top KPI strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Consistency Streak</span>
            <Flame className="h-4 w-4 text-accent" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-ink">
            {consistencyStreak} <span className="text-xs font-normal text-muted">days</span>
          </div>
          <div className="mt-1 text-[11px] text-muted">
            ≥ {data.settings.consistencyThreshold}% solid tile threshold
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Solid Tiles Locked</span>
            <Award className="h-4 w-4 text-secondary" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-ink">
            {lockedTotal} <span className="text-xs font-normal text-muted">total</span>
          </div>
          <div className="mt-1 text-[11px] text-muted">
            {weekly.lockedDays}/7 locked in the last week
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>7-Day Focus Output</span>
            <Clock className="h-4 w-4 text-clay" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-ink">
            {formatMinutesCompact(weekly.totalFocusMinutes)}
          </div>
          <div className="mt-1 text-[11px] text-muted">
            {weekly.totalSessions} focus sessions logged
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Cold Turkey Win Rate</span>
            <ShieldCheck className="h-4 w-4 text-success" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-ink">
            {ctStats.winRate}%
          </div>
          <div className="mt-1 text-[11px] text-muted">
            {ctStats.currentStreak}d active · {ctStats.bestStreak}d best
          </div>
        </div>
      </div>

      {/* Main Heatmap / 100D / Month Panel */}
      <section className="surface-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-ink">
              Consistency Architecture
            </h2>
            <p className="text-[11px] text-muted">
              Click any day square to open the full Day Inspector. Partial effort keeps momentum
              alive; ≥ {data.settings.consistencyThreshold}% locks full intensity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Heatmap base HEX picker */}
            <ColorPicker
              label="Tile Base"
              value={data.settings.heatmapBaseColor}
              onChange={(hex) => updateSettings({ heatmapBaseColor: hex })}
              compact
            />

            {/* View mode toggle */}
            <div className="flex items-center rounded-xl border border-borderline bg-elevated/60 p-1">
              <button
                type="button"
                onClick={() => setMode("heatmap")}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  mode === "heatmap" ? "bg-accent text-canvas" : "text-muted hover:text-ink"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>52W</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("100d")}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  mode === "100d" ? "bg-accent text-canvas" : "text-muted hover:text-ink"
                }`}
              >
                <Grid3X3 className="h-3.5 w-3.5" />
                <span>100D</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("month")}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  mode === "month" ? "bg-accent text-canvas" : "text-muted hover:text-ink"
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>Month</span>
              </button>
            </div>
          </div>
        </div>

        {/* Adjustable threshold slider */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-borderline/70 bg-elevated/35 px-4 py-2.5">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-muted">Full-Tile Threshold</span>
            <input
              type="range"
              min={50}
              max={100}
              step={5}
              value={data.settings.consistencyThreshold}
              onChange={(e) =>
                updateSettings({ consistencyThreshold: Number(e.target.value) })
              }
              className="w-32"
            />
            <span className="font-mono text-xs font-bold text-accent">
              {data.settings.consistencyThreshold}%
            </span>
          </div>

          {/* 5-shade legend */}
          <div className="flex items-center gap-1.5 text-[10px] text-muted">
            <span>0%</span>
            {shades.map((hex, i) => (
              <span
                key={i}
                className="h-3.5 w-3.5 rounded-[3px] border border-white/10"
                style={{ backgroundColor: hex }}
                title={
                  i === 0
                    ? "0%"
                    : i === 1
                    ? "1–25%"
                    : i === 2
                    ? "26–50%"
                    : i === 3
                    ? `51–${data.settings.consistencyThreshold - 1}%`
                    : `${data.settings.consistencyThreshold}%+`
                }
              />
            ))}
            <span>{data.settings.consistencyThreshold}%+</span>
          </div>
        </div>

        {/* View 1: 52-Week Contribution Heatmap */}
        {mode === "heatmap" && (
          <div className="mt-4 overflow-x-auto pb-2">
            <div className="inline-flex gap-1.5">
              {/* Day labels column */}
              <div className="flex flex-col gap-[3px] pr-1 font-mono text-[9px] text-muted">
                {DAY_LETTERS.map((lbl, i) => (
                  <div key={i} className="flex h-[13px] items-center justify-end">
                    {i % 2 === 0 ? lbl : ""}
                  </div>
                ))}
              </div>

              {/* 52 columns */}
              <div className="flex gap-[3px]">
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[3px]">
                    {week.map((dk) => {
                      const con = getDayConsistency(data, dk);
                      const isToday = dk === todayKey;
                      return (
                        <button
                          key={dk}
                          type="button"
                          onClick={() => setInspectorDateKey(dk)}
                          title={`${dk}: ${con.percent}% consistency`}
                          className={`h-[13px] w-[13px] rounded-[3px] transition hover:scale-125 ${
                            isToday ? "ring-1 ring-ink ring-offset-1 ring-offset-card" : ""
                          }`}
                          style={{ backgroundColor: shades[con.level] }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* View 2: 100-Day Lattice */}
        {mode === "100d" && (
          <div
            className="mt-4 grid gap-1.5"
            style={{ gridTemplateColumns: "repeat(20, minmax(0, 1fr))" }}
          >
            {last100.map((dk) => {
              const con = getDayConsistency(data, dk);
              const isToday = dk === todayKey;
              return (
                <button
                  key={dk}
                  type="button"
                  onClick={() => setInspectorDateKey(dk)}
                  title={`${dk}: ${con.percent}%`}
                  className={`flex aspect-square flex-col items-center justify-center rounded-lg border border-white/5 font-mono text-[10px] transition hover:scale-105 ${
                    isToday ? "ring-2 ring-accent" : ""
                  }`}
                  style={{
                    backgroundColor: shades[con.level],
                    color:
                      con.level >= 2
                        ? getContrastText(shades[con.level])
                        : "rgb(var(--text-muted))",
                  }}
                >
                  {con.percent > 0 ? con.percent : ""}
                </button>
              );
            })}
          </div>
        )}

        {/* View 3: Month Calendar */}
        {mode === "month" && (
          <div className="mt-4">
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="rounded-lg border border-borderline bg-elevated p-1.5 text-muted hover:text-ink"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <h3 className="text-sm font-bold text-ink">{monthGrid.label}</h3>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="rounded-lg border border-borderline bg-elevated p-1.5 text-muted hover:text-ink"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div
                  key={d}
                  className="py-1 text-center font-mono text-[10px] font-semibold uppercase text-muted"
                >
                  {d}
                </div>
              ))}
              {monthGrid.cells.map((cell, i) => {
                if (!cell.dateKey) {
                  return <div key={i} className="h-16 rounded-xl bg-transparent" />;
                }
                const con = getDayConsistency(data, cell.dateKey);
                const isToday = cell.dateKey === todayKey;
                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => setInspectorDateKey(cell.dateKey!)}
                    className={`flex h-16 flex-col justify-between rounded-xl border border-white/5 p-2 text-left transition hover:brightness-110 ${
                      isToday ? "ring-2 ring-accent" : ""
                    }`}
                    style={{
                      backgroundColor: shades[con.level],
                    }}
                  >
                    <span
                      className="font-mono text-xs font-bold"
                      style={{
                        color:
                          con.level >= 2
                            ? getContrastText(shades[con.level])
                            : "rgb(var(--text-primary))",
                      }}
                    >
                      {cell.dayNum}
                    </span>
                    <span
                      className="font-mono text-[10px] font-semibold"
                      style={{
                        color:
                          con.level >= 2
                            ? getContrastText(shades[con.level])
                            : "rgb(var(--text-muted))",
                      }}
                    >
                      {con.percent > 0 ? `${con.percent}%` : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Weekly Recap Card */}
      <section className="surface-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-ink">
              Weekly Recap (Last 7 Days)
            </h2>
            <p className="text-[11px] text-muted">
              Skill time breakdown, Cold Turkey reliability, and peak day snapshot.
            </p>
          </div>
          {weekly.bestDayKey && (
            <button
              type="button"
              onClick={() => setInspectorDateKey(weekly.bestDayKey!)}
              className="rounded-xl border border-accent/40 bg-accent/15 px-3 py-1.5 text-xs font-semibold text-accent transition hover:bg-accent/25"
            >
              Best Day: {formatReadableDate(weekly.bestDayKey, todayKey)} ({weekly.bestDayPercent}%)
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {/* Skills Breakdown */}
          <div className="rounded-xl border border-borderline/80 bg-elevated/35 p-4">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">
              Time per Skill / Tracker
            </h3>
            {weekly.bySkill.length === 0 ? (
              <p className="text-xs text-muted">
                Log focus sessions or minute-based trackers to populate this breakdown.
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {weekly.bySkill.map((skill) => {
                  const maxMins = Math.max(...weekly.bySkill.map((s) => s.minutes), 1);
                  return (
                    <div key={skill.id}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-ink">{skill.name}</span>
                        <span className="font-mono text-muted">
                          {formatMinutesCompact(skill.minutes)}
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-borderline/60">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.max(4, Math.round((skill.minutes / maxMins) * 100))}%`,
                            backgroundColor: skill.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 7-day Summary Bars */}
          <div className="rounded-xl border border-borderline/80 bg-elevated/35 p-4">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">
              7-Day Momentum Pulse
            </h3>
            <div className="flex h-32 items-end justify-between gap-2 pt-2">
              {weekly.days.map((dk) => {
                const con = getDayConsistency(data, dk);
                const dayLabel = fromDateKey(dk).toLocaleDateString("en-US", {
                  weekday: "short",
                });
                return (
                  <button
                    key={dk}
                    type="button"
                    onClick={() => setInspectorDateKey(dk)}
                    className="group flex flex-1 flex-col items-center gap-1.5"
                    title={`${dk}: ${con.percent}%`}
                  >
                    <span className="font-mono text-[10px] text-muted group-hover:text-ink">
                      {con.percent}%
                    </span>
                    <div className="flex h-20 w-full items-end overflow-hidden rounded-lg bg-borderline/45">
                      <div
                        className="w-full rounded-t-md transition-all"
                        style={{
                          height: `${Math.max(con.percent > 0 ? 6 : 0, Math.min(100, con.percent))}%`,
                          backgroundColor: con.locked
                            ? data.settings.heatmapBaseColor
                            : shades[con.level],
                        }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-muted">{dayLabel.slice(0, 2)}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-borderline/60 pt-2.5 text-[11px] text-muted">
              <span>
                Cold Turkey: <strong className="text-ink">{weekly.ctSurvived}W / {weekly.ctLost}L</strong>
              </span>
              <span className="font-mono font-semibold text-success">
                {weekly.ctWinRate}% win rate
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
