import React, { useMemo, useState } from "react";
import { BedDouble, Brain, Trash2, Zap } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { getDayRecord } from "../../utils/metrics";

const SLEEP_OPTIONS = [5, 6, 6.5, 7, 7.5, 8, 8.5, 9];
const ENERGY_OPTIONS = [1, 2, 3, 4, 5];

export function PulseAndDump() {
  const {
    data,
    selectedDateKey,
    setSleepHours,
    setEnergy,
    addBrainDump,
    deleteBrainDump,
  } = useApp();

  const [dumpInput, setDumpInput] = useState("");
  const record = useMemo(
    () => getDayRecord(data, selectedDateKey),
    [data, selectedDateKey]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dumpInput.trim()) return;
    addBrainDump(dumpInput, selectedDateKey);
    setDumpInput("");
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Morning Pulse */}
      <section className="surface-card rounded-[22px] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-[13px] font-semibold tracking-tight text-ink">
            Morning Pulse
          </h3>
          {(record.sleepHours !== null || record.energy !== null) && (
            <span className="font-mono text-[11px] font-medium text-accent">
              {record.sleepHours !== null ? `${record.sleepHours}h` : "—"} ·{" "}
              {record.energy !== null ? `Energy ${record.energy}/5` : "—"}
            </span>
          )}
        </div>

        <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-muted">
              <BedDouble className="h-3.5 w-3.5 text-secondary" />
              <span>Sleep</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SLEEP_OPTIONS.map((h) => {
                const active = record.sleepHours === h;
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setSleepHours(active ? null : h, selectedDateKey)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                      active
                        ? "bg-secondary text-white shadow-sm"
                        : "bg-elevated/65 text-muted hover:text-ink"
                    }`}
                  >
                    {h}h
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-muted">
              <Zap className="h-3.5 w-3.5 text-accent" />
              <span>Energy</span>
            </div>
            <div className="flex gap-1.5">
              {ENERGY_OPTIONS.map((lvl) => {
                const active = record.energy === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setEnergy(active ? null : lvl, selectedDateKey)}
                    className={`flex h-8 w-9 items-center justify-center rounded-full font-mono text-xs font-semibold transition ${
                      active
                        ? "accent-btn shadow-sm"
                        : "bg-elevated/65 text-muted hover:text-ink"
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Brain Dump */}
      <section className="surface-card rounded-[22px] p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-3.5 w-3.5 text-clay" />
            <h3 className="text-[13px] font-semibold tracking-tight text-ink">
              Brain Dump
            </h3>
          </div>
          <span className="font-mono text-[10px] text-muted">
            {record.brainDump.length} parked
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-3">
          <input
            value={dumpInput}
            onChange={(e) => setDumpInput(e.target.value)}
            placeholder="Park a stray thought and press Enter…"
            className="w-full rounded-2xl bg-elevated/60 px-3.5 py-2.5 text-[13px] text-ink placeholder:text-muted/65 outline-none ring-1 ring-transparent transition focus:bg-elevated/85 focus:ring-accent/40"
          />
        </form>

        {record.brainDump.length > 0 && (
          <div className="mt-3 flex max-h-40 flex-col gap-1 overflow-y-auto pr-1">
            {record.brainDump.map((note) => (
              <div
                key={note.id}
                className="group flex items-start justify-between gap-2 rounded-xl px-2.5 py-2 transition hover:bg-elevated/55"
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words text-[13px] text-ink/90">{note.text}</p>
                  <span className="font-mono text-[10px] text-muted/75">
                    {new Date(note.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteBrainDump(note.id, selectedDateKey)}
                  className="rounded-lg p-1 text-muted opacity-0 transition hover:bg-danger/12 hover:text-danger group-hover:opacity-100"
                  title="Remove note"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
