import React, { useMemo } from "react";
import {
  BedDouble,
  Brain,
  CheckCircle2,
  Circle,
  Clock,
  ShieldCheck,
  ShieldX,
  Trash2,
  Zap,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatFullDate } from "../../utils/date";
import {
  getDayConsistency,
  getDayRecord,
  getTasksForDate,
  getTrackerProgress,
} from "../../utils/metrics";
import { Drawer } from "../ui/Drawer";

export function DayInspector() {
  const {
    data,
    inspectorDateKey,
    setInspectorDateKey,
    setSelectedDateKey,
    setActiveView,
    deleteFocusSession,
    deleteBrainDump,
    resolvedColors,
  } = useApp();

  const dateKey = inspectorDateKey;
  const record = useMemo(
    () => (dateKey ? getDayRecord(data, dateKey) : null),
    [data, dateKey]
  );
  const consistency = useMemo(
    () => (dateKey ? getDayConsistency(data, dateKey) : null),
    [data, dateKey]
  );
  const tasks = useMemo(
    () => (dateKey ? getTasksForDate(data.tasks, dateKey) : []),
    [data.tasks, dateKey]
  );

  const ctTracker = data.trackers.find((t) => t.isColdTurkey);
  const survivedColor = ctTracker?.color ?? resolvedColors.success;
  const lostColor = ctTracker?.lostColor ?? resolvedColors.danger;

  return (
    <Drawer
      open={!!dateKey}
      onClose={() => setInspectorDateKey(null)}
      title={dateKey ? formatFullDate(dateKey) : "Day Inspector"}
      subtitle={
        consistency
          ? `${consistency.percent}% consistency · ${
              consistency.locked ? "Threshold locked" : "Partial / Open"
            }`
          : undefined
      }
      footer={
        dateKey ? (
          <button
            type="button"
            onClick={() => {
              setSelectedDateKey(dateKey);
              setInspectorDateKey(null);
              setActiveView("today");
            }}
            className="w-full rounded-xl bg-accent py-2 text-xs font-semibold text-canvas transition hover:brightness-105"
          >
            Jump to this Day in Today Cockpit
          </button>
        ) : undefined
      }
    >
      {dateKey && record && consistency && (
        <div className="flex flex-col gap-5">
          {/* Quick Pulse & Cold Turkey Row */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-borderline bg-elevated/45 p-3">
              <div className="flex items-center gap-1.5 text-[10px] text-muted">
                <BedDouble className="h-3 w-3 text-secondary" />
                <span>Sleep</span>
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-ink">
                {record.sleepHours !== null ? `${record.sleepHours}h` : "—"}
              </div>
            </div>
            <div className="rounded-xl border border-borderline bg-elevated/45 p-3">
              <div className="flex items-center gap-1.5 text-[10px] text-muted">
                <Zap className="h-3 w-3 text-accent" />
                <span>Energy</span>
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-ink">
                {record.energy !== null ? `${record.energy}/5` : "—"}
              </div>
            </div>
            <div className="rounded-xl border border-borderline bg-elevated/45 p-3">
              <div className="flex items-center gap-1.5 text-[10px] text-muted">
                {record.coldTurkey === "lost" ? (
                  <ShieldX className="h-3 w-3" style={{ color: lostColor }} />
                ) : (
                  <ShieldCheck className="h-3 w-3" style={{ color: survivedColor }} />
                )}
                <span>Cold Turkey</span>
              </div>
              <div
                className="mt-1 font-mono text-xs font-bold capitalize"
                style={{
                  color:
                    record.coldTurkey === "survived"
                      ? survivedColor
                      : record.coldTurkey === "lost"
                      ? lostColor
                      : undefined,
                }}
              >
                {record.coldTurkey ?? "Unlogged"}
              </div>
            </div>
          </div>

          {/* Daily Reflection / Win */}
          {record.reflection && (
            <div className="rounded-2xl bg-accent/10 px-4 py-3 ring-1 ring-accent/25">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                Daily Reflection
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink">“{record.reflection}”</p>
            </div>
          )}

          {/* Trackers */}
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
              Trackers
            </h3>
            <div className="flex flex-col gap-2">
              {data.trackers
                .filter((t) => !t.isColdTurkey)
                .map((tracker) => {
                  const p = getTrackerProgress(tracker, record);
                  const col = p.isOverLimit ? tracker.overLimitColor : tracker.color;
                  return (
                    <div
                      key={tracker.id}
                      className="rounded-xl border border-borderline/80 bg-elevated/35 p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-ink">{tracker.name}</span>
                        <span className="font-mono font-semibold" style={{ color: col }}>
                          {p.value} {tracker.mode === "limit" ? `/ ≤ ${tracker.goal}` : `/ ${tracker.goal}`}{" "}
                          {tracker.unit}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-borderline/60">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, Math.max(0, p.percent))}%`,
                            backgroundColor: col,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Tasks */}
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
              Tasks ({record.completedTaskIds.length}/{tasks.length})
            </h3>
            {tasks.length === 0 ? (
              <p className="text-xs text-muted">No tasks scheduled on this date.</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {tasks.map((task) => {
                  const done = record.completedTaskIds.includes(task.id);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center gap-2 rounded-lg border border-borderline/70 bg-elevated/35 px-3 py-2 text-xs"
                    >
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 shrink-0 text-muted" />
                      )}
                      <span className={done ? "text-muted line-through" : "text-ink"}>
                        {task.title}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Focus Sessions (with delete button for accidental logs!) */}
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
              <Clock className="h-3.5 w-3.5" />
              <span>Focus Sessions ({record.focusSessions.length})</span>
            </h3>
            {record.focusSessions.length === 0 ? (
              <p className="text-xs text-muted">No focus sessions logged on this day.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {record.focusSessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-borderline/80 bg-elevated/40 px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: sess.color }}
                      />
                      <div>
                        <div className="text-xs font-medium text-ink">
                          {sess.label}{" "}
                          <span className="font-mono text-muted">· {sess.durationMinutes}m</span>
                        </div>
                        <div className="font-mono text-[10px] text-muted">
                          {new Date(sess.completedAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          · +{sess.xpEarned} XP · +{sess.creditsEarned} CR
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteFocusSession(sess.id, dateKey)}
                      className="rounded-lg p-1.5 text-muted transition hover:bg-danger/15 hover:text-danger"
                      title="Delete accidental focus log"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Brain Dump Notes */}
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
              <Brain className="h-3.5 w-3.5 text-clay" />
              <span>Brain Dump ({record.brainDump.length})</span>
            </h3>
            {record.brainDump.length === 0 ? (
              <p className="text-xs text-muted">No brain dump notes saved.</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {record.brainDump.map((note) => (
                  <div
                    key={note.id}
                    className="flex items-start justify-between gap-2 rounded-lg border border-borderline/70 bg-elevated/35 px-3 py-2 text-xs"
                  >
                    <p className="text-ink/90">{note.text}</p>
                    <button
                      type="button"
                      onClick={() => deleteBrainDump(note.id, dateKey)}
                      className="rounded p-1 text-muted hover:bg-danger/15 hover:text-danger"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}
