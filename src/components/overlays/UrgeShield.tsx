import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, Sparkles, X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { buildLastNDays } from "../../utils/date";
import { calculateTotals, getColdTurkeyStats, getDayRecord } from "../../utils/metrics";
import { getContrastText, mixHex, rgba } from "../../utils/color";

export function UrgeShield() {
  const {
    data,
    todayKey,
    urgeShieldOpen,
    setUrgeShieldOpen,
    setColdTurkeyStatus,
    pushToast,
    resolvedColors,
    isLightMode,
  } = useApp();

  const duration = Math.max(10, data.settings.urgeShieldSeconds || 60);
  const [remaining, setRemaining] = useState(duration);

  useEffect(() => {
    if (!urgeShieldOpen) return;
    setRemaining(duration);
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [urgeShieldOpen, duration]);

  const ctTracker = useMemo(
    () => data.trackers.find((t) => t.isColdTurkey) ?? null,
    [data.trackers]
  );
  const survivedColor = ctTracker?.color ?? resolvedColors.success;
  const lostColor = ctTracker?.lostColor ?? resolvedColors.danger;

  const stats = useMemo(() => getColdTurkeyStats(data, todayKey), [data, todayKey]);
  const totals = useMemo(() => calculateTotals(data), [data]);
  const last14 = useMemo(() => buildLastNDays(todayKey, 14), [todayKey]);

  const nextReward = useMemo(() => {
    const sorted = [...data.rewards].sort((a, b) => a.cost - b.cost);
    return sorted.find((r) => r.cost > totals.spendableCredits) ?? sorted[0] ?? null;
  }, [data.rewards, totals.spendableCredits]);

  const elapsed = duration - remaining;
  const cyclePos = elapsed % 14;
  const breathPhase =
    cyclePos < 4 ? "Inhale slowly" : cyclePos < 8 ? "Hold steady" : "Exhale completely";
  const breathScale = cyclePos < 4 ? 1.15 : cyclePos < 8 ? 1.15 : 0.88;
  const canClose = remaining === 0;

  const bgSurface = mixHex(resolvedColors.canvas, survivedColor, isLightMode ? 0.08 : 0.06);

  return (
    <AnimatePresence>
      {urgeShieldOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[92] flex flex-col items-center justify-center overflow-hidden p-6 backdrop-blur-2xl"
          style={{ backgroundColor: bgSurface, color: resolvedColors.text }}
        >
          <div
            className="pointer-events-none absolute h-[500px] w-[500px] rounded-full blur-[120px] transition-transform duration-1000 ease-in-out"
            style={{
              backgroundColor: rgba(survivedColor, isLightMode ? 0.22 : 0.26),
              transform: `scale(${breathScale})`,
            }}
          />

          <div className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
            <div
              className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: rgba(survivedColor, 0.16),
                color: survivedColor,
              }}
            >
              <ShieldCheck className="h-6 w-6" />
            </div>

            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
              Urge Shield
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink">
              {canClose ? "Wave passed. Your call." : breathPhase}
            </h2>
            <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted">
              Urges crest and fade inside a minute. Stay steady for what you’ve already built.
            </p>

            <div className="my-7 flex h-32 w-32 items-center justify-center rounded-full bg-card/75 shadow-lg ring-1 ring-borderline/60 backdrop-blur-xl">
              <div className="text-center">
                <div
                  className="font-mono text-4xl font-bold tabular-nums"
                  style={{ color: canClose ? survivedColor : resolvedColors.text }}
                >
                  {remaining}s
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  {canClose ? "Unlocked" : "Hold line"}
                </div>
              </div>
            </div>

            <div className="surface-card w-full rounded-[22px] p-5 text-left">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">
                  Current Streak:{" "}
                  <span className="font-mono" style={{ color: survivedColor }}>
                    {stats.currentStreak} days
                  </span>
                </span>
                <span className="font-mono text-[11px] text-muted">
                  {stats.totalSurvived} survived tiles
                </span>
              </div>
              <div className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: "repeat(14, minmax(0, 1fr))" }}>
                {last14.map((dk) => {
                  const st = getDayRecord(data, dk).coldTurkey;
                  return (
                    <span
                      key={dk}
                      className="h-5 rounded-md"
                      style={{
                        backgroundColor:
                          st === "survived"
                            ? survivedColor
                            : st === "lost"
                            ? lostColor
                            : "rgb(var(--border-color) / 0.55)",
                      }}
                    />
                  );
                })}
              </div>

              {nextReward && (
                <div className="mt-4 border-t border-borderline/60 pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-ink/90">
                      <Sparkles className="h-3.5 w-3.5 text-accent" />
                      Next Reward: <strong>{nextReward.title}</strong>
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-accent">
                      {totals.spendableCredits} / {nextReward.cost} CR
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-borderline/60">
                    <div
                      className="h-full rounded-full bg-accent transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((totals.spendableCredits / Math.max(1, nextReward.cost)) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex w-full items-center justify-center gap-3">
              {canClose ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setColdTurkeyStatus("survived", todayKey);
                      setUrgeShieldOpen(false);
                      pushToast("Held the line! Day marked Survived.", "success");
                    }}
                    className="flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold shadow-md transition hover:brightness-105"
                    style={{
                      backgroundColor: survivedColor,
                      color: getContrastText(survivedColor),
                    }}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Mark Survived</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgeShieldOpen(false)}
                    className="flex items-center gap-1.5 rounded-full bg-card px-4 py-2.5 text-xs font-medium text-ink shadow-sm ring-1 ring-borderline/60 hover:bg-elevated"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Return</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setUrgeShieldOpen(false)}
                  className="text-[11px] text-muted/60 underline underline-offset-4 transition hover:text-ink"
                >
                  Dismiss early
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
