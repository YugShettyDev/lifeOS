import React, { useState } from "react";
import {
  Check,
  Infinity as InfinityIcon,
  Maximize2,
  Pause,
  Pencil,
  PictureInPicture2,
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
import { getContrastText } from "../../utils/color";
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
    enterFloatingWidget,
    cancelFocus,
    completeFocusNow,
    addFocusPreset,
    updateFocusPreset,
    deleteFocusPreset,
    logManualFocusSession,
    selectedDateKey,
    resolvedColors,
  } = useApp();

  const [manualOpen, setManualOpen] = useState(false);
  const [manualLabel, setManualLabel] = useState("");
  const [manualMins, setManualMins] = useState(45);
  const [manualTracker, setManualTracker] = useState("");
  const [manualColor, setManualColor] = useState(resolvedColors.accent);
  const [manualDate, setManualDate] = useState(selectedDateKey);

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
    if (editingId === "new") addFocusPreset(payload);
    else if (editingId) updateFocusPreset(editingId, payload);
    setEditingId(null);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    logManualFocusSession({
      label: manualLabel,
      durationMinutes: manualMins,
      linkedTrackerId: manualTracker || undefined,
      color: manualColor,
      dateKey: manualDate,
    });
    setManualOpen(false);
  };

  const remainingSeconds =
    activeFocus?.mode === "countdown"
      ? Math.max(0, activeFocus.durationSeconds - activeFocus.elapsedSeconds)
      : activeFocus?.elapsedSeconds ?? 0;

  return (
    <>
      <section className="surface-card relative overflow-hidden rounded-[22px] p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-accent" />
            <h2 className="text-[15px] font-semibold tracking-tight text-ink">Focus</h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setManualLabel("");
                setManualMins(45);
                setManualTracker("");
                setManualColor(resolvedColors.accent);
                setManualDate(selectedDateKey);
                setManualOpen(true);
              }}
              className="rounded-full bg-elevated/70 px-3 py-1 text-[11px] font-medium text-ink/85 transition hover:bg-elevated"
              title="Log an offline study or focus block"
            >
              + Log
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setPresetDrawerOpen(true);
              }}
              className="rounded-full bg-elevated/70 px-3 py-1 text-[11px] font-medium text-muted transition hover:bg-elevated hover:text-ink"
            >
              Presets
            </button>
            <button
              type="button"
              onClick={openNewPreset}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-elevated/70 text-muted transition hover:bg-elevated hover:text-ink"
              title="Add custom preset"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {activeFocus ? (
          <div
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
            style={{ backgroundColor: `${activeFocus.color}16` }}
          >
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${activeFocus.running ? "animate-pulse" : ""}`}
                  style={{ backgroundColor: activeFocus.color }}
                />
                <span className="text-xs font-semibold text-ink">{activeFocus.label}</span>
              </div>
              <div
                className="mt-1 font-mono text-3xl font-bold tabular-nums tracking-tight"
                style={{ color: activeFocus.color }}
              >
                {formatSeconds(remainingSeconds)}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleFocusRunning}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-ink shadow-sm transition hover:scale-105"
              >
                {activeFocus.running ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={enterFloatingWidget}
                className="flex h-9 items-center gap-1.5 rounded-full bg-card px-3 text-xs font-medium text-ink shadow-sm transition hover:scale-105"
                title="Minimize as Always-On-Top Floating Widget"
              >
                <PictureInPicture2 className="h-3.5 w-3.5" style={{ color: activeFocus.color }} />
                <span>Float</span>
              </button>
              <button
                type="button"
                onClick={() => setFocusInSanctuary(true)}
                className="flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold shadow-sm transition hover:brightness-105"
                style={{
                  backgroundColor: activeFocus.color,
                  color: getContrastText(activeFocus.color),
                }}
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Sanctuary</span>
              </button>
              <button
                type="button"
                onClick={completeFocusNow}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-success/15 text-success transition hover:bg-success/25"
                title="Complete & log now"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={cancelFocus}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-danger/12 text-danger transition hover:bg-danger/22"
                title="Cancel session"
              >
                <Square className="h-3 w-3" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {data.focusPresets.map((preset) => {
              const linked = preset.linkedTrackerId
                ? data.trackers.find((t) => t.id === preset.linkedTrackerId)
                : null;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => startPresetFocus(preset)}
                  className="group flex flex-col justify-between rounded-2xl bg-elevated/55 p-3.5 text-left transition hover:-translate-y-0.5 hover:bg-elevated"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: preset.color }}
                    />
                    <Play
                      className="h-3 w-3 opacity-0 transition group-hover:opacity-100"
                      style={{ color: preset.color }}
                    />
                  </div>
                  <div className="mt-3">
                    <div className="truncate text-[13px] font-semibold text-ink">
                      {preset.name}
                    </div>
                    <div className="mt-0.5 flex items-baseline justify-between gap-1">
                      <span
                        className="font-mono text-sm font-bold tabular-nums"
                        style={{ color: preset.color }}
                      >
                        {preset.durationMinutes}m
                      </span>
                      {linked && (
                        <span className="truncate text-[10px] text-muted">{linked.name}</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => startOpenFlow("Open Flow", undefined, resolvedColors.secondary)}
              className="group flex flex-col justify-between rounded-2xl bg-elevated/35 p-3.5 text-left ring-1 ring-inset ring-borderline/60 transition hover:-translate-y-0.5 hover:bg-elevated/65"
            >
              <InfinityIcon className="h-3.5 w-3.5 text-secondary" />
              <div className="mt-3">
                <div className="text-[13px] font-semibold text-ink">Open Flow</div>
                <div className="mt-0.5 font-mono text-xs font-medium text-secondary">
                  Stopwatch
                </div>
              </div>
            </button>
          </div>
        )}
      </section>

      <Drawer
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        title="Log Offline Focus Session"
        subtitle="Credit study blocks you completed away from the screen (notebook, library, Cold Turkey)."
      >
        <form onSubmit={handleManualSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Session Label</span>
            <input
              value={manualLabel}
              onChange={(e) => setManualLabel(e.target.value)}
              placeholder="e.g. Offline Math Drills"
              autoFocus
              className="rounded-xl bg-elevated/70 px-3 py-2 text-sm text-ink outline-none ring-1 ring-borderline/60 focus:ring-accent"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Duration (minutes)</span>
              <input
                type="number"
                min={1}
                max={720}
                value={manualMins}
                onChange={(e) => setManualMins(Number(e.target.value))}
                className="rounded-xl bg-elevated/70 px-3 py-2 font-mono text-sm text-ink outline-none ring-1 ring-borderline/60"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Date</span>
              <input
                type="date"
                value={manualDate}
                onChange={(e) => setManualDate(e.target.value)}
                className="rounded-xl bg-elevated/70 px-3 py-2 font-mono text-xs text-ink outline-none ring-1 ring-borderline/60"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Auto-bump Tracker (optional)</span>
            <select
              value={manualTracker}
              onChange={(e) => {
                setManualTracker(e.target.value);
                const t = nonCtTrackers.find((x) => x.id === e.target.value);
                if (t) setManualColor(t.color);
              }}
              className="rounded-xl bg-elevated/70 px-3 py-2 text-xs text-ink outline-none ring-1 ring-borderline/60"
            >
              <option value="">None</option>
              {nonCtTrackers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.unit})
                </option>
              ))}
            </select>
          </label>
          <ColorPicker value={manualColor} onChange={setManualColor} label="Accent Color" />
          <div className="flex flex-wrap gap-1.5">
            {[15, 25, 30, 45, 60, 90, 120].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setManualMins(m)}
                className={`rounded-full px-2.5 py-1 font-mono text-[11px] transition ${
                  manualMins === m ? "accent-btn font-semibold" : "bg-elevated/65 text-muted hover:text-ink"
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="accent-btn mt-1 rounded-xl py-2.5 text-xs font-semibold hover:brightness-105"
          >
            Log {manualMins}m Focus Block
          </button>
        </form>
      </Drawer>

      <Drawer
        open={presetDrawerOpen}
        onClose={() => {
          setPresetDrawerOpen(false);
          setEditingId(null);
        }}
        title="Focus Presets"
        subtitle="Rename, recolor, adjust duration, or link any preset to auto-bump a tracker."
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {data.focusPresets.map((preset) => {
              const linked = data.trackers.find((t) => t.id === preset.linkedTrackerId);
              return (
                <div
                  key={preset.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-elevated/55 px-3.5 py-2.5"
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
                        {linked ? `→ ${linked.name}` : "Unlinked"} · +{preset.xp} XP · +{preset.credits} CR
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
                      className="rounded-lg p-1.5 text-muted hover:bg-danger/12 hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {editingId ? (
            <form
              onSubmit={savePreset}
              className="flex flex-col gap-3 rounded-2xl bg-elevated/55 p-4 ring-1 ring-accent/35"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-ink">
                  {editingId === "new" ? "New Preset" : "Edit Preset"}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="text-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Preset name"
                className="rounded-xl bg-card px-3 py-2 text-xs text-ink outline-none ring-1 ring-borderline/60 focus:ring-accent"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-muted">Minutes</span>
                  <input
                    type="number"
                    min={1}
                    max={360}
                    value={draftMins}
                    onChange={(e) => setDraftMins(Number(e.target.value))}
                    className="rounded-xl bg-card px-3 py-1.5 font-mono text-xs text-ink outline-none ring-1 ring-borderline/60"
                  />
                </label>
                <div className="flex flex-col justify-end">
                  <ColorPicker value={draftColor} onChange={setDraftColor} label="Color" compact />
                </div>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-muted">Linked Tracker</span>
                <select
                  value={draftTracker}
                  onChange={(e) => setDraftTracker(e.target.value)}
                  className="rounded-xl bg-card px-3 py-2 text-xs text-ink outline-none ring-1 ring-borderline/60"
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
                  <span className="text-[11px] font-medium text-muted">XP</span>
                  <input
                    type="number"
                    min={0}
                    value={draftXp}
                    onChange={(e) => setDraftXp(Number(e.target.value))}
                    className="rounded-xl bg-card px-3 py-1.5 font-mono text-xs text-ink outline-none ring-1 ring-borderline/60"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-muted">Credits</span>
                  <input
                    type="number"
                    min={0}
                    value={draftCr}
                    onChange={(e) => setDraftCr(Number(e.target.value))}
                    className="rounded-xl bg-card px-3 py-1.5 font-mono text-xs text-ink outline-none ring-1 ring-borderline/60"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="accent-btn mt-1 rounded-xl py-2 text-xs font-semibold transition hover:brightness-105"
              >
                Save Preset
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={openNewPreset}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-elevated/45 py-2.5 text-xs font-medium text-muted ring-1 ring-inset ring-borderline/60 transition hover:text-accent"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Custom Preset</span>
            </button>
          )}
        </div>
      </Drawer>
    </>
  );
}
