import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  FolderKanban,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import type { ViewId } from "../../types";
import { calculateTotals, getMilestoneProgressList } from "../../utils/metrics";
import { MILESTONE_DEFINITIONS } from "../../defaults";
import { ArtifactEmblem } from "../ui/ArtifactEmblem";
import { formatClockTime } from "../../utils/date";

const NAV_ITEMS: Array<{
  id: ViewId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "today", label: "Today", icon: Sparkles },
  { id: "analytics", label: "Consistency", icon: BarChart3 },
  { id: "backlog", label: "Backlog", icon: FolderKanban },
  { id: "shop", label: "Shop", icon: ShoppingBag },
  { id: "settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const {
    data,
    now,
    todayKey,
    activeView,
    setActiveView,
    isLightMode,
    toggleLightDark,
    colorStudioOpen,
    setColorStudioOpen,
    setCommandPaletteOpen,
    updateSettings,
    saveState,
    activeFocus,
    setFocusInSanctuary,
  } = useApp();

  const collapsed = !!data.settings.sidebarCollapsed;

  const totals = useMemo(() => calculateTotals(data), [data]);
  const unclaimedCount = useMemo(
    () => getMilestoneProgressList(data, todayKey).filter((m) => m.unlocked && !m.claimed).length,
    [data, todayKey]
  );
  const equippedArtifact = useMemo(() => {
    const id = data.equippedArtifactId;
    if (!id) return null;
    const builtIn = MILESTONE_DEFINITIONS.find((m) => m.id === id);
    if (builtIn) return { shape: builtIn.artifactShape, color: builtIn.color, name: builtIn.artifactName };
    const custom = (data.customMilestones ?? []).find((c) => c.id === id);
    if (custom) return { shape: custom.artifactShape, color: custom.color, name: custom.artifactName };
    return null;
  }, [data.equippedArtifactId, data.customMilestones]);

  return (
    <aside
      className={`relative z-20 flex h-screen shrink-0 flex-col justify-between border-r border-borderline/55 bg-elevated/42 py-4 backdrop-blur-2xl transition-[width] duration-200 select-none ${
        collapsed ? "w-[68px] items-center px-2" : "w-[228px] px-3"
      }`}
    >
      {/* Top section */}
      <div className={`flex flex-col gap-4 ${collapsed ? "items-center w-full" : ""}`}>
        {/* Brand & collapse toggle */}
        <div
          className={`flex items-center ${
            collapsed ? "flex-col gap-2" : "justify-between px-2"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-accent text-accent-ink shadow-sm">
              <span className="text-xs font-extrabold tracking-tight">L</span>
            </div>
            {!collapsed && (
              <div className="leading-none">
                <div className="text-[13px] font-bold tracking-tight text-ink">LifeOS</div>
                <div className="mt-0.5 flex items-center gap-1 font-mono text-[9.5px] text-muted">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      saveState === "saved"
                        ? "bg-success"
                        : saveState === "saving"
                        ? "bg-accent animate-pulse"
                        : "bg-danger"
                    }`}
                  />
                  <span>{formatClockTime(now).slice(0, 5)}</span>
                </div>
              </div>
            )}
          </div>

          <div className={`flex items-center gap-0.5 ${collapsed ? "flex-col" : ""}`}>
            {!collapsed && (
              <button
                type="button"
                onClick={() => updateSettings({ soundEnabled: !data.settings.soundEnabled })}
                className="rounded-lg p-1.5 text-muted/80 transition hover:bg-card/80 hover:text-ink"
                title={data.settings.soundEnabled ? "Mute tactile audio" : "Enable audio"}
              >
                {data.settings.soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-danger" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => updateSettings({ sidebarCollapsed: !collapsed })}
              className="rounded-lg p-1.5 text-muted/80 transition hover:bg-card/80 hover:text-ink"
              title={collapsed ? "Expand sidebar (Ctrl+\\)" : "Collapse sidebar (Ctrl+\\)"}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-3.5 w-3.5" />
              ) : (
                <PanelLeftClose className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Calm Search / Command Trigger */}
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          title="Quick Find (Ctrl+K)"
          className={`flex items-center rounded-xl bg-card/70 text-xs text-muted shadow-sm ring-1 ring-borderline/50 transition hover:bg-card hover:text-ink ${
            collapsed ? "h-9 w-9 justify-center" : "justify-between px-3 py-2"
          }`}
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            {!collapsed && <span>Quick Find</span>}
          </span>
          {!collapsed && (
            <kbd className="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-[9.5px] text-muted">
              Ctrl K
            </kbd>
          )}
        </button>

        {/* Primary Navigation */}
        <nav className={`flex flex-col gap-0.5 ${collapsed ? "items-center w-full" : ""}`}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                title={collapsed ? item.label : undefined}
                className={`relative flex items-center rounded-xl text-[13px] font-medium transition ${
                  collapsed ? "h-10 w-10 justify-center" : "gap-2.5 px-3 py-2"
                } ${active ? "text-ink" : "text-muted hover:bg-card/45 hover:text-ink"}`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-card shadow-sm ring-1 ring-borderline/50"
                  />
                )}
                <Icon
                  className={`relative z-10 h-4 w-4 transition ${
                    active ? "text-accent" : "text-muted"
                  }`}
                />
                {!collapsed && <span className="relative z-10">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {activeFocus && !activeFocus.inSanctuary && (
          <button
            type="button"
            onClick={() => setFocusInSanctuary(true)}
            title="Resume Focus Sanctuary"
            className={`flex items-center rounded-xl bg-accent/12 text-xs font-medium text-accent ring-1 ring-accent/25 transition hover:bg-accent/20 ${
              collapsed ? "h-9 w-9 justify-center" : "gap-2 px-3 py-2 text-left"
            }`}
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
            {!collapsed && <span className="truncate">Resume Sanctuary</span>}
          </button>
        )}
      </div>

      {/* Bottom section */}
      <div className={`flex flex-col gap-2 ${collapsed ? "items-center w-full" : ""}`}>
        <div className={`flex gap-1.5 ${collapsed ? "flex-col items-center" : "items-center"}`}>
          <button
            type="button"
            onClick={toggleLightDark}
            className={`flex items-center justify-center rounded-xl bg-card/70 text-xs font-medium text-ink/90 shadow-sm ring-1 ring-borderline/45 transition hover:bg-card ${
              collapsed ? "h-9 w-9" : "flex-1 gap-1.5 py-2"
            }`}
            title={isLightMode ? "Switch to Obsidian Dark" : "Switch to Porcelain Light"}
          >
            {isLightMode ? (
              <>
                <Moon className="h-3.5 w-3.5 text-muted" />
                {!collapsed && <span>Dark</span>}
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-accent" />
                {!collapsed && <span>Light</span>}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setColorStudioOpen(!colorStudioOpen)}
            className={`flex items-center justify-center rounded-xl text-xs font-medium shadow-sm ring-1 transition ${
              collapsed ? "h-9 w-9" : "flex-1 gap-1.5 py-2"
            } ${
              colorStudioOpen
                ? "bg-accent text-accent-ink ring-accent"
                : "bg-card/70 text-ink/90 ring-borderline/45 hover:bg-card"
            }`}
            title="Open live full-spectrum Color Studio"
          >
            <Palette className="h-3.5 w-3.5" />
            {!collapsed && <span>Studio</span>}
          </button>
        </div>

        {/* Minimal corner Shop / Equipped Artifact pill */}
        {data.settings.gameMode && (
          <button
            type="button"
            onClick={() => setActiveView("shop")}
            className={`group relative flex items-center rounded-xl bg-card/60 ring-1 ring-borderline/40 transition hover:bg-card ${
              collapsed ? "h-10 w-10 justify-center" : "justify-between px-3 py-2"
            }`}
            title={
              equippedArtifact
                ? `${equippedArtifact.name} · ${totals.spendableCredits} CR`
                : `${totals.currentRank.label} · ${totals.spendableCredits} CR`
            }
          >
            {collapsed ? (
              <>
                {equippedArtifact ? (
                  <ArtifactEmblem
                    shape={equippedArtifact.shape}
                    color={equippedArtifact.color}
                    size={22}
                    glow
                  />
                ) : (
                  <span
                    className="font-mono text-xs font-bold"
                    style={{ color: totals.currentRank.color }}
                  >
                    {totals.currentRank.rank}
                  </span>
                )}
                {unclaimedCount > 0 && (
                  <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent animate-pulse" />
                )}
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  {equippedArtifact ? (
                    <ArtifactEmblem
                      shape={equippedArtifact.shape}
                      color={equippedArtifact.color}
                      size={20}
                      glow
                    />
                  ) : (
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded-md font-mono text-[10px] font-bold"
                      style={{
                        backgroundColor: `${totals.currentRank.color}22`,
                        color: totals.currentRank.color,
                      }}
                    >
                      {totals.currentRank.rank}
                    </span>
                  )}
                  <span className="font-mono text-[11px] font-medium text-muted group-hover:text-ink">
                    {totals.currentRank.rank} · {totals.totalXp}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {unclaimedCount > 0 && (
                    <span
                      className="h-2 w-2 rounded-full bg-accent animate-pulse"
                      title={`${unclaimedCount} milestone reward(s) ready to claim!`}
                    />
                  )}
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-accent">
                    {totals.spendableCredits} CR
                  </span>
                </div>
              </>
            )}
          </button>
        )}
      </div>
    </aside>
  );
}
