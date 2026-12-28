import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { DAY_LETTERS } from "../../utils/date";
import { Drawer } from "../ui/Drawer";

export function TaskEditorModal() {
  const {
    data,
    selectedDateKey,
    taskEditor,
    closeTaskEditor,
    addTask,
    updateTask,
    deleteTask,
    setCategoryModalOpen,
  } = useApp();

  const editing = taskEditor.task;

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [scheduleType, setScheduleType] = useState<"one-off" | "recurring">("one-off");
  const [recurrenceDays, setRecurrenceDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [scheduledDate, setScheduledDate] = useState(selectedDateKey);
  const [xp, setXp] = useState(30);
  const [credits, setCredits] = useState(15);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!taskEditor.open) return;
    if (editing) {
      setTitle(editing.title);
      setCategoryId(editing.categoryId);
      setScheduleType(editing.scheduleType);
      setRecurrenceDays(editing.recurrenceDays.length ? editing.recurrenceDays : [0, 1, 2, 3, 4]);
      setScheduledDate(editing.scheduledDate ?? selectedDateKey);
      setXp(editing.xp);
      setCredits(editing.credits);
      setNotes(editing.notes ?? "");
    } else {
      setTitle("");
      setCategoryId(data.categories[0]?.id ?? "");
      setScheduleType("one-off");
      setRecurrenceDays([0, 1, 2, 3, 4, 5, 6]);
      setScheduledDate(taskEditor.defaultDateKey ?? selectedDateKey);
      setXp(30);
      setCredits(15);
      setNotes("");
    }
  }, [taskEditor.open, editing, taskEditor.defaultDateKey, selectedDateKey, data.categories]);

  const toggleDay = (dayIdx: number) => {
    setRecurrenceDays((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      categoryId,
      scheduleType,
      recurrenceDays:
        scheduleType === "recurring"
          ? recurrenceDays.length
            ? recurrenceDays
            : [0, 1, 2, 3, 4, 5, 6]
          : [],
      scheduledDate: scheduleType === "one-off" ? scheduledDate : undefined,
      xp: Math.max(0, Math.round(xp)),
      credits: Math.max(0, Math.round(credits)),
      notes: notes.trim() || undefined,
    };

    if (editing) {
      updateTask(editing.id, payload);
    } else {
      addTask(payload);
    }
    closeTaskEditor();
  };

  return (
    <Drawer
      open={taskEditor.open}
      onClose={closeTaskEditor}
      title={editing ? "Edit Task" : "New Task"}
      subtitle="Zero inline clutter — configure schedule, category, and XP/CR reward here."
      footer={
        <div className="flex items-center justify-between gap-2">
          {editing ? (
            <button
              type="button"
              onClick={() => {
                deleteTask(editing.id);
                closeTaskEditor();
              }}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-danger hover:bg-danger/15"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          ) : (
            <div />
          )}
          <button
            type="submit"
            form="task-editor-form"
            className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-canvas transition hover:brightness-105"
          >
            {editing ? "Save Task" : "Add Task"}
          </button>
        </div>
      }
    >
      <form id="task-editor-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted">Task Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Solve 3 linear algebra problems"
            autoFocus
            required
            className="rounded-xl border border-borderline bg-elevated px-3 py-2 text-sm text-ink outline-none focus:border-accent"
          />
        </label>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Category</span>
            <button
              type="button"
              onClick={() => setCategoryModalOpen(true)}
              className="text-[11px] font-medium text-accent hover:underline"
            >
              + Manage Categories
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryId("")}
              className={`rounded-lg border px-2.5 py-1.5 text-xs transition ${
                categoryId === ""
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-borderline bg-elevated/50 text-muted hover:text-ink"
              }`}
            >
              None
            </button>
            {data.categories.map((cat) => {
              const active = categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition"
                  style={
                    active
                      ? {
                          borderColor: cat.color,
                          backgroundColor: `${cat.color}25`,
                          color: cat.color,
                        }
                      : {
                          borderColor: "rgb(var(--border-color))",
                          backgroundColor: "rgb(var(--bg-elevated) / 0.45)",
                          color: "rgb(var(--text-muted))",
                        }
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
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-muted">Schedule</span>
          <div className="flex rounded-xl border border-borderline bg-elevated p-1">
            {(["one-off", "recurring"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setScheduleType(type)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition ${
                  scheduleType === type ? "bg-accent text-canvas" : "text-muted hover:text-ink"
                }`}
              >
                {type === "one-off" ? "One-off Date" : "Recurring Days"}
              </button>
            ))}
          </div>

          {scheduleType === "one-off" ? (
            <input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="mt-2.5 w-full rounded-xl border border-borderline bg-elevated px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
            />
          ) : (
            <div className="mt-2.5">
              <div className="flex gap-1.5">
                {DAY_LETTERS.map((letter, idx) => {
                  const active = recurrenceDays.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleDay(idx)}
                      className={`flex h-9 flex-1 items-center justify-center rounded-lg border font-mono text-xs font-semibold transition ${
                        active
                          ? "border-accent bg-accent text-canvas"
                          : "border-borderline bg-elevated/50 text-muted hover:text-ink"
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex gap-2 text-[10px]">
                <button
                  type="button"
                  onClick={() => setRecurrenceDays([0, 1, 2, 3, 4, 5, 6])}
                  className="text-muted underline hover:text-accent"
                >
                  Every day
                </button>
                <button
                  type="button"
                  onClick={() => setRecurrenceDays([0, 1, 2, 3, 4])}
                  className="text-muted underline hover:text-accent"
                >
                  Weekdays
                </button>
                <button
                  type="button"
                  onClick={() => setRecurrenceDays([5, 6])}
                  className="text-muted underline hover:text-accent"
                >
                  Weekends
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">XP Reward</span>
            <input
              type="number"
              min={0}
              value={xp}
              onChange={(e) => setXp(Number(e.target.value))}
              className="rounded-xl border border-borderline bg-elevated px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Credits Reward</span>
            <input
              type="number"
              min={0}
              value={credits}
              onChange={(e) => setCredits(Number(e.target.value))}
              className="rounded-xl border border-borderline bg-elevated px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted">Notes (optional)</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Context, link, or acceptance criteria..."
            className="rounded-xl border border-borderline bg-elevated px-3 py-2 text-xs text-ink outline-none focus:border-accent"
          />
        </label>
      </form>
    </Drawer>
  );
}
