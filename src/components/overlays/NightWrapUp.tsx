import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Moon,
  ShieldCheck,
  ShieldX,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatReadableDate } from "../../utils/date";
import {
  getDayConsistency,
  getDayEarnedCreditsAndXp,
  getDayRecord,
} from "../../utils/metrics";

export function NightWrapUp() {
  const {
    data,
    todayKey,
    selectedDateKey,
    nightWrapUpOpen,
    setNightWrapUpOpen,
    setTrackerValue,
    setColdTurkeyStatus,
    setDayReflection,
    markDayWrappedUp,
    pushToast,
    resolvedColors,
  } = useApp();

  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [screenInput, setScreenInput] = useState(60);
  const [reflectionInput, setReflectionInput] = useState("");

  const screenTracker = useMemo(
    () =>
      data.trackers.find(
        (t) => t.mode === "limit" && !t.isColdTurkey
      ) ?? null,
    [data.trackers]
  );

  const ctTracker = useMemo(
    () => data.trackers.find((t) => t.isColdTurkey) ?? null,
    [data.trackers]
  );

  const record = useMemo(
    () => getDayRecord(data, selectedDateKey),
    [data, selectedDateKey]
  );

  useEffect(() => {
    if (nightWrapUpOpen) {
      setStep(0);
      if (screenTracker) {
        setScreenInput(record.trackerValues[screenTracker.id] ?? 0);
      }
      setReflectionInput(record.reflection ?? "");
    }
  }, [nightWrapUpOpen, screenTracker, record.trackerValues, record.reflection]);

  const consistency = useMemo(
    () => getDayConsistency(data, selectedDateKey),
    [data, selectedDateKey]
  );
  const earned = useMemo(
    () => getDayEarnedCreditsAndXp(data, selectedDateKey),
    [data, selectedDateKey]
  );

  const survivedColor = ctTracker?.color ?? resolvedColors.success;
  const lostColor = ctTracker?.lostColor ?? resolvedColors.danger;

  const handleSaveScreenAndNext = () => {
    if (screenTracker) {
      setTrackerValue(screenTracker.id, screenInput, selectedDateKey);
    }
    setStep(1);
  };

  const handleFinish = () => {
    setDayReflection(reflectionInput, selectedDateKey);
    markDayWrappedUp(selectedDateKey);
    setNightWrapUpOpen(false);
    pushToast(
      `Wrapped up ${formatReadableDate(selectedDateKey, todayKey)} · ${consistency.percent}% locked`,
      "success"
    );
  };

  return (
    <AnimatePresence>
      {nightWrapUpOpen && (
        <div className="fixed inset-0 z-[78] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNightWrapUpOpen(false)}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-borderline bg-card shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-borderline/80 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <Moon className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-ink">Night Wrap-up</h2>
                  <p className="text-[11px] text-muted">
                    {formatReadableDate(selectedDateKey, todayKey)} · Step {step + 1} of 3
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNightWrapUpOpen(false)}
                className="rounded-lg p-1.5 text-muted hover:bg-elevated hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Step Indicator */}
            <div className="flex gap-1 px-5 pt-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-1 flex-1 rounded-full transition-colors"
                  style={{
                    backgroundColor:
                      i <= step ? "rgb(var(--accent))" : "rgb(var(--border-color))",
                  }}
                />
              ))}
            </div>

            {/* Body */}
            <div className="p-5">
              {step === 0 && (
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                    <Smartphone className="h-4 w-4 text-accent" />
                    <span>
                      {screenTracker
                        ? `Log ${screenTracker.name}`
                        : "Mobile Screen Leisure Check"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {screenTracker
                      ? `Target limit: ≤ ${screenTracker.goal} ${screenTracker.unit}. Honest logging closes the day cleanly.`
                      : "Enter today's casual screen leisure time."}
                  </p>

                  <div className="mt-5 flex items-center gap-4">
                    <input
                      type="number"
                      min={0}
                      max={960}
                      value={screenInput}
                      onChange={(e) => setScreenInput(Math.max(0, Number(e.target.value)))}
                      className="w-28 rounded-xl border border-borderline bg-elevated px-3 py-2.5 text-center font-mono text-2xl font-bold text-ink outline-none focus:border-accent"
                    />
                    <div className="flex-1">
                      <input
                        type="range"
                        min={0}
                        max={screenTracker ? Math.max(240, screenTracker.goal * 2) : 240}
                        step={5}
                        value={screenInput}
                        onChange={(e) => setScreenInput(Number(e.target.value))}
                        className="w-full"
                      />
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {[30, 60, 90, 120, 150, 180].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setScreenInput(v)}
                            className={`rounded-lg px-2 py-1 font-mono text-[10px] transition ${
                              screenInput === v
                                ? "bg-accent text-canvas font-semibold"
                                : "border border-borderline bg-elevated text-muted hover:text-ink"
                            }`}
                          >
                            {v}m
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {screenTracker && (
                    <div
                      className={`mt-4 rounded-xl border px-3 py-2 text-xs font-medium ${
                        screenInput <= screenTracker.goal
                          ? "border-success/40 bg-success/10 text-success"
                          : "border-danger/40 bg-danger/10 text-danger"
                      }`}
                    >
                      {screenInput <= screenTracker.goal
                        ? `Within limit (${screenInput}/${screenTracker.goal} ${screenTracker.unit}). Counts positively toward consistency.`
                        : `Over limit by ${screenInput - screenTracker.goal} ${screenTracker.unit}. Logged honestly — reset tomorrow.`}
                    </div>
                  )}

                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      onClick={handleSaveScreenAndNext}
                      className="flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-canvas transition hover:brightness-105"
                    >
                      <span>Save & Continue</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                    <ShieldCheck className="h-4 w-4" style={{ color: survivedColor }} />
                    <span>{ctTracker?.name ?? "Cold Turkey"} Check-in</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    One click locks today’s discipline tile. Lost paints only today without erasing
                    past Survived squares.
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        setColdTurkeyStatus("survived", selectedDateKey, e);
                      }}
                      className={`flex flex-col items-center gap-2 rounded-2xl border p-5 transition ${
                        record.coldTurkey === "survived"
                          ? "text-white shadow-lg"
                          : "border-borderline bg-elevated/50 text-ink hover:bg-elevated"
                      }`}
                      style={
                        record.coldTurkey === "survived"
                          ? { backgroundColor: survivedColor, borderColor: survivedColor }
                          : undefined
                      }
                    >
                      <ShieldCheck
                        className="h-7 w-7"
                        style={
                          record.coldTurkey === "survived"
                            ? { color: "#fff" }
                            : { color: survivedColor }
                        }
                      />
                      <span className="text-sm font-bold">Survived</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        setColdTurkeyStatus("lost", selectedDateKey, e);
                      }}
                      className={`flex flex-col items-center gap-2 rounded-2xl border p-5 transition ${
                        record.coldTurkey === "lost"
                          ? "text-white shadow-lg"
                          : "border-borderline bg-elevated/50 text-ink hover:bg-elevated"
                      }`}
                      style={
                        record.coldTurkey === "lost"
                          ? { backgroundColor: lostColor, borderColor: lostColor }
                          : undefined
                      }
                    >
                      <ShieldX
                        className="h-7 w-7"
                        style={
                          record.coldTurkey === "lost"
                            ? { color: "#fff" }
                            : { color: lostColor }
                        }
                      />
                      <span className="text-sm font-bold">Lost</span>
                    </button>
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className="flex items-center gap-1 rounded-xl px-3 py-2 text-xs text-muted hover:bg-elevated hover:text-ink"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-canvas transition hover:brightness-105"
                    >
                      <span>View Summary</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <div className="flex flex-col items-center rounded-2xl border border-borderline bg-elevated/45 p-5 text-center">
                    <Sparkles className="h-6 w-6 text-accent" />
                    <div className="mt-2 font-mono text-4xl font-bold text-ink">
                      {consistency.percent}%
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted">
                      {consistency.locked
                        ? `Consistency threshold locked (≥ ${data.settings.consistencyThreshold}%)`
                        : `Partial momentum kept alive (${consistency.percent}%)`}
                    </div>

                    <div className="mt-4 grid w-full grid-cols-3 gap-2">
                      <div className="rounded-xl border border-borderline/70 bg-card/80 p-2.5">
                        <div className="font-mono text-sm font-bold text-accent">
                          +{earned.xp}
                        </div>
                        <div className="text-[10px] text-muted">XP Earned</div>
                      </div>
                      <div className="rounded-xl border border-borderline/70 bg-card/80 p-2.5">
                        <div className="font-mono text-sm font-bold text-success">
                          +{earned.credits}
                        </div>
                        <div className="text-[10px] text-muted">Credits</div>
                      </div>
                      <div className="rounded-xl border border-borderline/70 bg-card/80 p-2.5">
                        <div className="font-mono text-sm font-bold text-ink">
                          {record.focusSessions.reduce((s, f) => s + f.durationMinutes, 0)}m
                        </div>
                        <div className="text-[10px] text-muted">Focus Time</div>
                      </div>
                    </div>
                  </div>

                  <label className="mt-4 block">
                    <span className="mb-1.5 block text-[11px] font-medium text-muted">
                      1-Line Win or Reflection (optional)
                    </span>
                    <input
                      value={reflectionInput}
                      onChange={(e) => setReflectionInput(e.target.value)}
                      placeholder="What went well today, or what matters tomorrow?"
                      className="w-full rounded-xl bg-elevated/65 px-3.5 py-2.5 text-xs text-ink placeholder:text-muted/65 outline-none ring-1 ring-borderline/50 focus:ring-accent"
                    />
                  </label>

                  <div className="mt-5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="flex items-center gap-1 rounded-xl px-3 py-2 text-xs text-muted hover:bg-elevated hover:text-ink"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleFinish}
                      className="flex items-center gap-1.5 rounded-xl bg-success px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Close Out Day</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
