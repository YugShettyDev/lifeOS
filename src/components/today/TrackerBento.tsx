import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Minus, Plus, Settings2, Trash2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import type { Tracker, TrackerMode, TrackerVisualStyle } from "../../types";
import { buildLastNDays } from "../../utils/date";
import { getContrastText } from "../../utils/color";
import { getDayRecord, getTrackerProgress } from "../../utils/metrics";
import { Drawer } from "../ui/Drawer";
import { ColorPicker } from "../ui/ColorPicker";

const VISUAL_STYLES: Array<{ id: TrackerVisualStyle; label: string }> = [
  { id: "bar", label: "Vertical Bar" },
  { id: "matrix", label: "Unit Matrix" },
  { id: "counter", label: "Counter" },
  { id: "lattice", label: "100D Lattice" },
];

export function TrackerBento() {
  const {
    data,
    selectedDateKey,
    adjustTrackerValue,
    addTracker,
    updateTracker,
    deleteTracker,
    resolvedColors,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Tracker | null>(null);

  const [name, setName] = useState("");
  const [mode, setMode] = useState<TrackerMode>("target");
  const [visualStyle, setVisualStyle] = useState<TrackerVisualStyle>("bar");
  const [goal, setGoal] = useState(30);
  const [unit, setUnit] = useState("min");
  const [step, setStep] = useState(15);
  const [color, setColor] = useState(resolvedColors.accent);
  const [overLimitColor, setOverLimitColor] = useState(resolvedColors.danger);
  const [countsForConsistency, setCountsForConsistency] = useState(true);
  const [xpPerGoal, setXpPerGoal] = useState(40);
  const [creditsPerGoal, setCreditsPerGoal] = useState(20);

  const pinnedTrackers = useMemo(
    () => data.trackers.filter((t) => !t.isColdTurkey && t.pinned),
    [data.trackers]
  );

  const record = useMemo(
    () => getDayRecord(data, selectedDateKey),
    [data, selectedDateKey]
  );

  const last100Days = useMemo(
    () => buildLastNDays(selectedDateKey, 100),
    [selectedDateKey]
  );

  const openNew = () => {
    setEditing(null);
    setName("");
    setMode("target");
    setVisualStyle("bar");
    setGoal(30);
    setUnit("min");
    setStep(15);
    setColor(resolvedColors.accent);
    setOverLimitColor(resolvedColors.danger);
    setCountsForConsistency(true);
    setXpPerGoal(40);
    setCreditsPerGoal(20);
    setDrawerOpen(true);
  };

  const openEdit = (t: Tracker) => {
    setEditing(t);
    setName(t.name);
    setMode(t.mode);
    setVisualStyle(t.visualStyle);
    setGoal(t.goal);
    setUnit(t.unit);
    setStep(t.step);
    setColor(t.color);
    setOverLimitColor(t.overLimitColor);
    setCountsForConsistency(t.countsForConsistency);
    setXpPerGoal(t.xpPerGoal);
    setCreditsPerGoal(t.creditsPerGoal);
    setDrawerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      mode,
      visualStyle,
      goal: Math.max(1, Number(goal)),
      unit: unit.trim() || "units",
      step: Math.max(1, Number(step)),
      color,
      overLimitColor,
      countsForConsistency,
      pinned: true,
      xpPerGoal: Math.max(0, Math.round(xpPerGoal)),
      creditsPerGoal: Math.max(0, Math.round(creditsPerGoal)),
    };
    if (editing) updateTracker(editing.id, payload);
    else addTracker(payload);
    setDrawerOpen(false);
  };

  const renderVisual = (tracker: Tracker) => {
    const prog = getTrackerProgress(tracker, record);
    const activeColor = prog.isOverLimit ? tracker.overLimitColor : tracker.color;

    if (tracker.visualStyle === "matrix") {
      const cells = Math.min(20, Math.max(1, tracker.goal));
      const filled = Math.min(cells, Math.round((prog.value / Math.max(1, tracker.goal)) * cells));
      return (
        <div className="my-3 flex flex-wrap gap-1.5">
          {Array.from({ length: cells }, (_, i) => (
            <motion.span
              key={i}
              initial={false}
              animate={{
                scale: i < filled ? 1 : 0.96,
                backgroundColor:
                  i < filled ? activeColor : "rgb(var(--border-color) / 0.65)",
              }}
              transition={{ duration: 0.2 }}
              className="h-5 min-w-[20px] max-w-[38px] flex-1 rounded-lg"
            />
          ))}
        </div>
      );
    }

    if (tracker.visualStyle === "lattice") {
      return (
        <div
          className="my-2.5 grid gap-[2px]"
          style={{ gridTemplateColumns: "repeat(20, minmax(0, 1fr))" }}
        >
          {last100Days.map((dk) => {
            const p = getTrackerProgress(tracker, getDayRecord(data, dk));
            const alpha = p.isOverLimit ? 1 : p.ratio >= 1 ? 1 : p.ratio > 0 ? 0.45 : 0;
            return (
              <span
                key={dk}
                title={`${dk}: ${p.value} ${tracker.unit}`}
                className="aspect-square rounded-[2px]"
                style={{
                  backgroundColor:
                    alpha === 0
                      ? "rgb(var(--border-color) / 0.5)"
                      : p.isOverLimit
                      ? tracker.overLimitColor
                      : tracker.color,
                  opacity: alpha === 0 ? 1 : alpha,
                }}
              />
            );
          })}
        </div>
      );
    }

    if (tracker.visualStyle === "counter") {
      return (
        <div className="my-2.5 flex items-baseline gap-1.5">
          <span
            className="font-mono text-2xl font-bold tabular-nums"
            style={{ color: activeColor }}
          >
            {prog.value}
          </span>
          <span className="font-mono text-xs text-muted">
            {tracker.mode === "limit" ? `≤ ${tracker.goal}` : `/ ${tracker.goal}`} {tracker.unit}
          </span>
        </div>
      );
    }

    const clampedPct = Math.min(100, Math.max(0, prog.percent));
    return (
      <div className="my-2.5 flex items-end gap-3">
        <div className="relative flex h-12 w-7 shrink-0 items-end overflow-hidden rounded-xl bg-borderline/45">
          <motion.div
            initial={false}
            animate={{ height: `${clampedPct}%` }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="w-full rounded-b-xl"
            style={{ backgroundColor: activeColor }}
          />
        </div>
        <div className="flex flex-col">
          <span
            className="font-mono text-xl font-bold leading-none tabular-nums"
            style={{ color: activeColor }}
          >
            {prog.percent}%
          </span>
          <span className="mt-1 font-mono text-[10px] text-muted">
            {prog.value} {tracker.mode === "limit" ? `/ ≤ ${tracker.goal}` : `/ ${tracker.goal}`}{" "}
            {tracker.unit}
          </span>
        </div>
      </div>
    );
  };

  return (
    <>
      <section className="surface-card rounded-[22px] p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-ink">Trackers</h2>
            <p className="text-[11px] text-muted">
              Full-spectrum colors · Target or Limit
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="flex items-center gap-1 rounded-full bg-elevated/75 px-3 py-1.5 text-xs font-medium text-ink/85 transition hover:bg-elevated"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>

        {pinnedTrackers.length === 0 ? (
          <div className="mt-3 rounded-2xl bg-elevated/40 p-6 text-center text-xs text-muted">
            No pinned trackers yet. Tap + Add to create one.
          </div>
        ) : (
          <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
            {pinnedTrackers.map((tracker) => {
              const prog = getTrackerProgress(tracker, record);
              const accent = prog.isOverLimit ? tracker.overLimitColor : tracker.color;
              return (
                <div
                  key={tracker.id}
                  className="group flex flex-col justify-between rounded-2xl bg-elevated/50 p-3.5 transition hover:bg-elevated/75"
                  style={
                    prog.isOverLimit
                      ? { boxShadow: `0 0 0 1px ${tracker.overLimitColor}55 inset` }
                      : prog.isComplete
                      ? { boxShadow: `0 0 0 1px ${tracker.color}40 inset` }
                      : undefined
                  }
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: accent }}
                        />
                        <span className="truncate text-[13px] font-semibold text-ink">
                          {tracker.name}
                        </span>
                      </div>
                      <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-wider text-muted/80">
                        {tracker.mode === "limit" ? "Limit" : "Target"}
                        {prog.isOverLimit ? " · Over" : ""}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openEdit(tracker)}
                      className="rounded-lg p-1 text-muted opacity-0 transition hover:bg-card hover:text-ink group-hover:opacity-100"
                      title="Edit tracker"
                    >
                      <Settings2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {renderVisual(tracker)}

                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-muted">
                      ±{tracker.step} {tracker.unit}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) =>
                          adjustTrackerValue(tracker.id, -tracker.step, selectedDateKey, e)
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-card text-muted shadow-sm transition hover:text-ink"
                        aria-label={`Decrease ${tracker.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) =>
                          adjustTrackerValue(tracker.id, tracker.step, selectedDateKey, e)
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition hover:brightness-105"
                        style={{
                          backgroundColor: accent,
                          color: getContrastText(accent),
                        }}
                        aria-label={`Increase ${tracker.name}`}
                      >
                        <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? `Edit ${editing.name}` : "New Tracker"}
        subtitle="Pick any color across the full spectrum, choose mode & visual style."
        footer={
          editing ? (
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  deleteTracker(editing.id);
                  setDrawerOpen(false);
                }}
                className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/12"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
              <button
                type="submit"
                form="tracker-editor-form"
                className="accent-btn rounded-xl px-4 py-2 text-xs font-semibold hover:brightness-105"
              >
                Save Changes
              </button>
            </div>
          ) : undefined
        }
      >
        <form id="tracker-editor-form" onSubmit={handleSave} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Reading, Pushups, Deep Work"
              className="rounded-xl bg-elevated/70 px-3 py-2 text-sm text-ink outline-none ring-1 ring-borderline/60 focus:ring-accent"
              required
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-muted">Mode</span>
              <div className="flex rounded-xl bg-elevated/70 p-1">
                {(["target", "limit"] as TrackerMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition ${
                      mode === m ? "bg-card text-ink shadow-sm" : "text-muted hover:text-ink"
                    }`}
                  >
                    {m === "target" ? "Target ≥" : "Limit ≤"}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Unit</span>
              <input
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="min, blocks, pages"
                className="rounded-xl bg-elevated/70 px-3 py-2 text-xs text-ink outline-none ring-1 ring-borderline/60 focus:ring-accent"
              />
            </label>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-muted">Widget Style</span>
            <div className="grid grid-cols-2 gap-2">
              {VISUAL_STYLES.map((vs) => (
                <button
                  key={vs.id}
                  type="button"
                  onClick={() => setVisualStyle(vs.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-medium ring-1 transition ${
                    visualStyle === vs.id
                      ? "bg-accent/15 text-accent ring-accent/50"
                      : "bg-elevated/50 text-muted ring-borderline/40 hover:text-ink"
                  }`}
                >
                  {vs.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Goal</span>
              <input
                type="number"
                min={1}
                value={goal}
                onChange={(e) => setGoal(Number(e.target.value))}
                className="rounded-xl bg-elevated/70 px-3 py-2 font-mono text-xs text-ink outline-none ring-1 ring-borderline/60"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Step</span>
              <input
                type="number"
                min={1}
                value={step}
                onChange={(e) => setStep(Number(e.target.value))}
                className="rounded-xl bg-elevated/70 px-3 py-2 font-mono text-xs text-ink outline-none ring-1 ring-borderline/60"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2.5 rounded-2xl bg-elevated/45 p-3.5">
            <ColorPicker value={color} onChange={setColor} label="Primary Color" />
            {mode === "limit" && (
              <ColorPicker
                value={overLimitColor}
                onChange={setOverLimitColor}
                label="Over-Limit Color"
              />
            )}
          </div>

          <label className="flex items-center justify-between rounded-2xl bg-elevated/45 px-3.5 py-2.5">
            <div>
              <div className="text-xs font-medium text-ink">Counts toward Consistency</div>
              <div className="text-[11px] text-muted">Included in daily % & heatmap tiles.</div>
            </div>
            <input
              type="checkbox"
              checked={countsForConsistency}
              onChange={(e) => setCountsForConsistency(e.target.checked)}
              className="h-4 w-4"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">XP on Goal</span>
              <input
                type="number"
                min={0}
                value={xpPerGoal}
                onChange={(e) => setXpPerGoal(Number(e.target.value))}
                className="rounded-xl bg-elevated/70 px-3 py-2 font-mono text-xs text-ink outline-none ring-1 ring-borderline/60"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Credits on Goal</span>
              <input
                type="number"
                min={0}
                value={creditsPerGoal}
                onChange={(e) => setCreditsPerGoal(Number(e.target.value))}
                className="rounded-xl bg-elevated/70 px-3 py-2 font-mono text-xs text-ink outline-none ring-1 ring-borderline/60"
              />
            </label>
          </div>

          {!editing && (
            <button
              type="submit"
              className="accent-btn rounded-xl py-2.5 text-xs font-semibold hover:brightness-105"
            >
              Create Tracker
            </button>
          )}
        </form>
      </Drawer>
    </>
  );
}
