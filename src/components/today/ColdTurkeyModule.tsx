import React, { useMemo } from "react";
import { ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { buildLastNDays } from "../../utils/date";
import { getColdTurkeyStats, getDayRecord } from "../../utils/metrics";
import { ColorPicker } from "../ui/ColorPicker";

export function ColdTurkeyModule() {
  const {
    data,
    selectedDateKey,
    setColdTurkeyStatus,
    updateTracker,
    setUrgeShieldOpen,
    setInspectorDateKey,
  } = useApp();

  const ctTracker = useMemo(
    () => data.trackers.find((t) => t.isColdTurkey) ?? null,
    [data.trackers]
  );

  const survivedColor = ctTracker?.color ?? "#52A684";
  const lostColor = ctTracker?.lostColor ?? "#C84B4B";

  const record = useMemo(
    () => getDayRecord(data, selectedDateKey),
    [data, selectedDateKey]
  );
  const stats = useMemo(
    () => getColdTurkeyStats(data, selectedDateKey),
    [data, selectedDateKey]
  );
  const stripDays = useMemo(
    () => buildLastNDays(selectedDateKey, 28),
    [selectedDateKey]
  );

  if (!ctTracker) return null;

  return (
    <section className="surface-card rounded-2xl p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" style={{ color: survivedColor }} />
            <h2 className="text-sm font-bold tracking-tight text-ink">
              {ctTracker.name}
            </h2>
          </div>
          <p className="mt-0.5 text-[11px] text-muted">
            Streak{" "}
            <span className="font-mono font-semibold" style={{ color: survivedColor }}>
              {stats.currentStreak}d
            </span>{" "}
            · Best <span className="font-mono text-ink">{stats.bestStreak}d</span> · Win rate{" "}
            <span className="font-mono text-ink">{stats.winRate}%</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUrgeShieldOpen(true)}
          className="flex items-center gap-1.5 rounded-xl border border-accent/45 bg-accent/15 px-3 py-1.5 text-xs font-semibold text-accent transition hover:bg-accent/25"
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>Urge Shield</span>
        </button>
      </div>

      {/* Two Explicit Action Buttons */}
      <div className="mt-3.5 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={(e) => setColdTurkeyStatus("survived", selectedDateKey, e)}
          className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${
            record.coldTurkey === "survived"
              ? "text-white shadow-md"
              : "border-borderline/80 bg-elevated/45 text-ink hover:bg-elevated"
          }`}
          style={
            record.coldTurkey === "survived"
              ? { backgroundColor: survivedColor, borderColor: survivedColor }
              : undefined
          }
        >
          <ShieldCheck
            className="h-4 w-4"
            style={
              record.coldTurkey === "survived" ? { color: "#FFFFFF" } : { color: survivedColor }
            }
          />
          <span>Survived</span>
        </button>

        <button
          type="button"
          onClick={(e) => setColdTurkeyStatus("lost", selectedDateKey, e)}
          className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${
            record.coldTurkey === "lost"
              ? "text-white shadow-md"
              : "border-borderline/80 bg-elevated/45 text-ink hover:bg-elevated"
          }`}
          style={
            record.coldTurkey === "lost"
              ? { backgroundColor: lostColor, borderColor: lostColor }
              : undefined
          }
        >
          <ShieldX
            className="h-4 w-4"
            style={record.coldTurkey === "lost" ? { color: "#FFFFFF" } : { color: lostColor }}
          />
          <span>Lost</span>
        </button>
      </div>

      {/* Forgiving 28-Day Tile Strip */}
      <div className="mt-3.5">
        <div className="mb-1.5 flex items-center justify-between text-[10px] text-muted">
          <span>Forgiving 28-day strip (Lost marks only that day)</span>
          <span className="font-mono">
            {stats.totalSurvived}W / {stats.totalLost}L
          </span>
        </div>
        <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(14, minmax(0, 1fr))" }}>
          {stripDays.map((dk) => {
            const st = getDayRecord(data, dk).coldTurkey;
            const isSelected = dk === selectedDateKey;
            const bg =
              st === "survived"
                ? survivedColor
                : st === "lost"
                ? lostColor
                : "rgba(148,163,184,0.14)";
            return (
              <button
                key={dk}
                type="button"
                onClick={() => setInspectorDateKey(dk)}
                title={`${dk}: ${st ?? "unlogged"}`}
                className={`h-4 rounded-[4px] transition hover:scale-110 ${
                  isSelected ? "ring-2 ring-accent ring-offset-1 ring-offset-card" : ""
                }`}
                style={{ backgroundColor: bg }}
              />
            );
          })}
        </div>
      </div>

      {/* Two Independent Live HEX Color Pickers */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-borderline/70 pt-3">
        <ColorPicker
          label="Survived"
          value={survivedColor}
          onChange={(hex) => updateTracker(ctTracker.id, { color: hex })}
          compact
        />
        <ColorPicker
          label="Lost"
          value={lostColor}
          onChange={(hex) =>
            updateTracker(ctTracker.id, { lostColor: hex, overLimitColor: hex })
          }
          compact
        />
      </div>
    </section>
  );
}
