import React from "react";
import { Check, Maximize2, Pause, Play } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatSeconds } from "../../utils/date";
import { getContrastText, rgba } from "../../utils/color";
import { startNativeWindowDrag } from "../../utils/floatingWindow";
import { isTauriEnvironment } from "../../utils/storage";

export function FloatingFocusWidget() {
  const {
    data,
    activeFocus,
    isFloatingWidget,
    exitFloatingWidget,
    toggleFocusRunning,
    completeFocusNow,
    resolvedColors,
  } = useApp();

  if (!isFloatingWidget || !activeFocus) return null;

  const isCountdown = activeFocus.mode === "countdown";
  const displaySeconds = isCountdown
    ? Math.max(0, activeFocus.durationSeconds - activeFocus.elapsedSeconds)
    : activeFocus.elapsedSeconds;

  const progress = isCountdown
    ? Math.min(100, (activeFocus.elapsedSeconds / Math.max(1, activeFocus.durationSeconds)) * 100)
    : ((activeFocus.elapsedSeconds % 60) / 60) * 100;

  const linked = activeFocus.linkedTrackerId
    ? data.trackers.find((t) => t.id === activeFocus.linkedTrackerId)
    : null;
  const accent = linked?.color ?? activeFocus.color ?? resolvedColors.accent;
  const isNative = isTauriEnvironment();

  const handleDragMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only drag when grabbing the pill surface, not action buttons
    if ((e.target as HTMLElement).closest("button")) return;
    startNativeWindowDrag();
  };

  return (
    <div
      onMouseDown={handleDragMouseDown}
      data-tauri-drag-region
      className={
        isNative
          ? "fixed inset-0 flex cursor-grab flex-col justify-between overflow-hidden bg-card px-4 py-3 text-ink active:cursor-grabbing select-none"
          : "fixed bottom-5 right-5 z-[110] flex h-[78px] w-[304px] cursor-grab flex-col justify-between overflow-hidden rounded-[22px] bg-card/95 px-4 py-3 text-ink shadow-2xl ring-1 ring-borderline/70 backdrop-blur-2xl select-none"
      }
      style={{
        boxShadow: isNative
          ? `inset 0 0 0 1px ${rgba(accent, 0.25)}`
          : `0 18px 46px -14px rgba(0,0,0,0.45), inset 0 0 0 1px ${rgba(accent, 0.3)}`,
      }}
    >
      <div className="flex items-center justify-between gap-2.5" data-tauri-drag-region>
        {/* Left: Live dot + label + crisp timer */}
        <div className="min-w-0 flex-1" data-tauri-drag-region>
          <div className="flex items-center gap-1.5" data-tauri-drag-region>
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                activeFocus.running ? "animate-pulse" : "opacity-50"
              }`}
              style={{ backgroundColor: accent }}
            />
            <span className="truncate text-[11px] font-medium text-muted">
              {activeFocus.label}
            </span>
          </div>
          <div
            className="mt-0.5 font-mono text-[24px] font-bold leading-none tabular-nums tracking-tight"
            style={{ color: resolvedColors.text }}
            data-tauri-drag-region
          >
            {formatSeconds(displaySeconds)}
          </div>
        </div>

        {/* Right: Minimal tactile controls */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleFocusRunning}
            className="flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition hover:scale-105"
            style={{
              backgroundColor: accent,
              color: getContrastText(accent),
            }}
            title={activeFocus.running ? "Pause" : "Resume"}
          >
            {activeFocus.running ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="ml-0.5 h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={completeFocusNow}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-elevated text-success transition hover:bg-success/20"
            title="Finish & log session"
          >
            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
          </button>

          <button
            type="button"
            onClick={exitFloatingWidget}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-elevated text-muted transition hover:text-ink"
            title="Expand back to LifeOS"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom hairline progress bar */}
      <div className="h-[3px] w-full overflow-hidden rounded-full bg-borderline/60">
        <div
          className="h-full rounded-full transition-all duration-700 linear"
          style={{ width: `${progress}%`, backgroundColor: accent }}
        />
      </div>
    </div>
  );
}
