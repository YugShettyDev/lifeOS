import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, Sparkles, X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { buildLastNDays } from "../../utils/date";
import { calculateTotals, getColdTurkeyStats, getDayRecord } from "../../utils/metrics";
import { rgba } from "../../utils/color";

export function UrgeShield() {
  const {
    data,
    todayKey,
    urgeShieldOpen,
    setUrgeShieldOpen,
    setColdTurkeyStatus,
    pushToast,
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
  const survivedColor = ctTracker?.color ?? "#52A684";
  const lostColor = ctTracker?.lostColor ?? "#C84B4B";

  const stats = useMemo(() => getColdTurkeyStats(data, todayKey), [data, todayKey]);
  const totals = useMemo(() => calculateTotals(data), [data]);
  const last14 = useMemo(() => buildLastNDays(todayKey, 14), [todayKey]);

  const nextReward = useMemo(() => {
    const sorted = [...data.rewards].sort((a, b) => a.cost - b.cost);
    return sorted.find((r) => r.cost > totals.spendableCredits) ?? sorted[0] ?? null;
  }, [data.rewards, totals.spendableCredits]);

  // 4-4-6 breathing cadence prompt
  const elapsed = duration - remaining;
  const cyclePos = elapsed % 14;
  const breathPhase =
    cyclePos < 4 ? "Inhale slowly" : cyclePos < 8 ? "Hold steady" : "Exhale completely";
  const breathScale = cyclePos < 4 ? 1.15 : cyclePos < 8 ? 1.15 : 0.88;

  const canClose = remaining === 0;

  return (
    <AnimatePresence>
      {urgeShieldOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[92] flex flex-col items-center justify-center overflow-hidden bg-[#070B12]/97 p-6 text-[#EAE6DF] backdrop-blur-xl"
        >
          {/* Breathing glow backdrop */}
          <div
            className="pointer-events-none absolute h-[480px] w-[480px] rounded-full blur-[120px] transition-transform duration-1000 ease-in-out"
            style={{
              backgroundColor: rgba(survivedColor, 0.25),
              transform: `scale(${breathScale})`,
            }}
          />

          <div className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
            <div
              className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border"
              style={{
                borderColor: rgba(survivedColor, 0.45),
                backgroundColor: rgba(survivedColor, 0.14),
                color: survivedColor,
              }}
            >
              <ShieldCheck className="h-6 w-6" />
            </div>

            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.25em] text-white/60">
              Urge Shield Active
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
              {canClose ? "Wave Passed. Your Call." : breathPhase}
            </h2>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-white/65">
              Urges peak and fade within a minute. Don’t trade your streak and earned freedom
              for five minutes of static.
            </p>

            {/* Countdown ring */}
            <div className="my-7 flex h-32 w-32 items-center justify-center rounded-full border-4 border-white/10 bg-white/5">
              <div className="text-center">
                <div
                  className="font-mono text-4xl font-bold tabular-nums"
                  style={{ color: canClose ? survivedColor : "#FFFFFF" }}
                >
                  {remaining}s
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/50">
                  {canClose ? "Unlocked" : "Hold line"}
                </div>
              </div>
            </div>

            {/* Current Green Tiles & Streak */}
            <div className="w-full rounded-2xl border border-white/10 bg-white/5 p-4 text-left backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  Current Streak:{" "}
                  <span className="font-mono" style={{ color: survivedColor }}>
                    {stats.currentStreak} days
                  </span>
                </span>
                <span className="font-mono text-[11px] text-white/60">
                  {stats.totalSurvived} green tiles earned
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-14 gap-1.5" style={{ gridTemplateColumns: "repeat(14, minmax(0, 1fr))" }}>
                {last14.map((dk) => {
                  const st = getDayRecord(data, dk).coldTurkey;
                  return (
                    <span
                      key={dk}
                      className="h-5 rounded-[4px]"
                      style={{
                        backgroundColor:
                          st === "survived"
                            ? survivedColor
                            : st === "lost"
                            ? lostColor
                            : "rgba(255,255,255,0.1)",
                      }}
                    />
                  );
                })}
              </div>

              {nextReward && (
                <div className="mt-4 border-t border-white/10 pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-white/80">
                      <Sparkles className="h-3.5 w-3.5 text-[#E2B05E]" />
                      Next Reward: <strong>{nextReward.title}</strong>
                    </span>
                    <span className="font-mono text-[11px] text-[#E2B05E]">
                      {totals.spendableCredits} / {nextReward.cost} CR
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#E2B05E] transition-all"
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

            {/* Action buttons */}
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
                    className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white transition hover:brightness-110"
                    style={{ backgroundColor: survivedColor }}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>I Held the Line (Survived)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgeShieldOpen(false)}
                    className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white/80 hover:bg-white/10"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Return to Cockpit</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setUrgeShieldOpen(false)}
                  className="text-[11px] text-white/35 underline underline-offset-4 transition hover:text-white/65"
                >
                  Emergency dismiss
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
