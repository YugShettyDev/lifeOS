import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Target } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { getNextMoveSummary } from "../../utils/metrics";

export function NextMoveBar() {
  const { data, selectedDateKey, setActiveView, resolvedColors } = useApp();
  const summary = useMemo(
    () => getNextMoveSummary(data, selectedDateKey),
    [data, selectedDateKey]
  );

  const barColor = summary.locked ? resolvedColors.success : resolvedColors.accent;

  return (
    <div className="shrink-0 border-b border-borderline/60 bg-canvas/80 px-4 py-2">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: `${barColor}20`,
              color: barColor,
              border: `1px solid ${barColor}40`,
            }}
          >
            {summary.locked ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Target className="h-3.5 w-3.5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
                Next Move
              </span>
              <span className="truncate text-xs font-semibold text-ink">
                {summary.headline}
              </span>
            </div>
            <p className="truncate text-[11px] text-muted">{summary.subline}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            <div className="h-1.5 w-28 overflow-hidden rounded-full bg-borderline/70">
              <motion.div
                initial={false}
                animate={{ width: `${Math.min(100, summary.percent)}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full"
                style={{ backgroundColor: barColor }}
              />
            </div>
            <span
              className="w-10 text-right font-mono text-[11px] font-semibold tabular-nums"
              style={{ color: barColor }}
            >
              {summary.percent}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveView("analytics")}
            className="hidden items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-muted transition hover:bg-elevated hover:text-ink md:flex"
          >
            <span>Heatmap</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
