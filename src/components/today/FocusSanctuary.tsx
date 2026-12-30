import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CloudRain,
  Minimize2,
  Pause,
  PictureInPicture2,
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
import { getContrastText, mixHex, rgba } from "../../utils/color";

const BASE_STYLES: Array<{ id: SanctuaryStyle; label: string }> = [
  { id: "aurora", label: "Aurora" },
  { id: "starfield", label: "Starfield" },
  { id: "breathing", label: "Breath" },
];

const SOUNDS: Array<{ id: AmbientSound; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "none", label: "Silent", icon: VolumeX },
  { id: "brown", label: "Brown Noise", icon: Wind },
  { id: "rain", label: "Rain", icon: CloudRain },
];

export function FocusSanctuary() {
  const {
    data,
    activeFocus,
    toggleFocusRunning,
    setFocusInSanctuary,
    enterFloatingWidget,
    cancelFocus,
    completeFocusNow,
    updateSettings,
    setAmbientSoundMode,
    setAmbientSoundVolume,
    addBrainDump,
    pushToast,
    resolvedColors,
    isLightMode,
  } = useApp();

  const [parkedThought, setParkedThought] = useState("");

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
  const coverImage = data.settings.coverImage ?? null;
  const styles: Array<{ id: SanctuaryStyle; label: string }> = coverImage
    ? [...BASE_STYLES, { id: "cover", label: "Cover" }]
    : BASE_STYLES;
  const styleMode =
    data.settings.sanctuaryStyle === "cover" && !coverImage
      ? "aurora"
      : data.settings.sanctuaryStyle;

  // Dynamically derive sanctuary surface from active theme so it NEVER ignores your colors
  const bgSurface = isLightMode
    ? mixHex(resolvedColors.canvas, themeColor, 0.08)
    : mixHex(resolvedColors.canvas, themeColor, 0.06);
  const fgColor = resolvedColors.text;
  const fgMuted = resolvedColors.muted;
  const pillBg = isLightMode ? "rgba(255,255,255,0.68)" : "rgba(255,255,255,0.08)";
  const pillRing = isLightMode ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.12)";

  const radius = 152;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - progress * circumference;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.28 }}
        className="fixed inset-0 z-[70] flex flex-col justify-between overflow-hidden"
        style={{ backgroundColor: bgSurface, color: fgColor }}
      >
        {styleMode === "cover" && coverImage && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src={coverImage}
              alt=""
              className="h-full w-full scale-110 object-cover opacity-50 blur-3xl saturate-150"
            />
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${rgba(bgSurface, 0.35)}, ${rgba(bgSurface, 0.85)} 80%)`,
              }}
            />
          </div>
        )}

        {styleMode === "aurora" && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="animate-aurora-1 absolute -left-32 -top-32 h-[65vw] w-[65vw] rounded-full blur-[130px]"
              style={{ backgroundColor: rgba(themeColor, isLightMode ? 0.22 : 0.28) }}
            />
            <div
              className="animate-aurora-2 absolute -bottom-40 -right-24 h-[60vw] w-[60vw] rounded-full blur-[140px]"
              style={{ backgroundColor: rgba(resolvedColors.secondary, isLightMode ? 0.16 : 0.2) }}
            />
          </div>
        )}

        {styleMode === "starfield" && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${rgba(themeColor, 0.28)}, transparent 58%)`,
              }}
            />
            {stars.map((s) => (
              <span
                key={s.id}
                className="absolute rounded-full"
                style={{
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  backgroundColor: isLightMode ? themeColor : "#FFFFFF",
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
              style={{ backgroundColor: rgba(themeColor, isLightMode ? 0.26 : 0.34) }}
            />
            <div
              className="animate-breathe absolute h-[320px] w-[320px] rounded-full border opacity-35"
              style={{ borderColor: themeColor, animationDelay: "0.8s" }}
            />
          </div>
        )}

        {/* Top Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-8 py-6">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4" style={{ color: themeColor }} />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: fgMuted }}>
              Sanctuary
            </span>
            {linkedTracker && (
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: rgba(themeColor, 0.16),
                  color: themeColor,
                }}
              >
                → {linkedTracker.name}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div
              className="flex items-center rounded-full p-1 backdrop-blur-xl"
              style={{ backgroundColor: pillBg, boxShadow: `0 0 0 1px ${pillRing} inset` }}
            >
              {styles.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => updateSettings({ sanctuaryStyle: st.id })}
                  className="rounded-full px-3 py-1 text-[11px] font-medium transition"
                  style={
                    styleMode === st.id
                      ? { backgroundColor: themeColor, color: getContrastText(themeColor) }
                      : { color: fgMuted }
                  }
                >
                  {st.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={enterFloatingWidget}
              className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium backdrop-blur-xl transition hover:scale-[1.02]"
              style={{
                backgroundColor: pillBg,
                color: fgColor,
                boxShadow: `0 0 0 1px ${pillRing} inset`,
              }}
              title="Minimize as Always-On-Top Floating Widget"
            >
              <PictureInPicture2 className="h-3.5 w-3.5" style={{ color: themeColor }} />
              <span>Float</span>
            </button>

            <button
              type="button"
              onClick={() => setFocusInSanctuary(false)}
              className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium backdrop-blur-xl transition hover:scale-[1.02]"
              style={{
                backgroundColor: pillBg,
                color: fgColor,
                boxShadow: `0 0 0 1px ${pillRing} inset`,
              }}
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Minimize</span>
            </button>
          </div>
        </div>

        {/* Center StandBy Ring */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4">
          <p className="mb-5 text-sm font-medium tracking-wide" style={{ color: fgMuted }}>
            {activeFocus.label}
          </p>

          <div className="relative flex items-center justify-center">
            <svg width={340} height={340} className="-rotate-90">
              <circle
                cx={170}
                cy={170}
                r={radius}
                fill="none"
                stroke={rgba(fgColor, 0.08)}
                strokeWidth={6}
              />
              <circle
                cx={170}
                cy={170}
                r={radius}
                fill="none"
                stroke={themeColor}
                strokeWidth={6}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{
                  transition: "stroke-dashoffset 0.85s linear",
                  filter: `drop-shadow(0 0 16px ${rgba(themeColor, 0.45)})`,
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-6xl font-bold tabular-nums tracking-tight" style={{ color: fgColor }}>
                {formatSeconds(displaySeconds)}
              </span>
              <span
                className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em]"
                style={{ color: fgMuted }}
              >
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

          <div className="mt-9 flex items-center gap-3">
            <button
              type="button"
              onClick={cancelFocus}
              className="flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-xl transition hover:scale-105"
              style={{ backgroundColor: pillBg, color: fgMuted, boxShadow: `0 0 0 1px ${pillRing} inset` }}
              title="Discard session"
            >
              <X className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleFocusRunning}
              className="flex h-14 w-14 items-center justify-center rounded-full shadow-xl transition hover:scale-105"
              style={{
                backgroundColor: themeColor,
                color: getContrastText(themeColor),
                boxShadow: `0 12px 36px -8px ${rgba(themeColor, 0.55)}`,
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
              className="flex h-11 items-center gap-1.5 rounded-full px-4 text-xs font-semibold backdrop-blur-xl transition hover:scale-[1.02]"
              style={{ backgroundColor: pillBg, color: fgColor, boxShadow: `0 0 0 1px ${pillRing} inset` }}
              title="Finish & log now"
            >
              <Check className="h-4 w-4 text-success" />
              <span>Finish</span>
            </button>
          </div>
        </div>

        {/* Bottom controls */}
        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col gap-3 px-8 pb-7 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap items-center gap-1.5 rounded-full p-1.5 backdrop-blur-xl"
            style={{ backgroundColor: pillBg, boxShadow: `0 0 0 1px ${pillRing} inset` }}
          >
            {SOUNDS.map((s) => {
              const Icon = s.icon;
              const active = data.settings.ambientSound === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setAmbientSoundMode(s.id)}
                  className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition"
                  style={
                    active
                      ? { backgroundColor: themeColor, color: getContrastText(themeColor) }
                      : { color: fgMuted }
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{s.label}</span>
                </button>
              );
            })}
            {data.settings.ambientSound !== "none" && (
              <div className="flex items-center gap-1.5 px-2">
                <Volume2 className="h-3.5 w-3.5" style={{ color: fgMuted }} />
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
              placeholder="Park a thought → Brain Dump…"
              className="w-full rounded-full px-4 py-2.5 text-xs backdrop-blur-xl outline-none transition"
              style={{
                backgroundColor: pillBg,
                color: fgColor,
                boxShadow: `0 0 0 1px ${pillRing} inset`,
              }}
            />
          </form>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
