import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Compass,
  FolderKanban,
  Moon,
  Palette,
  Play,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Tag,
  Timer,
} from "lucide-react";
import { useApp } from "../../context/AppContext";

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

export function CommandPalette() {
  const {
    data,
    commandPaletteOpen,
    setCommandPaletteOpen,
    setActiveView,
    openTaskEditor,
    setNightWrapUpOpen,
    setUrgeShieldOpen,
    setPullBacklogOpen,
    setCategoryModalOpen,
    startPresetFocus,
    startOpenFlow,
    setSkin,
    toggleLightDark,
    setColorStudioOpen,
  } = useApp();

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery("");
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [commandPaletteOpen]);

  const items = useMemo<CommandItem[]>(() => {
    const close = () => setCommandPaletteOpen(false);
    const list: CommandItem[] = [
      {
        id: "act-color-studio",
        group: "Appearance",
        label: "Open Floating Color Studio",
        hint: "Full OKLCH / RGB spectrum",
        icon: Palette,
        action: () => {
          close();
          setColorStudioOpen(true);
        },
      },
      {
        id: "act-toggle-mode",
        group: "Appearance",
        label: "Toggle Light / Dark Mode",
        hint: "1-click switch",
        icon: Moon,
        action: () => {
          close();
          toggleLightDark();
        },
      },
      {
        id: "act-new-task",
        group: "Actions",
        label: "Create New Task",
        hint: "Slide-over editor",
        icon: Plus,
        action: () => {
          close();
          openTaskEditor(null);
        },
      },
      {
        id: "act-open-flow",
        group: "Actions",
        label: "Launch Open Flow Stopwatch",
        hint: "Focus Sanctuary",
        icon: Timer,
        action: () => {
          close();
          startOpenFlow("Open Flow");
        },
      },
      {
        id: "act-wrap-up",
        group: "Actions",
        label: "Open Night Wrap-up Check-in",
        hint: "Screen → Cold Turkey → Summary",
        icon: Moon,
        action: () => {
          close();
          setNightWrapUpOpen(true);
        },
      },
      {
        id: "act-urge",
        group: "Actions",
        label: "Activate Urge Shield",
        hint: `${data.settings.urgeShieldSeconds}s redirect`,
        icon: ShieldAlert,
        action: () => {
          close();
          setUrgeShieldOpen(true);
        },
      },
      {
        id: "act-pull",
        group: "Actions",
        label: "Pull Chunk from Backlog Vault",
        icon: FolderKanban,
        action: () => {
          close();
          setPullBacklogOpen(true);
        },
      },
      {
        id: "act-cats",
        group: "Actions",
        label: "Manage Categories (+ Cat)",
        icon: Tag,
        action: () => {
          close();
          setCategoryModalOpen(true);
        },
      },
      // Focus presets
      ...data.focusPresets.map((p) => ({
        id: `pre-${p.id}`,
        group: "Focus Presets",
        label: `Start ${p.name}`,
        hint: `${p.durationMinutes}m`,
        icon: Play,
        action: () => {
          close();
          startPresetFocus(p);
        },
      })),
      // Navigation
      {
        id: "nav-today",
        group: "Navigate",
        label: "Go to Today Cockpit",
        icon: Compass,
        action: () => {
          close();
          setActiveView("today");
        },
      },
      {
        id: "nav-analytics",
        group: "Navigate",
        label: "Go to Consistency & Analytics",
        icon: BarChart3,
        action: () => {
          close();
          setActiveView("analytics");
        },
      },
      {
        id: "nav-backlog",
        group: "Navigate",
        label: "Go to Backlog Vault",
        icon: FolderKanban,
        action: () => {
          close();
          setActiveView("backlog");
        },
      },
      {
        id: "nav-shop",
        group: "Navigate",
        label: "Go to Reward Shop & Badges",
        icon: ShoppingBag,
        action: () => {
          close();
          setActiveView("shop");
        },
      },
      {
        id: "nav-settings",
        group: "Navigate",
        label: "Go to Settings & Theme Manager",
        icon: Settings,
        action: () => {
          close();
          setActiveView("settings");
        },
      },
      // Theme skins
      ...data.skins.map((skin) => ({
        id: `skin-${skin.id}`,
        group: "Themes",
        label: `Switch theme to ${skin.name}`,
        hint: skin.mode,
        icon: Palette,
        action: () => {
          close();
          setSkin(skin.id);
        },
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint?.toLowerCase().includes(q) ?? false)
    );
  }, [
    data.focusPresets,
    data.settings.urgeShieldSeconds,
    data.skins,
    openTaskEditor,
    query,
    setActiveView,
    setCategoryModalOpen,
    setCommandPaletteOpen,
    setNightWrapUpOpen,
    setPullBacklogOpen,
    setSkin,
    setUrgeShieldOpen,
    startOpenFlow,
    startPresetFocus,
  ]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(items.length - 1, prev + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === "Enter" && items[selectedIndex]) {
      e.preventDefault();
      items[selectedIndex].action();
    }
  };

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={() => setCommandPaletteOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-borderline bg-card shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-borderline/80 px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a command, focus preset, view, or theme..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-muted/70 outline-none"
              />
              <kbd className="rounded-md border border-borderline bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted">
                ESC
              </kbd>
            </div>
            <div className="max-h-[380px] overflow-y-auto p-2">
              {items.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-muted">
                  No commands match “{query}”.
                </div>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={item.action}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                        active ? "bg-accent/15 text-ink" : "text-muted hover:bg-elevated/70"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${active ? "text-accent" : "text-muted"}`}
                        />
                        <span className={`text-xs font-medium ${active ? "text-ink" : ""}`}>
                          {item.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.hint && (
                          <span className="font-mono text-[10px] text-muted">{item.hint}</span>
                        )}
                        <span className="rounded-md bg-elevated px-1.5 py-0.5 text-[10px] text-muted">
                          {item.group}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
