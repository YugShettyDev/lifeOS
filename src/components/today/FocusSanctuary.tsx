import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CloudRain,
  Minimize2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  X,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import type { AmbientSound, SanctuaryStyle } from "../../types";
import { formatSeconds } from "../../utils/date";
import { rgba } from "../../utils/color";

const STYLES: Array<{ id: SanctuaryStyle; label: string }> = [
  { id: "aurora", label: "Aurora Mesh" },
  { id: "starfield", label: "Starfield" },
  { id: "breathing", label: "Skill Glow" },
];

const SOUNDS: Array<{ id: AmbientSound; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "none", label: "Silent", icon: VolumeX },
  { id: "brown", label: "Brown Noise", icon: Wind },
  { id: "rain", label: "Soft Rain", icon: CloudRain },
];

export function FocusSanctuary() {
  const {
    data,
    activeFocus,
    toggleFocusRunning,
    setFocusInSanctuary,
    cancelFocus,
    completeFocusNow,
    updateSettings,
    setAmbientSoundMode,
    setAmbientSoundVolume,
    addBrainDump,
    pushToast,
  } = useApp();

  const [parkedThought, setParkedThought] = useState("");

  // Deterministic subtle stars for starfield mode
  const stars = useMemo(
    () =>
      Array.from({ length: 58 }, (_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 100}%`,
        top: `${(i * 53 + 7) % 100}%`,
        size: (i % 3) + 1,
        delay: `${(i % 9) * 0.65}s`,
        duration: `${3.2 + (i % 5) * 0.9}s`,
      })),
    []
  );

  const handleParkThought = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parkedThought.trim() || !activeFocus) return;
    addBrainDump(parkedThought, activeFocus.dateKey);
    setParkedThought("");
    pushToast("Thought parked in Brain Dump.", "info");
  };

  if (!activeFocus || !activeFocus.inSanctuary) return null;

  const isCountdown = activeFocus.mode === "countdown";
  const displaySeconds = isCountdown
    ? Math.max(0, activeFocus.durationSeconds - activeFocus.elapsedSeconds)
    : activeFocus.elapsedSeconds;

  const progress = isCountdown
    ? Math.min(1, activeFocus.elapsedSeconds / Math.max(1, activeFocus.durationSeconds))
    : (activeFocus.elapsedSeconds % 60) / 60;

  const linkedTracker = activeFocus.linkedTrackerId
    ? data.trackers.find((t) => t.id === activeFocus.linkedTrackerId)
    : null;
  const themeColor = linkedTracker?.color ?? activeFocus.color;
  const styleMode = data.settings.sanctuaryStyle;

  const radius = 148;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - progress * circumference;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.28 }}
        className="fixed inset-0 z-[70] flex flex-col justify-between overflow-hidden bg-[#080C14] text-[#EAE6DF]"
      >
        {/* Background Ambient Visual Layer */}
        {styleMode === "aurora" && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="animate-aurora-1 absolute -left-32 -top-32 h-[65vw] w-[65vw] rounded-full blur-[130px]"
              style={{ backgroundColor: rgba(themeColor, 0.28) }}
            />
            <div
              className="animate-aurora-2 absolute -bottom-40 -right-24 h-[60vw] w-[60vw] rounded-full blur-[140px]"
              style={{ backgroundColor: rgba(themeColor, 0.18) }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,12,20,0.68)_78%)]" />
          </div>
        )}

        {styleMode === "starfield" && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute inset-0 opacity-35"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${rgba(themeColor, 0.26)}, transparent 58%)`,
              }}
            />
            {stars.map((s) => (
              <span
                key={s.id}
                className="absolute rounded-full bg-white"
                style={{
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  animation: `twinkle ${s.duration} ease-in-out ${s.delay} infinite`,
                }}
              />
            ))}
          </div>
        )}

        {styleMode === "breathing" && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
            <div
              className="animate-breathe h-[540px] w-[540px] rounded-full blur-[95px]"
              style={{ backgroundColor: rgba(themeColor, 0.36) }}
            />
            <div
              className="animate-breathe absolute h-[320px] w-[320px] rounded-full border opacity-40"
              style={{ borderColor: themeColor, animationDelay: "0.8s" }}
            />
          </div>
        )}

        {/* Top Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4" style={{ color: themeColor }} />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/75">
              Focus Sanctuary
            </span>
            {linkedTracker && (
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: rgba(themeColor, 0.2),
                  color: themeColor,
                  border: `1px solid ${rgba(themeColor, 0.35)}`,
                }}
              >
                Auto-logs → {linkedTracker.name}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Background Style Switcher */}
            <div className="flex items-center rounded-xl border border-white/10 bg-white/5 p-1 backdrop-blur-md">
              {STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => updateSettings({ sanctuaryStyle: st.id })}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                    styleMode === st.id
                      ? "bg-white/15 text-white"
                      : "text-white/55 hover:text-white"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setFocusInSanctuary(false)}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Minimize</span>
            </button>
          </div>
        </div>

        {/* Center Timer Ring */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4">
          <p className="mb-5 text-sm font-medium tracking-wide text-white/75">
            {activeFocus.label}
          </p>

          <div className="relative flex items-center justify-center">
            <svg width={332} height={332} className="-rotate-90">
              <circle
                cx={166}
                cy={166}
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={7}
              />
              <circle
                cx={166}
                cy={166}
                r={radius}
                fill="none"
                stroke={themeColor}
                strokeWidth={7}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{
                  transition: "stroke-dashoffset 0.85s linear",
                  filter: `drop-shadow(0 0 14px ${rgba(themeColor, 0.55)})`,
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-6xl font-bold tabular-nums tracking-tight text-white">
                {formatSeconds(displaySeconds)}
              </span>
              <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-white/55">
                {isCountdown
                  ? activeFocus.running
                    ? "Remaining"
                    : "Paused"
                  : activeFocus.running
                  ? "Open Flow"
                  : "Paused"}
              </span>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={cancelFocus}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 transition hover:bg-danger/20 hover:text-white"
              title="Discard session"
            >
              <X className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleFocusRunning}
              className="flex h-14 w-14 items-center justify-center rounded-full text-[#0D131F] shadow-xl transition hover:scale-105"
              style={{
                backgroundColor: themeColor,
                boxShadow: `0 0 36px ${rgba(themeColor, 0.45)}`,
              }}
              title={activeFocus.running ? "Pause" : "Resume"}
            >
              {activeFocus.running ? (
                <Pause className="h-6 w-6" />
              ) : (
                <Play className="ml-0.5 h-6 w-6" />
              )}
            </button>

            <button
              type="button"
              onClick={completeFocusNow}
              className="flex h-11 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 text-xs font-semibold text-white transition hover:bg-success/30"
              title="Finish & log this session now"
            >
              <Check className="h-4 w-4" />
              <span>Finish & Log</span>
            </button>
          </div>
        </div>

        {/* Bottom: Ambient Sound Controls + 1-line Park a Thought */}
        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col gap-3 px-6 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5 backdrop-blur-md">
            {SOUNDS.map((s) => {
              const Icon = s.icon;
              const active = data.settings.ambientSound === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setAmbientSoundMode(s.id)}
                  className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition ${
                    active ? "bg-white/15 text-white" : "text-white/55 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{s.label}</span>
                </button>
              );
            })}
            {data.settings.ambientSound !== "none" && (
              <div className="flex items-center gap-1.5 px-2">
                <Volume2 className="h-3.5 w-3.5 text-white/55" />
                <input
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={data.settings.ambientVolume}
                  onChange={(e) => setAmbientSoundVolume(Number(e.target.value))}
                  className="w-16"
                />
              </div>
            )}
          </div>

          <form onSubmit={handleParkThought} className="flex-1 sm:max-w-sm">
            <input
              value={parkedThought}
              onChange={(e) => setParkedThought(e.target.value)}
              placeholder="Park a Thought → straight to Brain Dump..."
              className="w-full rounded-2xl border border-white/12 bg-white/6 px-4 py-2.5 text-xs text-white placeholder:text-white/45 backdrop-blur-md outline-none transition focus:border-white/35 focus:bg-white/10"
            />
          </form>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
