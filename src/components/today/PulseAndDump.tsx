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
    <div className="flex flex-col gap-4">
      {/* Morning Pulse Strip */}
      <section className="surface-card rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
            Morning Pulse
          </h3>
          {(record.sleepHours !== null || record.energy !== null) && (
            <span className="font-mono text-[10px] text-accent">
              {record.sleepHours !== null ? `${record.sleepHours}h sleep` : "—"} ·{" "}
              {record.energy !== null ? `E${record.energy}/5` : "—"}
            </span>
          )}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-muted">
              <BedDouble className="h-3.5 w-3.5 text-secondary" />
              <span>Sleep Hours</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {SLEEP_OPTIONS.map((h) => {
                const active = record.sleepHours === h;
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setSleepHours(active ? null : h, selectedDateKey)}
                    className={`rounded-lg px-2 py-1 font-mono text-[11px] font-medium transition ${
                      active
                        ? "bg-secondary text-white shadow-sm"
                        : "border border-borderline/75 bg-elevated/50 text-muted hover:text-ink"
                    }`}
                  >
                    {h}h
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-muted">
              <Zap className="h-3.5 w-3.5 text-accent" />
              <span>Energy (1–5)</span>
            </div>
            <div className="flex gap-1.5">
              {ENERGY_OPTIONS.map((lvl) => {
                const active = record.energy === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setEnergy(active ? null : lvl, selectedDateKey)}
                    className={`flex h-7 w-9 items-center justify-center rounded-lg font-mono text-xs font-semibold transition ${
                      active
                        ? "bg-accent text-canvas shadow-sm"
                        : "border border-borderline/75 bg-elevated/50 text-muted hover:text-ink"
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
      <section className="surface-card rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-3.5 w-3.5 text-clay" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
              Quiet Brain Dump
            </h3>
          </div>
          <span className="font-mono text-[10px] text-muted">
            {record.brainDump.length} parked
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-2.5">
          <input
            value={dumpInput}
            onChange={(e) => setDumpInput(e.target.value)}
            placeholder="Park a stray thought, link, or idea and hit Enter..."
            className="w-full rounded-xl border border-borderline/85 bg-elevated/50 px-3 py-2 text-xs text-ink placeholder:text-muted/65 outline-none transition focus:border-accent/60 focus:bg-elevated"
          />
        </form>

        {record.brainDump.length > 0 && (
          <div className="mt-3 flex max-h-40 flex-col gap-1.5 overflow-y-auto pr-1">
            {record.brainDump.map((note) => (
              <div
                key={note.id}
                className="group flex items-start justify-between gap-2 rounded-lg border border-borderline/60 bg-elevated/35 px-2.5 py-1.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words text-xs text-ink/90">{note.text}</p>
                  <span className="font-mono text-[9px] text-muted">
                    {new Date(note.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteBrainDump(note.id, selectedDateKey)}
                  className="rounded p-1 text-muted opacity-0 transition hover:bg-danger/15 hover:text-danger group-hover:opacity-100"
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
