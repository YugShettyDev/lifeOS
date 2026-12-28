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
    const stripeColor = cat?.color ?? "#95A0B3";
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
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -12 }}
        transition={{ duration: 0.18 }}
        className={`group relative flex items-center gap-3 overflow-hidden rounded-xl border border-borderline/80 bg-elevated/45 py-2.5 pl-3.5 pr-2.5 transition hover:border-borderline hover:bg-elevated/75 ${
          isDone ? "opacity-65" : ""
        }`}
      >
        {/* Left category color stripe */}
        <span
          className="absolute bottom-0 left-0 top-0 w-1"
          style={{ backgroundColor: stripeColor }}
        />

        <button
          type="button"
          onClick={(e) => toggleTaskComplete(task.id, selectedDateKey, e)}
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
            isDone
              ? "border-transparent text-canvas"
              : "border-muted/50 bg-card/80 hover:border-accent"
          }`}
          style={isDone ? { backgroundColor: stripeColor } : undefined}
          aria-label={isDone ? "Mark incomplete" : "Mark complete"}
        >
          {isDone && <Check className="h-3.5 w-3.5 stroke-[3]" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm font-medium ${
                isDone ? "text-muted line-through" : "text-ink"
              }`}
            >
              {task.title}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {cat && (
              <span
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: `${cat.color}20`,
                  color: cat.color,
                  border: `1px solid ${cat.color}40`,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                {cat.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-md border border-borderline/70 bg-card/70 px-1.5 py-0.5 font-mono text-[10px] text-muted">
              {task.scheduleType === "recurring" && <Repeat className="h-2.5 w-2.5" />}
              {scheduleText}
            </span>
            {data.settings.gameMode && (
              <span className="font-mono text-[10px] text-muted/85">
                +{task.xp} XP · +{task.credits} CR
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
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
            className="rounded-lg p-1.5 text-muted hover:bg-danger/15 hover:text-danger"
            title="Delete task"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    );
  };

  return (
    <section className="surface-card flex flex-col rounded-2xl p-4">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold tracking-tight text-ink">Execution List</h2>
          <p className="text-[11px] text-muted">
            {activeTasks.length} remaining · {completedTasks.length} completed
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPullBacklogOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-borderline bg-elevated/70 px-2.5 py-1.5 text-xs font-medium text-ink transition hover:border-accent/45 hover:bg-elevated"
          >
            <FolderOutput className="h-3.5 w-3.5 text-clay" />
            <span>Pull from Backlog</span>
          </button>
          <button
            type="button"
            onClick={() => openTaskEditor(null, selectedDateKey)}
            className="flex items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 text-xs font-semibold text-canvas shadow-sm transition hover:brightness-105"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Task</span>
          </button>
        </div>
      </div>

      {/* Category Filter Bar + "+ Cat" manager button */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCategoryFilter("all")}
          className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
            categoryFilter === "all"
              ? "bg-ink text-canvas"
              : "border border-borderline/80 bg-elevated/50 text-muted hover:text-ink"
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
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                active
                  ? "text-ink shadow-sm"
                  : "border-borderline/75 bg-elevated/40 text-muted hover:text-ink"
              }`}
              style={
                active
                  ? {
                      borderColor: `${cat.color}88`,
                      backgroundColor: `${cat.color}24`,
                      color: cat.color,
                    }
                  : undefined
              }
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: cat.color }}
              />
              {cat.name}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setCategoryModalOpen(true)}
          className="flex items-center gap-1 rounded-lg border border-dashed border-borderline px-2 py-1 text-[11px] font-medium text-muted transition hover:border-accent/60 hover:text-accent"
          title="Add, rename, recolor HEX, or delete categories"
        >
          <Tag className="h-3 w-3" />
          <span>+ Cat</span>
        </button>
      </div>

      {/* Active Task List */}
      <div className="mt-3.5 flex flex-col gap-2">
        <AnimatePresence mode="popLayout">
          {activeTasks.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl border border-dashed border-borderline/80 bg-elevated/25 px-4 py-6 text-center"
            >
              <p className="text-xs font-medium text-muted">
                {completedTasks.length > 0
                  ? "All filtered tasks cleared for this day."
                  : "No tasks scheduled yet. Press + Task or Ctrl+K."}
              </p>
            </motion.div>
          ) : (
            activeTasks.map((task) => renderTaskRow(task, false))
          )}
        </AnimatePresence>
      </div>

      {/* Collapsible Completed Today Drawer */}
      {completedTasks.length > 0 && (
        <div className="mt-4 border-t border-borderline/70 pt-3">
          <button
            type="button"
            onClick={() => setShowCompleted((v) => !v)}
            className="flex w-full items-center justify-between rounded-lg px-1 py-1 text-xs font-medium text-muted transition hover:text-ink"
          >
            <span className="flex items-center gap-1.5">
              {showCompleted ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <span>Completed Today</span>
              <span className="rounded-md bg-success/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-success">
                {completedTasks.length}
              </span>
            </span>
          </button>
          <AnimatePresence>
            {showCompleted && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 flex flex-col gap-2 overflow-hidden"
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
