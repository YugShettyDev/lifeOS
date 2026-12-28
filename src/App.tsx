import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppProvider, useApp } from "./context/AppContext";
import { Header } from "./components/layout/Header";
import { NextMoveBar } from "./components/layout/NextMoveBar";
import { CommandPalette } from "./components/layout/CommandPalette";
import { TodayView } from "./components/today/TodayView";
import { AnalyticsView } from "./components/analytics/AnalyticsView";
import { BacklogView } from "./components/backlog/BacklogView";
import { ShopView } from "./components/shop/ShopView";
import { SettingsView } from "./components/settings/SettingsView";
import { FocusSanctuary } from "./components/today/FocusSanctuary";
import { UrgeShield } from "./components/overlays/UrgeShield";
import { NightWrapUp } from "./components/overlays/NightWrapUp";
import { PullFromBacklog } from "./components/overlays/PullFromBacklog";
import { TaskEditorModal } from "./components/overlays/TaskEditorModal";
import { CategoryManagerModal } from "./components/overlays/CategoryManagerModal";
import { DayInspector } from "./components/overlays/DayInspector";
import { FloatingRewards } from "./components/ui/FloatingRewards";
import { UpdateBanner } from "./components/layout/UpdateBanner";

function LifeOSShell() {
  const { activeView, hydrated } = useApp();

  if (!hydrated) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-canvas text-ink">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
          <span className="font-mono text-xs tracking-wider text-muted">
            Loading LifeOS...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-canvas text-ink transition-colors duration-200">
      <Header />
      <NextMoveBar />

      <main className="flex-1 overflow-y-auto px-4 py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
          >
            {activeView === "today" && <TodayView />}
            {activeView === "analytics" && <AnalyticsView />}
            {activeView === "backlog" && <BacklogView />}
            {activeView === "shop" && <ShopView />}
            {activeView === "settings" && <SettingsView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Global Overlays, Modals & Sanctuary */}
      <CommandPalette />
      <FocusSanctuary />
      <UrgeShield />
      <NightWrapUp />
      <PullFromBacklog />
      <TaskEditorModal />
      <CategoryManagerModal />
      <DayInspector />
      <FloatingRewards />
      <UpdateBanner />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <LifeOSShell />
    </AppProvider>
  );
}
