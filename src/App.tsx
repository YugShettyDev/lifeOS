import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppProvider, useApp } from "./context/AppContext";
import { Sidebar } from "./components/layout/Sidebar";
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
import { ColorStudioDrawer } from "./components/overlays/ColorStudioDrawer";
import { FloatingRewards } from "./components/ui/FloatingRewards";
import { UpdateBanner } from "./components/layout/UpdateBanner";
import { FloatingFocusWidget } from "./components/today/FloatingFocusWidget";
import { isTauriEnvironment } from "./utils/storage";

function LifeOSShell() {
  const { activeView, hydrated, isFloatingWidget } = useApp();

  if (isFloatingWidget && isTauriEnvironment()) {
    return <FloatingFocusWidget />;
  }

  if (!hydrated) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-canvas text-ink">
        <div className="flex flex-col items-center gap-3">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-accent/25 border-t-accent" />
          <span className="font-mono text-[11px] tracking-wider text-muted">
            Loading LifeOS…
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-screen overflow-hidden bg-canvas text-ink transition-colors duration-300">
      {/* Subtle Apple-style ambient radial light wash tinted by active accent */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[360px] transition-all duration-500"
        style={{
          background:
            "radial-gradient(65% 100% at 62% -10%, rgb(var(--accent) / 0.11), transparent 72%)",
        }}
      />
      {/* Whisper-quiet tactile matte film grain */}
      <div className="canvas-grain pointer-events-none fixed inset-0 z-[1]" />

      <Sidebar />

      <main className="relative z-10 flex-1 overflow-y-auto px-6 py-7 lg:px-10 lg:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-[1160px]"
          >
            {activeView === "today" && <TodayView />}
            {activeView === "analytics" && <AnalyticsView />}
            {activeView === "backlog" && <BacklogView />}
            {activeView === "shop" && <ShopView />}
            {activeView === "settings" && <SettingsView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Overlays, Modals, Live Color Studio & Sanctuary */}
      <ColorStudioDrawer />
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
      <FloatingFocusWidget />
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
