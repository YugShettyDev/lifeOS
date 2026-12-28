import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronRight,
  FolderOutput,
  Pencil,
  Plus,
  Repeat,
  Tag,
  Trash2,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { DAY_LETTERS } from "../../utils/date";
import { getDayRecord, getTasksForDate } from "../../utils/metrics";
import { getContrastText } from "../../utils/color";
import type { Task } from "../../types";

export function TodoSection() {
  const {
    data,
    selectedDateKey,
    toggleTaskComplete,
    openTaskEditor,
    deleteTask,
    setCategoryModalOpen,
    setPullBacklogOpen,
    resolvedColors,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [showCompleted, setShowCompleted] = useState(false);

  const dayRecord = useMemo(
    () => getDayRecord(data, selectedDateKey),
    [data, selectedDateKey]
  );

  const scheduledTasks = useMemo(
    () => getTasksForDate(data.tasks, selectedDateKey),
    [data.tasks, selectedDateKey]
  );

  const filteredTasks = useMemo(() => {
    if (categoryFilter === "all") return scheduledTasks;
    return scheduledTasks.filter((t) => t.categoryId === categoryFilter);
  }, [scheduledTasks, categoryFilter]);

  const activeTasks = useMemo(
    () => filteredTasks.filter((t) => !dayRecord.completedTaskIds.includes(t.id)),
    [filteredTasks, dayRecord.completedTaskIds]
  );
  const completedTasks = useMemo(
    () => filteredTasks.filter((t) => dayRecord.completedTaskIds.includes(t.id)),
    [filteredTasks, dayRecord.completedTaskIds]
  );

  const catMap = useMemo(
    () => new Map(data.categories.map((c) => [c.id, c])),
    [data.categories]
  );

  const renderTaskRow = (task: Task, isDone: boolean) => {
    const cat = catMap.get(task.categoryId);
    const dotColor = cat?.color ?? resolvedColors.muted;
    const scheduleText =
      task.scheduleType === "one-off"
        ? "One-off"
        : task.recurrenceDays.length === 7
        ? "Daily"
        : task.recurrenceDays
            .sort((a, b) => a - b)
            .map((d) => DAY_LETTERS[d])
            .join(" ");

    return (
      <motion.div
        layout
        key={task.id}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -8 }}
        transition={{ duration: 0.16 }}
        className={`group flex items-center gap-3.5 rounded-2xl px-3 py-2.5 transition hover:bg-elevated/55 ${
          isDone ? "opacity-55" : ""
        }`}
      >
        {/* Things 3 / Apple Reminders circular spring checkbox */}
        <button
          type="button"
          onClick={(e) => toggleTaskComplete(task.id, selectedDateKey, e)}
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition hover:scale-105 active:scale-95"
          style={
            isDone
              ? { backgroundColor: dotColor, color: getContrastText(dotColor) }
              : {
                  border: `1.75px solid ${dotColor}`,
                  backgroundColor: "transparent",
                }
          }
          aria-label={isDone ? "Mark incomplete" : "Mark complete"}
        >
          {isDone && <Check className="h-3 w-3 stroke-[3]" />}
        </button>

        <div className="min-w-0 flex-1">
          <span
            className={`block text-[14px] font-medium leading-snug ${
              isDone ? "text-muted line-through" : "text-ink"
            }`}
          >
            {task.title}
          </span>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted">
            {cat && (
              <span
                className="inline-flex items-center gap-1 font-medium"
                style={{ color: cat.color }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                {cat.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted/80">
              {task.scheduleType === "recurring" && <Repeat className="h-2.5 w-2.5" />}
              {scheduleText}
            </span>
            {data.settings.gameMode && (
              <span className="font-mono text-[10px] text-muted/65">
                +{task.xp} XP · +{task.credits} CR
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
          <button
            type="button"
            onClick={() => openTaskEditor(task)}
            className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-ink"
            title="Edit task"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => deleteTask(task.id)}
            className="rounded-lg p-1.5 text-muted hover:bg-danger/12 hover:text-danger"
            title="Delete task"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    );
  };

  return (
    <section className="surface-card flex flex-col rounded-[22px] p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-ink">Tasks</h2>
          <p className="text-[11px] text-muted">
            {activeTasks.length} remaining · {completedTasks.length} done
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPullBacklogOpen(true)}
            className="flex items-center gap-1.5 rounded-full bg-elevated/75 px-3 py-1.5 text-xs font-medium text-ink/85 transition hover:bg-elevated"
          >
            <FolderOutput className="h-3.5 w-3.5 text-clay" />
            <span>Pull</span>
          </button>
          <button
            type="button"
            onClick={() => openTaskEditor(null, selectedDateKey)}
            className="accent-btn flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-sm transition hover:brightness-105"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>New</span>
          </button>
        </div>
      </div>

      {/* Airy Filter Pills + "+ Cat" */}
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCategoryFilter("all")}
          className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
            categoryFilter === "all"
              ? "bg-ink text-canvas"
              : "bg-elevated/60 text-muted hover:text-ink"
          }`}
        >
          All
        </button>

        {data.categories.map((cat) => {
          const active = categoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(active ? "all" : cat.id)}
              className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition"
              style={
                active
                  ? {
                      backgroundColor: `${cat.color}24`,
                      color: cat.color,
                    }
                  : {
                      backgroundColor: "rgb(var(--bg-elevated) / 0.55)",
                      color: "rgb(var(--text-muted))",
                    }
              }
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: cat.color }}
              />
              {cat.name}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setCategoryModalOpen(true)}
          className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium text-muted/85 transition hover:bg-elevated hover:text-accent"
          title="Add, rename, recolor, or delete categories"
        >
          <Tag className="h-3 w-3" />
          <span>+ Cat</span>
        </button>
      </div>

      {/* List */}
      <div className="mt-3 flex flex-col">
        <AnimatePresence mode="popLayout">
          {activeTasks.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="my-2 rounded-2xl bg-elevated/40 px-4 py-8 text-center"
            >
              <p className="text-xs font-medium text-muted">
                {completedTasks.length > 0
                  ? "Everything here is cleared. Breathe."
                  : "Quiet day ahead — press + New or Ctrl K."}
              </p>
            </motion.div>
          ) : (
            activeTasks.map((task) => renderTaskRow(task, false))
          )}
        </AnimatePresence>
      </div>

      {/* Collapsible Completed Today */}
      {completedTasks.length > 0 && (
        <div className="mt-2 border-t border-borderline/50 pt-3">
          <button
            type="button"
            onClick={() => setShowCompleted((v) => !v)}
            className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted transition hover:text-ink"
          >
            {showCompleted ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
            <span>Completed</span>
            <span className="ml-1 font-mono text-[10px] text-success">
              {completedTasks.length}
            </span>
          </button>
          <AnimatePresence>
            {showCompleted && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-1 flex flex-col overflow-hidden"
              >
                {completedTasks.map((task) => renderTaskRow(task, true))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
