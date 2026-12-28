import React, { useState } from "react";
import {
  Check,
  Infinity as InfinityIcon,
  Maximize2,
  Pause,
  Pencil,
  Play,
  Plus,
  Square,
  Timer,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import type { FocusPreset } from "../../types";
import { formatSeconds } from "../../utils/date";
import { Drawer } from "../ui/Drawer";
import { ColorPicker } from "../ui/ColorPicker";

export function FocusHUD() {
  const {
    data,
    activeFocus,
    startPresetFocus,
    startOpenFlow,
    toggleFocusRunning,
    setFocusInSanctuary,
    cancelFocus,
    completeFocusNow,
    addFocusPreset,
    updateFocusPreset,
    deleteFocusPreset,
    resolvedColors,
  } = useApp();

  const [presetDrawerOpen, setPresetDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftMins, setDraftMins] = useState(25);
  const [draftColor, setDraftColor] = useState(resolvedColors.accent);
  const [draftTracker, setDraftTracker] = useState<string>("");
  const [draftXp, setDraftXp] = useState(30);
  const [draftCr, setDraftCr] = useState(15);

  const nonCtTrackers = data.trackers.filter((t) => !t.isColdTurkey);

  const openNewPreset = () => {
    setEditingId("new");
    setDraftName("");
    setDraftMins(25);
    setDraftColor(resolvedColors.accent);
    setDraftTracker("");
    setDraftXp(30);
    setDraftCr(15);
    setPresetDrawerOpen(true);
  };

  const openEditPreset = (p: FocusPreset) => {
    setEditingId(p.id);
    setDraftName(p.name);
    setDraftMins(p.durationMinutes);
    setDraftColor(p.color);
    setDraftTracker(p.linkedTrackerId ?? "");
    setDraftXp(p.xp);
    setDraftCr(p.credits);
    setPresetDrawerOpen(true);
  };

  const savePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    const payload = {
      name: draftName.trim(),
      durationMinutes: Math.max(1, Math.round(draftMins)),
      color: draftColor,
      linkedTrackerId: draftTracker || undefined,
      xp: Math.max(0, Math.round(draftXp)),
      credits: Math.max(0, Math.round(draftCr)),
    };
    if (editingId === "new") {
      addFocusPreset(payload);
    } else if (editingId) {
      updateFocusPreset(editingId, payload);
    }
    setEditingId(null);
  };

  const remainingSeconds =
    activeFocus?.mode === "countdown"
      ? Math.max(0, activeFocus.durationSeconds - activeFocus.elapsedSeconds)
      : activeFocus?.elapsedSeconds ?? 0;

  return (
    <>
      <section className="surface-card relative overflow-hidden rounded-2xl p-4">
        {/* Subtle ambient accent edge */}
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-20 blur-3xl"
          style={{
            backgroundColor: activeFocus?.color ?? resolvedColors.accent,
          }}
        />

        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-bold tracking-tight text-ink">Living Focus HUD</h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setPresetDrawerOpen(true);
              }}
              className="rounded-lg border border-borderline bg-elevated/60 px-2 py-1 text-[11px] font-medium text-muted transition hover:text-ink"
            >
              Manage Presets
            </button>
            <button
              type="button"
              onClick={openNewPreset}
              className="flex h-6 w-6 items-center justify-center rounded-lg border border-dashed border-borderline text-muted transition hover:border-accent hover:text-accent"
              title="Add custom timer preset"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* If a focus session is currently running/paused in background */}
        {activeFocus ? (
          <div
            className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3"
            style={{
              borderColor: `${activeFocus.color}55`,
              backgroundColor: `${activeFocus.color}12`,
            }}
          >
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${activeFocus.running ? "animate-pulse" : ""}`}
                  style={{ backgroundColor: activeFocus.color }}
                />
                <span className="text-xs font-semibold text-ink">{activeFocus.label}</span>
                <span className="rounded bg-card/70 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                  {activeFocus.mode === "open-flow" ? "OPEN FLOW" : "COUNTDOWN"}
                </span>
              </div>
              <div
                className="mt-1 font-mono text-2xl font-bold tabular-nums tracking-tight"
                style={{ color: activeFocus.color }}
              >
                {formatSeconds(remainingSeconds)}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleFocusRunning}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-card text-ink transition hover:bg-elevated"
                title={activeFocus.running ? "Pause" : "Resume"}
              >
                {activeFocus.running ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setFocusInSanctuary(true)}
                className="flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-canvas transition hover:brightness-105"
                style={{ backgroundColor: activeFocus.color }}
                title="Expand Focus Sanctuary"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Sanctuary</span>
              </button>
              <button
                type="button"
                onClick={completeFocusNow}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-success/40 bg-success/15 text-success transition hover:bg-success/25"
                title="Complete & log now"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={cancelFocus}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-danger/35 bg-danger/10 text-danger transition hover:bg-danger/20"
                title="Cancel session"
              >
                <Square className="h-3 w-3" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {data.focusPresets.map((preset) => {
              const linked = preset.linkedTrackerId
                ? data.trackers.find((t) => t.id === preset.linkedTrackerId)
                : null;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => startPresetFocus(preset)}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-borderline/80 bg-elevated/50 p-2.5 text-left transition hover:-translate-y-0.5 hover:border-borderline hover:bg-elevated"
                >
                  <span
                    className="absolute inset-x-0 top-0 h-0.5 opacity-80 transition group-hover:h-1"
                    style={{ backgroundColor: preset.color }}
                  />
                  <div className="flex items-start justify-between gap-1">
                    <span className="truncate text-xs font-semibold text-ink">{preset.name}</span>
                    <Play
                      className="h-3 w-3 shrink-0 opacity-0 transition group-hover:opacity-100"
                      style={{ color: preset.color }}
                    />
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-1">
                    <span
                      className="font-mono text-base font-bold tabular-nums"
                      style={{ color: preset.color }}
                    >
                      {preset.durationMinutes}m
                    </span>
                    {linked && (
                      <span className="truncate text-[10px] text-muted">{linked.name}</span>
                    )}
                  </div>
                </button>
              );
            })}

            {/* Open Flow Count-Up Mode */}
            <button
              type="button"
              onClick={() => startOpenFlow("Open Flow", undefined, resolvedColors.secondary)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-dashed border-borderline bg-elevated/25 p-2.5 text-left transition hover:-translate-y-0.5 hover:border-secondary/70 hover:bg-elevated/60"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">Open Flow</span>
                <InfinityIcon className="h-3.5 w-3.5 text-secondary" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-mono text-sm font-bold text-secondary">Count-up</span>
                <span className="text-[10px] text-muted">Stopwatch</span>
              </div>
            </button>
          </div>
        )}
      </section>

      {/* Preset Manager Slide-over Drawer */}
      <Drawer
        open={presetDrawerOpen}
        onClose={() => {
          setPresetDrawerOpen(false);
          setEditingId(null);
        }}
        title="Custom Focus Timer Presets"
        subtitle="Add, rename, recolor, adjust durations, or link any preset to auto-bump a tracker."
      >
        <div className="flex flex-col gap-4">
          {/* List existing presets */}
          <div className="flex flex-col gap-2">
            {data.focusPresets.map((preset) => {
              const linked = data.trackers.find((t) => t.id === preset.linkedTrackerId);
              return (
                <div
                  key={preset.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-borderline/80 bg-elevated/50 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: preset.color }}
                    />
                    <div>
                      <div className="text-xs font-semibold text-ink">
                        {preset.name}{" "}
                        <span className="font-mono text-muted">· {preset.durationMinutes}m</span>
                      </div>
                      <div className="font-mono text-[10px] text-muted">
                        {linked ? `Links → ${linked.name}` : "No linked tracker"} · +{preset.xp} XP ·
                        +{preset.credits} CR
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditPreset(preset)}
                      className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-ink"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFocusPreset(preset.id)}
                      className="rounded-lg p-1.5 text-muted hover:bg-danger/15 hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add/Edit form */}
          {editingId ? (
            <form
              onSubmit={savePreset}
              className="flex flex-col gap-3 rounded-xl border border-accent/35 bg-elevated/40 p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-ink">
                  {editingId === "new" ? "New Timer Preset" : "Edit Timer Preset"}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="text-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-muted">Preset Name</span>
                <input
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="e.g. DSA Drill"
                  className="rounded-lg border border-borderline bg-card px-3 py-1.5 text-xs text-ink outline-none focus:border-accent"
                  required
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-muted">Duration (minutes)</span>
                  <input
                    type="number"
                    min={1}
                    max={360}
                    value={draftMins}
                    onChange={(e) => setDraftMins(Number(e.target.value))}
                    className="rounded-lg border border-borderline bg-card px-3 py-1.5 font-mono text-xs text-ink outline-none focus:border-accent"
                  />
                </label>
                <div className="flex flex-col justify-end">
                  <ColorPicker value={draftColor} onChange={setDraftColor} label="Color" compact />
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-muted">
                  Auto-bump Linked Tracker (optional)
                </span>
                <select
                  value={draftTracker}
                  onChange={(e) => setDraftTracker(e.target.value)}
                  className="rounded-lg border border-borderline bg-card px-3 py-1.5 text-xs text-ink outline-none focus:border-accent"
                >
                  <option value="">None</option>
                  {nonCtTrackers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.unit})
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-muted">XP Reward</span>
                  <input
                    type="number"
                    min={0}
                    value={draftXp}
                    onChange={(e) => setDraftXp(Number(e.target.value))}
                    className="rounded-lg border border-borderline bg-card px-3 py-1.5 font-mono text-xs text-ink outline-none focus:border-accent"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-muted">Credits Reward</span>
                  <input
                    type="number"
                    min={0}
                    value={draftCr}
                    onChange={(e) => setDraftCr(Number(e.target.value))}
                    className="rounded-lg border border-borderline bg-card px-3 py-1.5 font-mono text-xs text-ink outline-none focus:border-accent"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="mt-1 rounded-xl bg-accent py-2 text-xs font-semibold text-canvas transition hover:brightness-105"
              >
                Save Preset
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={openNewPreset}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-borderline py-2.5 text-xs font-medium text-muted transition hover:border-accent hover:text-accent"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Custom Timer Preset</span>
            </button>
          )}
        </div>
      </Drawer>
    </>
  );
}
