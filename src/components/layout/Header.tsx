import React, { useMemo } from "react";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Command,
  Compass,
  FolderKanban,
  Moon,
  Palette,
  Settings,
  ShoppingBag,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import type { ViewId } from "../../types";
import { formatClockDate, formatClockTime, formatReadableDate } from "../../utils/date";
import { calculateTotals } from "../../utils/metrics";

const NAV_ITEMS: Array<{ id: ViewId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "today", label: "Today", icon: Compass },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "backlog", label: "Backlog", icon: FolderKanban },
  { id: "shop", label: "Shop", icon: ShoppingBag },
  { id: "settings", label: "Settings", icon: Settings },
];

export function Header() {
  const {
    data,
    now,
    todayKey,
    selectedDateKey,
    stepSelectedDate,
    goToToday,
    activeView,
    setActiveView,
    setCommandPaletteOpen,
    setNightWrapUpOpen,
    setSkin,
    updateSettings,
    saveState,
    activeFocus,
    setFocusInSanctuary,
  } = useApp();

  const totals = useMemo(() => calculateTotals(data), [data]);
  const isViewingToday = selectedDateKey === todayKey;

  return (
    <header className="z-30 shrink-0 border-b border-borderline/80 bg-card/90 px-4 py-2.5 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
        {/* Left: Brand + Nav Tabs */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/15 ring-1 ring-accent/35">
              <Sparkles className="h-4 w-4 text-accent" />
            </div>
            <div className="leading-none">
              <div className="text-sm font-bold tracking-tight text-ink">LifeOS</div>
              <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-muted">
                <span
                  className={`inline-block h-1.5 w-1.5 rounded-full ${
                    saveState === "saved"
                      ? "bg-success"
                      : saveState === "saving"
                      ? "bg-accent animate-pulse"
                      : "bg-danger"
                  }`}
                />
                <span>
                  {saveState === "saved"
                    ? "Local"
                    : saveState === "saving"
                    ? "Saving"
                    : "Error"}
                </span>
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-xl border border-borderline/70 bg-elevated/50 p-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-accent text-canvas shadow-sm"
                      : "text-muted hover:bg-card/80 hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Center: Live Clock + Date Navigator */}
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-xl border border-borderline/75 bg-elevated/50 px-3 py-1.5 md:flex">
            <span className="font-mono text-xs font-semibold tabular-nums text-ink">
              {formatClockTime(now)}
            </span>
            <span className="h-3 w-px bg-borderline" />
            <span className="font-mono text-[11px] text-muted">{formatClockDate(now)}</span>
          </div>

          <div className="flex items-center rounded-xl border border-borderline/75 bg-elevated/50 p-0.5">
            <button
              type="button"
              onClick={() => stepSelectedDate(-1)}
              className="rounded-lg p-1.5 text-muted transition hover:bg-card hover:text-ink"
              title="Previous day"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={goToToday}
              className={`min-w-[82px] rounded-lg px-2.5 py-1 text-center text-xs font-semibold transition ${
                isViewingToday
                  ? "text-accent"
                  : "text-ink hover:bg-card"
              }`}
              title={isViewingToday ? "Logical Today" : "Jump back to Today"}
            >
              {formatReadableDate(selectedDateKey, todayKey)}
            </button>
            <button
              type="button"
              onClick={() => stepSelectedDate(1)}
              className="rounded-lg p-1.5 text-muted transition hover:bg-card hover:text-ink"
              title="Next day"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Active Focus pill, Rank/CR Pill, Wrap-up, Palette, Skins, Mute */}
        <div className="flex items-center gap-2">
          {activeFocus && !activeFocus.inSanctuary && (
            <button
              type="button"
              onClick={() => setFocusInSanctuary(true)}
              className="flex items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/15 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-accent transition hover:bg-accent/25"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
              <span>Sanctuary</span>
            </button>
          )}

          {data.settings.gameMode && (
            <button
              type="button"
              onClick={() => setActiveView("shop")}
              className="hidden items-center gap-2 rounded-xl border border-borderline/80 bg-elevated/60 px-2.5 py-1.5 text-xs transition hover:border-accent/50 lg:flex"
              title={`Total XP: ${totals.totalXp} · Spendable Credits: ${totals.spendableCredits} CR`}
            >
              <span
                className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider"
                style={{
                  backgroundColor: `${totals.currentRank.color}22`,
                  color: totals.currentRank.color,
                  border: `1px solid ${totals.currentRank.color}44`,
                }}
              >
                {totals.currentRank.label}
              </span>
              <span className="font-mono text-[11px] font-semibold tabular-nums text-accent">
                {totals.spendableCredits} CR
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setNightWrapUpOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-borderline/80 bg-elevated/60 px-2.5 py-1.5 text-xs font-medium text-ink transition hover:border-accent/45 hover:bg-elevated"
            title="Night Wrap-up Check-in"
          >
            <Moon className="h-3.5 w-3.5 text-accent" />
            <span className="hidden xl:inline">Wrap-up</span>
          </button>

          {/* Theme skin quick switcher dots */}
          <div className="hidden items-center gap-1 rounded-xl border border-borderline/75 bg-elevated/50 px-2 py-1.5 xl:flex">
            <Palette className="mr-0.5 h-3 w-3 text-muted" />
            {data.skins.slice(0, 4).map((skin) => {
              const isActive = skin.id === data.settings.activeSkinId;
              return (
                <button
                  key={skin.id}
                  type="button"
                  onClick={() => setSkin(skin.id)}
                  title={`Theme: ${skin.name}`}
                  className={`h-4 w-4 rounded-full border transition ${
                    isActive ? "scale-110 border-accent ring-2 ring-accent/35" : "border-white/20 hover:scale-105"
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${skin.colors.canvas} 50%, ${skin.colors.accent} 50%)`,
                  }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !data.settings.soundEnabled })}
            className="rounded-xl border border-borderline/75 bg-elevated/50 p-1.5 text-muted transition hover:text-ink"
            title={data.settings.soundEnabled ? "Mute tactile audio" : "Enable tactile audio"}
          >
            {data.settings.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-danger" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="flex items-center gap-1 rounded-xl border border-borderline/75 bg-elevated/60 px-2 py-1.5 font-mono text-[11px] text-muted transition hover:border-accent/45 hover:text-ink"
            title="Command Palette (Ctrl+K)"
          >
            <Command className="h-3 w-3" />
            <span>K</span>
          </button>
        </div>
      </div>
    </header>
  );
}
