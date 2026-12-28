import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Minus, Plus, Settings2, Trash2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import type { Tracker, TrackerMode, TrackerVisualStyle } from "../../types";
import { buildLastNDays } from "../../utils/date";
import { getDayRecord, getTrackerProgress } from "../../utils/metrics";
import { Drawer } from "../ui/Drawer";
import { ColorPicker } from "../ui/ColorPicker";

const VISUAL_STYLES: Array<{ id: TrackerVisualStyle; label: string }> = [
  { id: "bar", label: "Vertical % Bar" },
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

  // Draft fields
  const [name, setName] = useState("");
  const [mode, setMode] = useState<TrackerMode>("target");
  const [visualStyle, setVisualStyle] = useState<TrackerVisualStyle>("bar");
  const [goal, setGoal] = useState(30);
  const [unit, setUnit] = useState("min");
  const [step, setStep] = useState(15);
  const [color, setColor] = useState("#E2B05E");
  const [overLimitColor, setOverLimitColor] = useState("#C84B4B");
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
    if (editing) {
      updateTracker(editing.id, payload);
    } else {
      addTracker(payload);
    }
    setDrawerOpen(false);
  };

  const renderVisual = (tracker: Tracker) => {
    const prog = getTrackerProgress(tracker, record);
    const activeColor = prog.isOverLimit ? tracker.overLimitColor : tracker.color;

    if (tracker.visualStyle === "matrix") {
      const cells = Math.min(20, Math.max(1, tracker.goal));
      const filled = Math.min(cells, Math.round((prog.value / Math.max(1, tracker.goal)) * cells));
      return (
        <div className="my-2.5 flex flex-wrap gap-1.5">
          {Array.from({ length: cells }, (_, i) => (
            <motion.span
              key={i}
              initial={false}
              animate={{
                scale: i < filled ? 1 : 0.94,
                backgroundColor: i < filled ? activeColor : "rgba(148,163,184,0.14)",
              }}
              transition={{ duration: 0.2 }}
              className="h-5 flex-1 min-w-[18px] max-w-[34px] rounded-md border border-white/5"
            />
          ))}
        </div>
      );
    }

    if (tracker.visualStyle === "lattice") {
      return (
        <div className="my-2 grid grid-cols-20 gap-[2px]" style={{ gridTemplateColumns: "repeat(20, minmax(0, 1fr))" }}>
          {last100Days.map((dk) => {
            const p = getTrackerProgress(tracker, getDayRecord(data, dk));
            const alpha = p.isOverLimit
              ? 1
              : p.ratio >= 1
              ? 1
              : p.ratio > 0
              ? 0.45
              : 0;
            return (
              <span
                key={dk}
                title={`${dk}: ${p.value} ${tracker.unit}`}
                className="aspect-square rounded-[2px]"
                style={{
                  backgroundColor:
                    alpha === 0
                      ? "rgba(148,163,184,0.12)"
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
        <div className="my-2 flex items-baseline gap-1.5">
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

    // Vertical % bar style
    const clampedPct = Math.min(100, Math.max(0, prog.percent));
    return (
      <div className="my-2 flex items-end gap-3">
        <div className="relative flex h-12 w-7 shrink-0 items-end overflow-hidden rounded-lg border border-borderline/70 bg-card/80">
          <motion.div
            initial={false}
            animate={{ height: `${clampedPct}%` }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="w-full rounded-b-md"
            style={{ backgroundColor: activeColor }}
          />
        </div>
        <div className="flex flex-col">
          <span
            className="font-mono text-lg font-bold leading-none tabular-nums"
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
      <section className="surface-card rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-ink">Pinned Trackers</h2>
            <p className="text-[11px] text-muted">
              Target or Limit · live HEX colors · instant [-]/[+] step
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="flex items-center gap-1 rounded-xl border border-dashed border-borderline px-2.5 py-1.5 text-xs font-medium text-muted transition hover:border-accent hover:text-accent"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tracker</span>
          </button>
        </div>

        {pinnedTrackers.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-borderline/80 bg-elevated/25 p-5 text-center text-xs text-muted">
            No pinned trackers yet. Add one with + Tracker.
          </div>
        ) : (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {pinnedTrackers.map((tracker) => {
              const prog = getTrackerProgress(tracker, record);
              const accent = prog.isOverLimit ? tracker.overLimitColor : tracker.color;
              return (
                <div
                  key={tracker.id}
                  className="group relative flex flex-col justify-between rounded-xl border border-borderline/80 bg-elevated/45 p-3 transition hover:border-borderline"
                  style={
                    prog.isOverLimit
                      ? { borderColor: `${tracker.overLimitColor}70` }
                      : prog.isComplete
                      ? { borderColor: `${tracker.color}55` }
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
                        <span className="truncate text-xs font-semibold text-ink">
                          {tracker.name}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-muted">
                        <span>{tracker.mode === "limit" ? "LIMIT" : "TARGET"}</span>
                        {tracker.countsForConsistency && <span>· CONSISTENCY</span>}
                        {prog.isOverLimit && (
                          <span style={{ color: tracker.overLimitColor }}>· OVER</span>
                        )}
                      </div>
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
                      step {tracker.step} {tracker.unit}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) =>
                          adjustTrackerValue(tracker.id, -tracker.step, selectedDateKey, e)
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-borderline/80 bg-card text-muted transition hover:text-ink"
                        aria-label={`Decrease ${tracker.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) =>
                          adjustTrackerValue(tracker.id, tracker.step, selectedDateKey, e)
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-canvas transition hover:brightness-110"
                        style={{ backgroundColor: accent }}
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

      {/* Tracker Editor Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? `Edit ${editing.name}` : "New Tracker"}
        subtitle="Fully customizable mode, visual style, HEX colors, and consistency weight."
        footer={
          editing ? (
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  deleteTracker(editing.id);
                  setDrawerOpen(false);
                }}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-danger hover:bg-danger/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
              <button
                type="submit"
                form="tracker-editor-form"
                className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-canvas hover:brightness-105"
              >
                Save Changes
              </button>
            </div>
          ) : undefined
        }
      >
        <form id="tracker-editor-form" onSubmit={handleSave} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Tracker Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Reading, Pushups, System Design"
              className="rounded-xl border border-borderline bg-elevated px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              required
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-muted">Mode</span>
              <div className="flex rounded-xl border border-borderline bg-elevated p-1">
                {(["target", "limit"] as TrackerMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-medium capitalize transition ${
                      mode === m ? "bg-accent text-canvas" : "text-muted hover:text-ink"
                    }`}
                  >
                    {m === "target" ? "Target (≥)" : "Limit (≤)"}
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
                className="rounded-xl border border-borderline bg-elevated px-3 py-2 text-xs text-ink outline-none focus:border-accent"
              />
            </label>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-muted">Visual Style</span>
            <div className="grid grid-cols-2 gap-2">
              {VISUAL_STYLES.map((vs) => (
                <button
                  key={vs.id}
                  type="button"
                  onClick={() => setVisualStyle(vs.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    visualStyle === vs.id
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-borderline bg-elevated/50 text-muted hover:text-ink"
                  }`}
                >
                  {vs.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Daily Goal</span>
              <input
                type="number"
                min={1}
                value={goal}
                onChange={(e) => setGoal(Number(e.target.value))}
                className="rounded-xl border border-borderline bg-elevated px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Step Size</span>
              <input
                type="number"
                min={1}
                value={step}
                onChange={(e) => setStep(Number(e.target.value))}
                className="rounded-xl border border-borderline bg-elevated px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2.5 rounded-xl border border-borderline bg-elevated/35 p-3">
            <ColorPicker value={color} onChange={setColor} label="Primary Color" />
            {mode === "limit" && (
              <ColorPicker
                value={overLimitColor}
                onChange={setOverLimitColor}
                label="Over-Limit Alert Color"
              />
            )}
          </div>

          <label className="flex items-center justify-between rounded-xl border border-borderline bg-elevated/35 px-3 py-2.5">
            <div>
              <div className="text-xs font-medium text-ink">Counts toward Consistency</div>
              <div className="text-[11px] text-muted">
                Include in daily % score & heatmap intensity.
              </div>
            </div>
            <input
              type="checkbox"
              checked={countsForConsistency}
              onChange={(e) => setCountsForConsistency(e.target.checked)}
              className="h-4 w-4 accent-[#E2B05E]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">XP on Goal Hit</span>
              <input
                type="number"
                min={0}
                value={xpPerGoal}
                onChange={(e) => setXpPerGoal(Number(e.target.value))}
                className="rounded-xl border border-borderline bg-elevated px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Credits on Goal Hit</span>
              <input
                type="number"
                min={0}
                value={creditsPerGoal}
                onChange={(e) => setCreditsPerGoal(Number(e.target.value))}
                className="rounded-xl border border-borderline bg-elevated px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </label>
          </div>

          {!editing && (
            <button
              type="submit"
              className="rounded-xl bg-accent py-2.5 text-xs font-semibold text-canvas transition hover:brightness-105"
            >
              Create Tracker
            </button>
          )}
        </form>
      </Drawer>
    </>
  );
}
