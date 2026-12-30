import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  AmbientSound,
  AppData,
  AppSettings,
  Category,
  ColdTurkeyEntry,
  CustomMilestone,
  DayRecord,
  FloatingReward,
  FocusPreset,
  FocusSession,
  Project,
  ProjectStep,
  RewardItem,
  Task,
  ThemeColors,
  ThemeSkin,
  ToastMessage,
  Tracker,
  ViewId,
} from "../types";
import { MILESTONE_DEFINITIONS, createBlankCanvasData, createStarterData, uid } from "../defaults";
import { generatePaletteFromSeed, getContrastText, hexToRgbTriplet, type HarmonyMode } from "../utils/color";
import { addDays, formatSeconds, getTodayKey } from "../utils/date";
import {
  enterNativeFloatingWidget,
  exitNativeFloatingWidget,
  setNativeWindowTitle,
} from "../utils/floatingWindow";
import {
  playClick,
  playFocusCompleteChime,
  playSoftAlert,
  playStepTick,
  playSuccessChime,
  setAmbientVolume,
  startAmbientNoise,
  stopAmbientNoise,
} from "../utils/audio";
import {
  findNewUnlockedBadges,
  getActiveSkin,
  getEmptyDayRecord,
  getResolvedColors,
  getTrackerProgress,
} from "../utils/metrics";
import { loadAppData, saveAppData, sendDesktopNotification } from "../utils/storage";

export interface ActiveFocusState {
  presetId?: string;
  label: string;
  mode: "countdown" | "open-flow";
  durationSeconds: number; // for countdown
  elapsedSeconds: number;
  running: boolean;
  linkedTrackerId?: string;
  color: string;
  xp: number;
  credits: number;
  inSanctuary: boolean;
  dateKey: string;
}

interface TaskEditorState {
  open: boolean;
  task: Task | null;
  defaultDateKey?: string;
}

interface AppContextValue {
  data: AppData;
  hydrated: boolean;
  saveState: "saved" | "saving" | "error";
  now: Date;
  todayKey: string;
  selectedDateKey: string;
  setSelectedDateKey: (key: string) => void;
  stepSelectedDate: (delta: number) => void;
  goToToday: () => void;

  activeView: ViewId;
  setActiveView: (view: ViewId) => void;
  resolvedColors: ThemeColors;
  isLightMode: boolean;

  // Overlays
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  nightWrapUpOpen: boolean;
  setNightWrapUpOpen: (open: boolean) => void;
  urgeShieldOpen: boolean;
  setUrgeShieldOpen: (open: boolean) => void;
  pullBacklogOpen: boolean;
  setPullBacklogOpen: (open: boolean) => void;
  categoryModalOpen: boolean;
  setCategoryModalOpen: (open: boolean) => void;
  taskEditor: TaskEditorState;
  openTaskEditor: (task?: Task | null, defaultDateKey?: string) => void;
  closeTaskEditor: () => void;
  inspectorDateKey: string | null;
  setInspectorDateKey: (key: string | null) => void;
  colorStudioOpen: boolean;
  setColorStudioOpen: (open: boolean) => void;

  // Visual feedback
  floatingRewards: FloatingReward[];
  spawnFloating: (text: string, color?: string, x?: number, y?: number) => void;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage["tone"]) => void;

  // Settings / Theme
  updateSettings: (patch: Partial<AppSettings>) => void;
  setSkin: (skinId: string) => void;
  toggleLightDark: () => void;
  overrideThemeColor: (key: keyof ThemeColors, hex: string) => void;
  applyThemeColorsBatch: (colors: ThemeColors, updateHeatmap?: boolean) => void;
  resetCustomThemeColors: () => void;
  saveNewSkin: (name: string, mode: "light" | "dark", colors: ThemeColors) => ThemeSkin;
  updateSkin: (id: string, patch: Partial<ThemeSkin>) => void;
  deleteSkin: (id: string) => void;
  applyCoverImage: (dataUrl: string, swatches: string[]) => void;
  clearCoverImage: () => void;
  matchThemeToCover: (mode?: "light" | "dark", harmony?: HarmonyMode) => void;

  // Categories
  addCategory: (name: string, color: string) => Category;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // Tasks
  addTask: (task: Omit<Task, "id" | "createdAt">) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (taskId: string, dateKey?: string, event?: React.MouseEvent) => void;

  // Trackers
  addTracker: (tracker: Omit<Tracker, "id">) => Tracker;
  updateTracker: (id: string, patch: Partial<Tracker>) => void;
  deleteTracker: (id: string) => void;
  adjustTrackerValue: (
    trackerId: string,
    delta: number,
    dateKey?: string,
    event?: React.MouseEvent
  ) => void;
  setTrackerValue: (trackerId: string, value: number, dateKey?: string) => void;

  // Cold Turkey
  setColdTurkeyStatus: (
    status: ColdTurkeyEntry,
    dateKey?: string,
    event?: React.MouseEvent
  ) => void;

  // Pulse & Brain Dump
  setSleepHours: (hours: number | null, dateKey?: string) => void;
  setEnergy: (energy: number | null, dateKey?: string) => void;
  addBrainDump: (text: string, dateKey?: string) => void;
  deleteBrainDump: (noteId: string, dateKey?: string) => void;
  setDayReflection: (text: string, dateKey?: string) => void;
  markDayWrappedUp: (dateKey?: string) => void;

  // Focus Timer & Presets
  activeFocus: ActiveFocusState | null;
  isFloatingWidget: boolean;
  enterFloatingWidget: () => void;
  exitFloatingWidget: () => void;
  startPresetFocus: (preset: FocusPreset) => void;
  startOpenFlow: (label?: string, linkedTrackerId?: string, color?: string) => void;
  toggleFocusRunning: () => void;
  setFocusInSanctuary: (inSanctuary: boolean) => void;
  cancelFocus: () => void;
  completeFocusNow: () => void;
  addFocusPreset: (preset: Omit<FocusPreset, "id">) => FocusPreset;
  updateFocusPreset: (id: string, patch: Partial<FocusPreset>) => void;
  deleteFocusPreset: (id: string) => void;
  deleteFocusSession: (sessionId: string, dateKey: string) => void;
  logManualFocusSession: (input: {
    label: string;
    durationMinutes: number;
    linkedTrackerId?: string;
    color?: string;
    dateKey?: string;
  }) => void;
  setAmbientSoundMode: (sound: AmbientSound) => void;
  setAmbientSoundVolume: (volume: number) => void;

  // Projects (Backlog Vault)
  addProject: (project: Omit<Project, "id" | "createdAt" | "rewardClaimed">) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  addProjectStep: (projectId: string, step: Omit<ProjectStep, "id">) => void;
  updateProjectStep: (projectId: string, stepId: string, patch: Partial<ProjectStep>) => void;
  deleteProjectStep: (projectId: string, stepId: string) => void;
  adjustStepUnits: (projectId: string, stepId: string, delta: number) => void;
  claimProjectReward: (projectId: string, event?: React.MouseEvent) => void;
  pullStepToToday: (projectId: string, stepId: string, dateKey?: string) => void;

  // Shop & Rewards
  addReward: (reward: Omit<RewardItem, "id">) => RewardItem;
  updateReward: (id: string, patch: Partial<RewardItem>) => void;
  deleteReward: (id: string) => void;
  redeemReward: (rewardId: string, availableCredits: number, event?: React.MouseEvent) => boolean;
  deleteRedemption: (redemptionId: string) => void;

  // Milestones & Artifacts
  claimMilestoneReward: (milestoneId: string, event?: React.MouseEvent) => void;
  claimAllReadyMilestones: () => void;
  equipArtifact: (artifactId: string | null) => void;
  addCustomMilestone: (milestone: Omit<CustomMilestone, "id">) => void;
  toggleCustomMilestoneComplete: (id: string, event?: React.MouseEvent) => void;
  deleteCustomMilestone: (id: string) => void;

  // Persistence actions
  replaceAllData: (nextData: AppData, toastText?: string) => void;
  resetToBlankCanvas: () => void;
  resetToStarterPreset: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function mutateDayRecord(
  prev: AppData,
  dateKey: string,
  updater: (rec: DayRecord) => DayRecord
): AppData {
  const existing = prev.dayRecords[dateKey] ?? getEmptyDayRecord(dateKey);
  const nextRec = updater({
    ...existing,
    completedTaskIds: [...existing.completedTaskIds],
    trackerValues: { ...existing.trackerValues },
    brainDump: [...existing.brainDump],
    focusSessions: [...existing.focusSessions],
  });
  return {
    ...prev,
    dayRecords: {
      ...prev.dayRecords,
      [dateKey]: nextRec,
    },
  };
}

function normalizeImportedData(raw: AppData): AppData {
  const fallback = createStarterData();
  return {
    ...fallback,
    ...raw,
    settings: {
      ...fallback.settings,
      ...(raw.settings ?? {}),
      customColors: raw.settings?.customColors ?? {},
      rankThresholds: raw.settings?.rankThresholds?.length
        ? raw.settings.rankThresholds
        : fallback.settings.rankThresholds,
    },
    skins: raw.skins?.length ? raw.skins : fallback.skins,
    categories: Array.isArray(raw.categories) ? raw.categories : [],
    trackers: Array.isArray(raw.trackers) ? raw.trackers : [],
    focusPresets: Array.isArray(raw.focusPresets) ? raw.focusPresets : [],
    tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
    projects: Array.isArray(raw.projects) ? raw.projects : [],
    rewards: Array.isArray(raw.rewards) ? raw.rewards : [],
    redemptions: Array.isArray(raw.redemptions) ? raw.redemptions : [],
    dayRecords: raw.dayRecords ?? {},
    unlockedBadges: raw.unlockedBadges ?? {},
    claimedBadges: Array.isArray(raw.claimedBadges) ? raw.claimedBadges : [],
    equippedArtifactId: raw.equippedArtifactId ?? null,
    customMilestones: Array.isArray(raw.customMilestones) ? raw.customMilestones : [],
    bonusXp: typeof raw.bonusXp === "number" ? raw.bonusXp : 0,
    bonusCredits: typeof raw.bonusCredits === "number" ? raw.bonusCredits : 0,
    spentCredits: typeof raw.spentCredits === "number" ? raw.spentCredits : 0,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(() => createStarterData());
  const [hydrated, setHydrated] = useState(false);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [now, setNow] = useState<Date>(() => new Date());
  const [activeView, setActiveView] = useState<ViewId>("today");

  const todayKey = useMemo(
    () => getTodayKey(data.settings.rolloverHour, now),
    [data.settings.rolloverHour, now]
  );
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    getTodayKey(4, new Date())
  );

  // Overlays
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [nightWrapUpOpen, setNightWrapUpOpen] = useState(false);
  const [urgeShieldOpen, setUrgeShieldOpen] = useState(false);
  const [pullBacklogOpen, setPullBacklogOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [colorStudioOpen, setColorStudioOpen] = useState(false);
  const [inspectorDateKey, setInspectorDateKey] = useState<string | null>(null);
  const [taskEditor, setTaskEditor] = useState<TaskEditorState>({
    open: false,
    task: null,
  });

  // Feedback
  const [floatingRewards, setFloatingRewards] = useState<FloatingReward[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activeFocus, setActiveFocus] = useState<ActiveFocusState | null>(null);
  const [isFloatingWidget, setIsFloatingWidget] = useState(false);

  const saveTimerRef = useRef<number | null>(null);
  const skipNextSaveRef = useRef(true);
  const focusCompletedRef = useRef(false);

  const pushToast = useCallback((text: string, tone: ToastMessage["tone"] = "info") => {
    const id = uid("toast");
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const spawnFloating = useCallback(
    (text: string, color?: string, x?: number, y?: number) => {
      if (!data.settings.gameMode && text.includes("XP")) return;
      const id = uid("flt");
      const fallbackX = typeof window !== "undefined" ? window.innerWidth / 2 : 500;
      const fallbackY = typeof window !== "undefined" ? window.innerHeight * 0.28 : 220;
      setFloatingRewards((prev) => [
        ...prev.slice(-8),
        {
          id,
          text,
          color: color ?? "#E2B05E",
          x: x ?? fallbackX + (Math.random() * 80 - 40),
          y: y ?? fallbackY,
        },
      ]);
      window.setTimeout(() => {
        setFloatingRewards((prev) => prev.filter((f) => f.id !== id));
      }, 1350);
    },
    [data.settings.gameMode]
  );

  // Hydrate from Tauri std::fs JSON or localStorage fallback
  useEffect(() => {
    let mounted = true;
    loadAppData()
      .then((loaded) => {
        if (!mounted) return;
        if (loaded) {
          const normalized = normalizeImportedData(loaded);
          skipNextSaveRef.current = true;
          setData(normalized);
          setSelectedDateKey(getTodayKey(normalized.settings.rolloverHour, new Date()));
        } else {
          const starter = createStarterData();
          skipNextSaveRef.current = false;
          setData(starter);
          setSelectedDateKey(getTodayKey(starter.settings.rolloverHour, new Date()));
          saveAppData(starter).catch(() => {});
        }
        setHydrated(true);
      })
      .catch(() => {
        if (!mounted) return;
        setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Debounced auto-save to lifeos-data.json
  useEffect(() => {
    if (!hydrated) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    setSaveState("saving");
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      saveAppData(data)
        .then(() => setSaveState("saved"))
        .catch((err) => {
          console.error("Save error:", err);
          setSaveState("error");
        });
    }, 260);
    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [data, hydrated]);

  // Apply live Theme Skin + HEX overrides as CSS variables
  const resolvedColors = useMemo(() => getResolvedColors(data), [data]);
  const isLightMode = useMemo(() => getActiveSkin(data).mode === "light", [data]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--bg-canvas", hexToRgbTriplet(resolvedColors.canvas));
    root.style.setProperty("--bg-card", hexToRgbTriplet(resolvedColors.card));
    root.style.setProperty("--bg-elevated", hexToRgbTriplet(resolvedColors.elevated));
    root.style.setProperty("--border-color", hexToRgbTriplet(resolvedColors.border));
    root.style.setProperty("--text-primary", hexToRgbTriplet(resolvedColors.text));
    root.style.setProperty("--text-muted", hexToRgbTriplet(resolvedColors.muted));
    root.style.setProperty("--accent", hexToRgbTriplet(resolvedColors.accent));
    root.style.setProperty("--accent-ink", hexToRgbTriplet(getContrastText(resolvedColors.accent)));
    root.style.setProperty("--secondary", hexToRgbTriplet(resolvedColors.secondary));
    root.style.setProperty("--warm-clay", hexToRgbTriplet(resolvedColors.clay));
    root.style.setProperty("--success", hexToRgbTriplet(resolvedColors.success));
    root.style.setProperty("--danger", hexToRgbTriplet(resolvedColors.danger));
    root.style.setProperty(
      "--surface-shadow",
      isLightMode
        ? "0 1px 2px rgba(0, 0, 0, 0.03), 0 12px 32px -18px rgba(0, 0, 0, 0.09)"
        : "0 1px 0 rgba(255, 255, 255, 0.035) inset, 0 14px 36px -20px rgba(0, 0, 0, 0.55)"
    );
    root.style.setProperty(
      "--surface-ring",
      isLightMode ? "rgba(0, 0, 0, 0.045)" : "rgba(255, 255, 255, 0.055)"
    );
    root.style.setProperty(
      "--glass-specular",
      isLightMode ? "rgba(255, 255, 255, 0.65)" : "rgba(255, 255, 255, 0.09)"
    );
    root.dataset.surface = data.settings.surfaceStyle ?? "solid";
    root.dataset.font = data.settings.fontMood ?? "sans";
    root.dataset.mode = isLightMode ? "light" : "dark";
    root.style.colorScheme = isLightMode ? "light" : "dark";
  }, [resolvedColors, isLightMode, data.settings.surfaceStyle, data.settings.fontMood]);

  // Live clock tick (1s)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Global keyboard shortcuts (Ctrl+K, Escape, 1-5 views, N new task, Space in Focus Sanctuary)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key === "\\") {
        e.preventDefault();
        setData((prev) => ({
          ...prev,
          settings: {
            ...prev.settings,
            sidebarCollapsed: !prev.settings.sidebarCollapsed,
          },
        }));
      } else if (e.key === "Escape") {
        if (commandPaletteOpen) setCommandPaletteOpen(false);
        else if (taskEditor.open) setTaskEditor({ open: false, task: null });
        else if (categoryModalOpen) setCategoryModalOpen(false);
        else if (pullBacklogOpen) setPullBacklogOpen(false);
        else if (inspectorDateKey) setInspectorDateKey(null);
        else if (nightWrapUpOpen) setNightWrapUpOpen(false);
        else if (colorStudioOpen) setColorStudioOpen(false);
      } else if (!isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (activeFocus?.inSanctuary && e.code === "Space") {
          e.preventDefault();
          setActiveFocus((prev) => (prev ? { ...prev, running: !prev.running } : prev));
        } else if (!activeFocus?.inSanctuary && !urgeShieldOpen && !commandPaletteOpen) {
          if (e.key === "1") setActiveView("today");
          else if (e.key === "2") setActiveView("analytics");
          else if (e.key === "3") setActiveView("backlog");
          else if (e.key === "4") setActiveView("shop");
          else if (e.key === "5") setActiveView("settings");
          else if (e.key.toLowerCase() === "n") {
            e.preventDefault();
            setTaskEditor({ open: true, task: null });
          }
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    commandPaletteOpen,
    taskEditor.open,
    categoryModalOpen,
    pullBacklogOpen,
    inspectorDateKey,
    nightWrapUpOpen,
    colorStudioOpen,
    activeFocus?.inSanctuary,
    urgeShieldOpen,
  ]);

  // Automatic badge unlock checker
  useEffect(() => {
    if (!hydrated) return;
    const newly = findNewUnlockedBadges(data, todayKey);
    if (newly.length > 0) {
      const ts = new Date().toISOString();
      setData((prev) => {
        const nextBadges = { ...prev.unlockedBadges };
        for (const id of newly) {
          if (!nextBadges[id]) nextBadges[id] = ts;
        }
        return { ...prev, unlockedBadges: nextBadges };
      });
      const firstDef = MILESTONE_DEFINITIONS.find((b) => b.id === newly[0]);
      if (firstDef) {
        pushToast(`Milestone Unlocked: ${firstDef.title} — claim +${firstDef.rewardCredits} CR in Shop!`, "accent");
      }
    }
  }, [data, hydrated, todayKey, pushToast]);

  // Commit finished focus session
  const commitFocusSession = useCallback(
    (focus: ActiveFocusState) => {
      const rawMins =
        focus.mode === "countdown"
          ? Math.max(1, Math.round(focus.durationSeconds / 60))
          : Math.max(1, Math.round(focus.elapsedSeconds / 60));

      const scale =
        focus.mode === "countdown"
          ? 1
          : Math.max(0.25, rawMins / 30);

      const xpEarned = Math.round(focus.xp * scale);
      const creditsEarned = Math.round(focus.credits * scale);

      const session: FocusSession = {
        id: uid("foc"),
        dateKey: focus.dateKey,
        presetId: focus.presetId,
        label: focus.label,
        durationMinutes: rawMins,
        mode: focus.mode,
        linkedTrackerId: focus.linkedTrackerId,
        completedAt: new Date().toISOString(),
        xpEarned,
        creditsEarned,
        color: focus.color,
      };

      setData((prev) =>
        mutateDayRecord(prev, focus.dateKey, (rec) => {
          const nextValues = { ...rec.trackerValues };
          if (focus.linkedTrackerId) {
            const tracker = prev.trackers.find((t) => t.id === focus.linkedTrackerId);
            if (tracker && !tracker.isColdTurkey) {
              const bump =
                tracker.unit === "min" || tracker.unit === "mins"
                  ? rawMins
                  : Math.max(1, tracker.step);
              nextValues[tracker.id] = (nextValues[tracker.id] ?? 0) + bump;
            }
          }
          return {
            ...rec,
            trackerValues: nextValues,
            focusSessions: [...rec.focusSessions, session],
          };
        })
      );

      stopAmbientNoise();
      playFocusCompleteChime(data.settings.soundEnabled);
      if (data.settings.gameMode) {
        spawnFloating(`+${xpEarned} XP  +${creditsEarned} CR`, focus.color);
      }
      pushToast(`Logged ${rawMins}m focus: ${focus.label}`, "success");
      sendDesktopNotification(
        "LifeOS — Focus Complete",
        `${focus.label} (${rawMins}m) finished. +${xpEarned} XP / +${creditsEarned} CR earned.`,
        data.settings.notificationsEnabled
      );
    },
    [data.settings.gameMode, data.settings.notificationsEnabled, data.settings.soundEnabled, pushToast, spawnFloating]
  );

  // Focus timer ticking interval
  useEffect(() => {
    if (!activeFocus || !activeFocus.running) return;
    const id = window.setInterval(() => {
      setActiveFocus((prev) => {
        if (!prev || !prev.running) return prev;
        const nextElapsed = prev.elapsedSeconds + 1;
        if (prev.mode === "countdown" && nextElapsed >= prev.durationSeconds) {
          if (!focusCompletedRef.current) {
            focusCompletedRef.current = true;
            window.setTimeout(() => {
              setIsFloatingWidget(false);
              exitNativeFloatingWidget();
              commitFocusSession({ ...prev, elapsedSeconds: prev.durationSeconds, running: false });
              setActiveFocus(null);
            }, 0);
          }
          return { ...prev, elapsedSeconds: prev.durationSeconds, running: false };
        }
        return { ...prev, elapsedSeconds: nextElapsed };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeFocus?.running, commitFocusSession]);

  // Keep Windows title bar & taskbar live with active focus timer
  useEffect(() => {
    if (!activeFocus) {
      setNativeWindowTitle("LifeOS");
      return;
    }
    const secs =
      activeFocus.mode === "countdown"
        ? Math.max(0, activeFocus.durationSeconds - activeFocus.elapsedSeconds)
        : activeFocus.elapsedSeconds;
    const prefix = activeFocus.running ? "" : "⏸ ";
    setNativeWindowTitle(`${prefix}${formatSeconds(secs)} · ${activeFocus.label} — LifeOS`);
  }, [activeFocus?.elapsedSeconds, activeFocus?.durationSeconds, activeFocus?.label, activeFocus?.mode, activeFocus?.running, !!activeFocus]);

  // Ambient sound sync with sanctuary state
  useEffect(() => {
    if (activeFocus?.inSanctuary && data.settings.ambientSound !== "none") {
      startAmbientNoise(data.settings.ambientSound, data.settings.ambientVolume);
    } else if (!activeFocus?.inSanctuary) {
      stopAmbientNoise();
    }
  }, [activeFocus?.inSanctuary, data.settings.ambientSound, data.settings.ambientVolume]);

  const setAmbientSoundMode = useCallback((sound: AmbientSound) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ambientSound: sound },
    }));
    if (sound === "none") {
      stopAmbientNoise();
    } else {
      startAmbientNoise(sound, data.settings.ambientVolume);
    }
  }, [data.settings.ambientVolume]);

  const setAmbientSoundVolume = useCallback((volume: number) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ambientVolume: volume },
    }));
    setAmbientVolume(volume);
  }, []);

  const stepSelectedDate = useCallback((delta: number) => {
    setSelectedDateKey((prev) => addDays(prev, delta));
  }, []);

  const goToToday = useCallback(() => {
    setSelectedDateKey(getTodayKey(data.settings.rolloverHour, new Date()));
  }, [data.settings.rolloverHour]);

  const openTaskEditor = useCallback((task: Task | null = null, defaultDateKey?: string) => {
    setTaskEditor({ open: true, task, defaultDateKey });
  }, []);

  const closeTaskEditor = useCallback(() => {
    setTaskEditor({ open: false, task: null });
  }, []);

  // Settings & Theme
  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const setSkin = useCallback(
    (skinId: string) => {
      playClick(data.settings.soundEnabled);
      setData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          activeSkinId: skinId,
          customColors: {},
        },
      }));
    },
    [data.settings.soundEnabled]
  );

  const toggleLightDark = useCallback(() => {
    playClick(data.settings.soundEnabled);
    setData((prev) => {
      const current = prev.skins.find((s) => s.id === prev.settings.activeSkinId);
      const wantMode = current?.mode === "dark" ? "light" : "dark";
      const target =
        prev.skins.find((s) => s.mode === wantMode && s.id === (wantMode === "light" ? "porcelain-light" : "midnight-slate")) ??
        prev.skins.find((s) => s.mode === wantMode) ??
        prev.skins[0];
      if (!target) return prev;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          activeSkinId: target.id,
          customColors: {},
        },
      };
    });
  }, [data.settings.soundEnabled]);

  const overrideThemeColor = useCallback((key: keyof ThemeColors, hex: string) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        customColors: {
          ...prev.settings.customColors,
          [key]: hex.toUpperCase(),
        },
      },
    }));
  }, []);

  const applyThemeColorsBatch = useCallback((colors: ThemeColors, updateHeatmap = true) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        customColors: { ...colors },
        heatmapBaseColor: updateHeatmap ? colors.accent : prev.settings.heatmapBaseColor,
      },
    }));
  }, []);

  const resetCustomThemeColors = useCallback(() => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        customColors: {},
      },
    }));
    pushToast("Restored skin default colors.", "info");
  }, [pushToast]);

  const saveNewSkin = useCallback(
    (name: string, mode: "light" | "dark", colors: ThemeColors): ThemeSkin => {
      const skin: ThemeSkin = {
        id: uid("skin"),
        name: name.trim() || "Custom Theme",
        mode,
        colors: { ...colors },
        isCustom: true,
      };
      setData((prev) => ({
        ...prev,
        skins: [...prev.skins, skin],
        settings: {
          ...prev.settings,
          activeSkinId: skin.id,
          customColors: {},
          heatmapBaseColor: colors.accent,
        },
      }));
      playClick(data.settings.soundEnabled);
      pushToast(`Saved & applied theme: ${skin.name}`, "accent");
      return skin;
    },
    [data.settings.soundEnabled, pushToast]
  );

  const updateSkin = useCallback((id: string, patch: Partial<ThemeSkin>) => {
    setData((prev) => ({
      ...prev,
      skins: prev.skins.map((s) =>
        s.id === id
          ? { ...s, ...patch, colors: patch.colors ? { ...s.colors, ...patch.colors } : s.colors }
          : s
      ),
    }));
  }, []);

  const deleteSkin = useCallback(
    (id: string) => {
      setData((prev) => {
        if (prev.skins.length <= 1) return prev;
        const nextSkins = prev.skins.filter((s) => s.id !== id);
        const nextActive =
          prev.settings.activeSkinId === id ? nextSkins[0].id : prev.settings.activeSkinId;
        return {
          ...prev,
          skins: nextSkins,
          settings: {
            ...prev.settings,
            activeSkinId: nextActive,
            customColors: prev.settings.activeSkinId === id ? {} : prev.settings.customColors,
          },
        };
      });
      pushToast("Removed theme from gallery.", "info");
    },
    [pushToast]
  );

  const applyCoverImage = useCallback(
    (dataUrl: string, swatches: string[]) => {
      setData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          coverImage: dataUrl,
          coverPositionY: 50,
          coverPalette: swatches,
        },
      }));
      playClick(data.settings.soundEnabled);
      pushToast("Cover image updated — tap Match Theme to adapt colors.", "accent");
    },
    [data.settings.soundEnabled, pushToast]
  );

  const clearCoverImage = useCallback(() => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        coverImage: null,
        coverPalette: [],
        sanctuaryStyle:
          prev.settings.sanctuaryStyle === "cover" ? "aurora" : prev.settings.sanctuaryStyle,
      },
    }));
    pushToast("Cover image removed.", "info");
  }, [pushToast]);

  const matchThemeToCover = useCallback(
    (mode?: "light" | "dark", harmony: HarmonyMode = "calm") => {
      const seed = data.settings.coverPalette?.[0];
      if (!seed) return;
      const targetMode = mode ?? (isLightMode ? "light" : "dark");
      const generated = generatePaletteFromSeed(seed, targetMode, harmony);
      setData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          customColors: generated,
          heatmapBaseColor: generated.accent,
        },
      }));
      playSuccessChime(data.settings.soundEnabled);
      pushToast("Adapted theme palette to your cover image!", "accent");
    },
    [data.settings.coverPalette, data.settings.soundEnabled, isLightMode, pushToast]
  );

  // Categories
  const addCategory = useCallback((name: string, color: string): Category => {
    const cat: Category = { id: uid("cat"), name: name.trim(), color: color.toUpperCase() };
    setData((prev) => ({ ...prev, categories: [...prev.categories, cat] }));
    return cat;
  }, []);

  const updateCategory = useCallback((id: string, patch: Partial<Category>) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
      tasks: prev.tasks.map((t) => (t.categoryId === id ? { ...t, categoryId: "" } : t)),
    }));
  }, []);

  // Tasks
  const addTask = useCallback((taskInput: Omit<Task, "id" | "createdAt">): Task => {
    const task: Task = {
      ...taskInput,
      id: uid("tsk"),
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
    return task;
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const toggleTaskComplete = useCallback(
    (taskId: string, dateKey?: string, event?: React.MouseEvent) => {
      const targetKey = dateKey ?? selectedDateKey;
      const task = data.tasks.find((t) => t.id === taskId);
      const record = data.dayRecords[targetKey] ?? getEmptyDayRecord(targetKey);
      const isDone = record.completedTaskIds.includes(taskId);

      setData((prev) =>
        mutateDayRecord(prev, targetKey, (rec) => {
          const exists = rec.completedTaskIds.includes(taskId);
          return {
            ...rec,
            completedTaskIds: exists
              ? rec.completedTaskIds.filter((id) => id !== taskId)
              : [...rec.completedTaskIds, taskId],
          };
        })
      );

      if (!isDone) {
        playSuccessChime(data.settings.soundEnabled);
        if (task && data.settings.gameMode) {
          const catColor = data.categories.find((c) => c.id === task.categoryId)?.color;
          spawnFloating(
            `+${task.xp} XP  +${task.credits} CR`,
            catColor ?? resolvedColors.accent,
            event?.clientX,
            event?.clientY
          );
        }
      } else {
        playClick(data.settings.soundEnabled);
      }
    },
    [
      data.categories,
      data.dayRecords,
      data.settings.gameMode,
      data.settings.soundEnabled,
      data.tasks,
      resolvedColors.accent,
      selectedDateKey,
      spawnFloating,
    ]
  );

  // Trackers
  const addTracker = useCallback((trackerInput: Omit<Tracker, "id">): Tracker => {
    const tracker: Tracker = { ...trackerInput, id: uid("trk") };
    setData((prev) => ({ ...prev, trackers: [...prev.trackers, tracker] }));
    return tracker;
  }, []);

  const updateTracker = useCallback((id: string, patch: Partial<Tracker>) => {
    setData((prev) => ({
      ...prev,
      trackers: prev.trackers.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTracker = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      trackers: prev.trackers.filter((t) => t.id !== id),
    }));
  }, []);

  const adjustTrackerValue = useCallback(
    (trackerId: string, delta: number, dateKey?: string, event?: React.MouseEvent) => {
      const targetKey = dateKey ?? selectedDateKey;
      const tracker = data.trackers.find((t) => t.id === trackerId);
      if (!tracker) return;

      const prevRec = data.dayRecords[targetKey] ?? getEmptyDayRecord(targetKey);
      const prevProg = getTrackerProgress(tracker, prevRec);
      const nextVal = Math.max(0, (prevRec.trackerValues[trackerId] ?? 0) + delta);

      setData((prev) =>
        mutateDayRecord(prev, targetKey, (rec) => ({
          ...rec,
          trackerValues: { ...rec.trackerValues, [trackerId]: nextVal },
        }))
      );

      const nextProg = getTrackerProgress(tracker, {
        ...prevRec,
        trackerValues: { ...prevRec.trackerValues, [trackerId]: nextVal },
      });

      if (!prevProg.isComplete && nextProg.isComplete && tracker.mode === "target") {
        playSuccessChime(data.settings.soundEnabled);
        if (data.settings.gameMode) {
          spawnFloating(
            `Goal Hit! +${tracker.xpPerGoal} XP +${tracker.creditsPerGoal} CR`,
            tracker.color,
            event?.clientX,
            event?.clientY
          );
        }
      } else {
        playStepTick(data.settings.soundEnabled, delta >= 0);
      }
    },
    [data.dayRecords, data.settings.gameMode, data.settings.soundEnabled, data.trackers, selectedDateKey, spawnFloating]
  );

  const setTrackerValue = useCallback(
    (trackerId: string, value: number, dateKey?: string) => {
      const targetKey = dateKey ?? selectedDateKey;
      const clamped = Math.max(0, Math.round(value));
      setData((prev) =>
        mutateDayRecord(prev, targetKey, (rec) => ({
          ...rec,
          trackerValues: { ...rec.trackerValues, [trackerId]: clamped },
        }))
      );
      playClick(data.settings.soundEnabled);
    },
    [data.settings.soundEnabled, selectedDateKey]
  );

  // Cold Turkey
  const setColdTurkeyStatus = useCallback(
    (status: ColdTurkeyEntry, dateKey?: string, event?: React.MouseEvent) => {
      const targetKey = dateKey ?? selectedDateKey;
      const prevStatus = (data.dayRecords[targetKey] ?? getEmptyDayRecord(targetKey)).coldTurkey;
      const nextStatus = prevStatus === status ? null : status;

      setData((prev) =>
        mutateDayRecord(prev, targetKey, (rec) => ({
          ...rec,
          coldTurkey: nextStatus,
        }))
      );

      if (nextStatus === "survived") {
        playSuccessChime(data.settings.soundEnabled);
        const ctTracker = data.trackers.find((t) => t.isColdTurkey);
        if (data.settings.gameMode) {
          spawnFloating(
            `Survived! +${data.settings.coldTurkeyBonusXp} XP +${data.settings.coldTurkeyBonusCr} CR`,
            ctTracker?.color ?? "#52A684",
            event?.clientX,
            event?.clientY
          );
        }
      } else if (nextStatus === "lost") {
        playSoftAlert(data.settings.soundEnabled);
        pushToast("Logged Lost tile. Past green days remain intact — reset tomorrow.", "danger");
      } else {
        playClick(data.settings.soundEnabled);
      }
    },
    [
      data.dayRecords,
      data.settings.coldTurkeyBonusCr,
      data.settings.coldTurkeyBonusXp,
      data.settings.gameMode,
      data.settings.soundEnabled,
      data.trackers,
      pushToast,
      selectedDateKey,
      spawnFloating,
    ]
  );

  // Pulse & Brain Dump
  const setSleepHours = useCallback(
    (hours: number | null, dateKey?: string) => {
      const targetKey = dateKey ?? selectedDateKey;
      playClick(data.settings.soundEnabled);
      setData((prev) =>
        mutateDayRecord(prev, targetKey, (rec) => ({ ...rec, sleepHours: hours }))
      );
    },
    [data.settings.soundEnabled, selectedDateKey]
  );

  const setEnergy = useCallback(
    (energy: number | null, dateKey?: string) => {
      const targetKey = dateKey ?? selectedDateKey;
      playClick(data.settings.soundEnabled);
      setData((prev) =>
        mutateDayRecord(prev, targetKey, (rec) => ({ ...rec, energy }))
      );
    },
    [data.settings.soundEnabled, selectedDateKey]
  );

  const addBrainDump = useCallback(
    (text: string, dateKey?: string) => {
      const clean = text.trim();
      if (!clean) return;
      const targetKey = dateKey ?? selectedDateKey;
      playClick(data.settings.soundEnabled);
      setData((prev) =>
        mutateDayRecord(prev, targetKey, (rec) => ({
          ...rec,
          brainDump: [
            { id: uid("dump"), dateKey: targetKey, text: clean, createdAt: new Date().toISOString() },
            ...rec.brainDump,
          ],
        }))
      );
    },
    [data.settings.soundEnabled, selectedDateKey]
  );

  const deleteBrainDump = useCallback(
    (noteId: string, dateKey?: string) => {
      const targetKey = dateKey ?? selectedDateKey;
      setData((prev) =>
        mutateDayRecord(prev, targetKey, (rec) => ({
          ...rec,
          brainDump: rec.brainDump.filter((n) => n.id !== noteId),
        }))
      );
    },
    [selectedDateKey]
  );

  const setDayReflection = useCallback(
    (text: string, dateKey?: string) => {
      const targetKey = dateKey ?? selectedDateKey;
      setData((prev) =>
        mutateDayRecord(prev, targetKey, (rec) => ({
          ...rec,
          reflection: text.trim() || undefined,
        }))
      );
    },
    [selectedDateKey]
  );

  const markDayWrappedUp = useCallback(
    (dateKey?: string) => {
      const targetKey = dateKey ?? selectedDateKey;
      setData((prev) =>
        mutateDayRecord(prev, targetKey, (rec) => ({ ...rec, wrappedUp: true }))
      );
    },
    [selectedDateKey]
  );

  // Focus controls
  const startPresetFocus = useCallback(
    (preset: FocusPreset) => {
      playClick(data.settings.soundEnabled);
      focusCompletedRef.current = false;
      setActiveFocus({
        presetId: preset.id,
        label: preset.name,
        mode: "countdown",
        durationSeconds: Math.max(60, Math.round(preset.durationMinutes * 60)),
        elapsedSeconds: 0,
        running: true,
        linkedTrackerId: preset.linkedTrackerId,
        color: preset.color,
        xp: preset.xp,
        credits: preset.credits,
        inSanctuary: true,
        dateKey: selectedDateKey,
      });
    },
    [data.settings.soundEnabled, selectedDateKey]
  );

  const startOpenFlow = useCallback(
    (label = "Open Flow", linkedTrackerId?: string, color?: string) => {
      playClick(data.settings.soundEnabled);
      focusCompletedRef.current = false;
      const linked = linkedTrackerId
        ? data.trackers.find((t) => t.id === linkedTrackerId)
        : undefined;
      setActiveFocus({
        label,
        mode: "open-flow",
        durationSeconds: 0,
        elapsedSeconds: 0,
        running: true,
        linkedTrackerId,
        color: color ?? linked?.color ?? resolvedColors.accent,
        xp: 35,
        credits: 16,
        inSanctuary: true,
        dateKey: selectedDateKey,
      });
    },
    [data.settings.soundEnabled, data.trackers, resolvedColors.accent, selectedDateKey]
  );

  const toggleFocusRunning = useCallback(() => {
    playClick(data.settings.soundEnabled);
    setActiveFocus((prev) => (prev ? { ...prev, running: !prev.running } : prev));
  }, [data.settings.soundEnabled]);

  const exitFloatingWidget = useCallback(() => {
    setIsFloatingWidget(false);
    exitNativeFloatingWidget();
  }, []);

  const enterFloatingWidget = useCallback(() => {
    setActiveFocus((prev) => (prev ? { ...prev, inSanctuary: false } : prev));
    setIsFloatingWidget(true);
    enterNativeFloatingWidget();
  }, []);

  const setFocusInSanctuary = useCallback((inSanctuary: boolean) => {
    if (inSanctuary) {
      setIsFloatingWidget(false);
      exitNativeFloatingWidget();
    }
    setActiveFocus((prev) => (prev ? { ...prev, inSanctuary } : prev));
  }, []);

  const cancelFocus = useCallback(() => {
    stopAmbientNoise();
    playClick(data.settings.soundEnabled);
    focusCompletedRef.current = false;
    setIsFloatingWidget(false);
    exitNativeFloatingWidget();
    setActiveFocus(null);
  }, [data.settings.soundEnabled]);

  const completeFocusNow = useCallback(() => {
    if (!activeFocus) return;
    if (focusCompletedRef.current) return;
    focusCompletedRef.current = true;
    setIsFloatingWidget(false);
    exitNativeFloatingWidget();
    commitFocusSession({
      ...activeFocus,
      elapsedSeconds:
        activeFocus.mode === "open-flow"
          ? Math.max(60, activeFocus.elapsedSeconds)
          : Math.max(60, activeFocus.elapsedSeconds || activeFocus.durationSeconds),
      durationSeconds:
        activeFocus.mode === "countdown" && activeFocus.elapsedSeconds >= 60
          ? activeFocus.elapsedSeconds
          : activeFocus.durationSeconds,
      running: false,
    });
    setActiveFocus(null);
  }, [activeFocus, commitFocusSession]);

  const addFocusPreset = useCallback((presetInput: Omit<FocusPreset, "id">): FocusPreset => {
    const preset: FocusPreset = { ...presetInput, id: uid("pre") };
    setData((prev) => ({ ...prev, focusPresets: [...prev.focusPresets, preset] }));
    return preset;
  }, []);

  const updateFocusPreset = useCallback((id: string, patch: Partial<FocusPreset>) => {
    setData((prev) => ({
      ...prev,
      focusPresets: prev.focusPresets.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteFocusPreset = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      focusPresets: prev.focusPresets.filter((p) => p.id !== id),
    }));
  }, []);

  const deleteFocusSession = useCallback((sessionId: string, dateKey: string) => {
    setData((prev) =>
      mutateDayRecord(prev, dateKey, (rec) => ({
        ...rec,
        focusSessions: rec.focusSessions.filter((s) => s.id !== sessionId),
      }))
    );
    pushToast("Removed focus session log.", "info");
  }, [pushToast]);

  const logManualFocusSession = useCallback(
    (input: {
      label: string;
      durationMinutes: number;
      linkedTrackerId?: string;
      color?: string;
      dateKey?: string;
    }) => {
      const mins = Math.max(1, Math.round(input.durationMinutes));
      const targetKey = input.dateKey ?? selectedDateKey;
      const linked = input.linkedTrackerId
        ? data.trackers.find((t) => t.id === input.linkedTrackerId)
        : undefined;
      const color = input.color ?? linked?.color ?? resolvedColors.accent;
      const xpEarned = Math.round((mins / 30) * 35);
      const creditsEarned = Math.round((mins / 30) * 16);

      const session: FocusSession = {
        id: uid("foc"),
        dateKey: targetKey,
        label: input.label.trim() || linked?.name || "Offline Focus",
        durationMinutes: mins,
        mode: "open-flow",
        linkedTrackerId: input.linkedTrackerId || undefined,
        completedAt: new Date().toISOString(),
        xpEarned,
        creditsEarned,
        color,
      };

      setData((prev) =>
        mutateDayRecord(prev, targetKey, (rec) => {
          const nextValues = { ...rec.trackerValues };
          if (linked && !linked.isColdTurkey) {
            const bump =
              linked.unit === "min" || linked.unit === "mins"
                ? mins
                : Math.max(1, linked.step);
            nextValues[linked.id] = (nextValues[linked.id] ?? 0) + bump;
          }
          return {
            ...rec,
            trackerValues: nextValues,
            focusSessions: [...rec.focusSessions, session],
          };
        })
      );

      playSuccessChime(data.settings.soundEnabled);
      if (data.settings.gameMode) {
        spawnFloating(`+${xpEarned} XP  +${creditsEarned} CR`, color);
      }
      pushToast(`Logged ${mins}m offline focus: ${session.label}`, "success");
    },
    [data.settings.gameMode, data.settings.soundEnabled, data.trackers, pushToast, resolvedColors.accent, selectedDateKey, spawnFloating]
  );

  // Projects (Backlog Vault)
  const addProject = useCallback(
    (projectInput: Omit<Project, "id" | "createdAt" | "rewardClaimed">): Project => {
      const proj: Project = {
        ...projectInput,
        id: uid("proj"),
        createdAt: new Date().toISOString(),
        rewardClaimed: false,
      };
      setData((prev) => ({ ...prev, projects: [proj, ...prev.projects] }));
      return proj;
    },
    []
  );

  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  }, []);

  const addProjectStep = useCallback((projectId: string, stepInput: Omit<ProjectStep, "id">) => {
    const step: ProjectStep = { ...stepInput, id: uid("stp") };
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, steps: [...p.steps, step] } : p
      ),
    }));
  }, []);

  const updateProjectStep = useCallback(
    (projectId: string, stepId: string, patch: Partial<ProjectStep>) => {
      setData((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                steps: p.steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s)),
              }
            : p
        ),
      }));
    },
    []
  );

  const deleteProjectStep = useCallback((projectId: string, stepId: string) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, steps: p.steps.filter((s) => s.id !== stepId) } : p
      ),
    }));
  }, []);

  const adjustStepUnits = useCallback(
    (projectId: string, stepId: string, delta: number) => {
      playStepTick(data.settings.soundEnabled, delta >= 0);
      setData((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const nextSteps = p.steps.map((s) => {
            if (s.id !== stepId) return s;
            const nextDone = Math.max(0, Math.min(s.unitsTotal, s.unitsDone + delta));
            return { ...s, unitsDone: nextDone };
          });
          const allDone = nextSteps.length > 0 && nextSteps.every((s) => s.unitsDone >= s.unitsTotal);
          return {
            ...p,
            steps: nextSteps,
            completedAt: allDone ? p.completedAt ?? new Date().toISOString() : undefined,
          };
        }),
      }));
    },
    [data.settings.soundEnabled]
  );

  const claimProjectReward = useCallback(
    (projectId: string, event?: React.MouseEvent) => {
      const proj = data.projects.find((p) => p.id === projectId);
      if (!proj || proj.rewardClaimed) return;
      setData((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? { ...p, rewardClaimed: true, completedAt: p.completedAt ?? new Date().toISOString() }
            : p
        ),
      }));
      playFocusCompleteChime(data.settings.soundEnabled);
      if (data.settings.gameMode) {
        spawnFloating(
          `BOSS CLEARED! +${proj.rewardXp} XP +${proj.rewardCredits} CR`,
          proj.color,
          event?.clientX,
          event?.clientY
        );
      }
      pushToast(`Claimed milestone reward for ${proj.title}!`, "success");
    },
    [data.projects, data.settings.gameMode, data.settings.soundEnabled, pushToast, spawnFloating]
  );

  const pullStepToToday = useCallback(
    (projectId: string, stepId: string, dateKey?: string) => {
      const proj = data.projects.find((p) => p.id === projectId);
      const step = proj?.steps.find((s) => s.id === stepId);
      if (!proj || !step) return;
      const targetKey = dateKey ?? selectedDateKey;
      const remaining = Math.max(1, step.unitsTotal - step.unitsDone);
      const task: Task = {
        id: uid("tsk"),
        title: `${step.title} (1 ${step.unitLabel} · ${remaining} left)`,
        categoryId: proj.categoryId,
        scheduleType: "one-off",
        recurrenceDays: [],
        scheduledDate: targetKey,
        xp: 30,
        credits: 15,
        sourceProjectId: proj.id,
        sourceStepId: step.id,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
      playSuccessChime(data.settings.soundEnabled);
      pushToast(`Pulled chunk into ${targetKey === todayKey ? "Today" : targetKey}`, "accent");
    },
    [data.projects, data.settings.soundEnabled, pushToast, selectedDateKey, todayKey]
  );

  // Rewards & Shop
  const addReward = useCallback((rewardInput: Omit<RewardItem, "id">): RewardItem => {
    const item: RewardItem = { ...rewardInput, id: uid("rew") };
    setData((prev) => ({ ...prev, rewards: [...prev.rewards, item] }));
    return item;
  }, []);

  const updateReward = useCallback((id: string, patch: Partial<RewardItem>) => {
    setData((prev) => ({
      ...prev,
      rewards: prev.rewards.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  }, []);

  const deleteReward = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      rewards: prev.rewards.filter((r) => r.id !== id),
    }));
  }, []);

  const redeemReward = useCallback(
    (rewardId: string, availableCredits: number, event?: React.MouseEvent): boolean => {
      const reward = data.rewards.find((r) => r.id === rewardId);
      if (!reward) return false;
      if (availableCredits < reward.cost) {
        playSoftAlert(data.settings.soundEnabled);
        pushToast(`Need ${reward.cost - availableCredits} more CR for ${reward.title}.`, "danger");
        return false;
      }
      const entry = {
        id: uid("red"),
        rewardId: reward.id,
        rewardTitle: reward.title,
        cost: reward.cost,
        redeemedAt: new Date().toISOString(),
        dateKey: todayKey,
      };
      setData((prev) => ({
        ...prev,
        redemptions: [entry, ...prev.redemptions],
      }));
      playSuccessChime(data.settings.soundEnabled);
      spawnFloating(
        `Redeemed! -${reward.cost} CR`,
        resolvedColors.accent,
        event?.clientX,
        event?.clientY
      );
      pushToast(`Enjoy guilt-free: ${reward.title}`, "success");
      return true;
    },
    [
      data.rewards,
      data.settings.soundEnabled,
      pushToast,
      resolvedColors.accent,
      spawnFloating,
      todayKey,
    ]
  );

  const deleteRedemption = useCallback((redemptionId: string) => {
    setData((prev) => ({
      ...prev,
      redemptions: prev.redemptions.filter((r) => r.id !== redemptionId),
    }));
    pushToast("Refunded redemption entry.", "info");
  }, [pushToast]);

  // Milestones & Collectible Artifacts
  const claimMilestoneReward = useCallback(
    (milestoneId: string, event?: React.MouseEvent) => {
      const def = MILESTONE_DEFINITIONS.find((m) => m.id === milestoneId);
      if (!def) return;
      if ((data.claimedBadges ?? []).includes(milestoneId)) return;
      setData((prev) => ({
        ...prev,
        claimedBadges: [...(prev.claimedBadges ?? []), milestoneId],
        unlockedBadges: prev.unlockedBadges[milestoneId]
          ? prev.unlockedBadges
          : { ...prev.unlockedBadges, [milestoneId]: new Date().toISOString() },
      }));
      playFocusCompleteChime(data.settings.soundEnabled);
      spawnFloating(
        `+${def.rewardXp} XP  +${def.rewardCredits} CR · ${def.artifactName}`,
        def.color,
        event?.clientX,
        event?.clientY
      );
      pushToast(`Claimed ${def.artifactName} (+${def.rewardCredits} CR)!`, "success");
    },
    [data.claimedBadges, data.settings.soundEnabled, pushToast, spawnFloating]
  );

  const claimAllReadyMilestones = useCallback(() => {
    const claimedSet = new Set(data.claimedBadges ?? []);
    const ready = MILESTONE_DEFINITIONS.filter(
      (m) => !!data.unlockedBadges[m.id] && !claimedSet.has(m.id)
    );
    if (ready.length === 0) return;
    const totalCr = ready.reduce((s, m) => s + m.rewardCredits, 0);
    const totalXp = ready.reduce((s, m) => s + m.rewardXp, 0);
    setData((prev) => ({
      ...prev,
      claimedBadges: [...new Set([...(prev.claimedBadges ?? []), ...ready.map((m) => m.id)])],
    }));
    playFocusCompleteChime(data.settings.soundEnabled);
    spawnFloating(`+${totalXp} XP  +${totalCr} CR`, resolvedColors.accent);
    pushToast(`Claimed ${ready.length} milestone rewards (+${totalCr} CR)!`, "success");
  }, [data.claimedBadges, data.settings.soundEnabled, data.unlockedBadges, pushToast, resolvedColors.accent, spawnFloating]);

  const equipArtifact = useCallback(
    (artifactId: string | null) => {
      playClick(data.settings.soundEnabled);
      setData((prev) => ({
        ...prev,
        equippedArtifactId: prev.equippedArtifactId === artifactId ? null : artifactId,
      }));
    },
    [data.settings.soundEnabled]
  );

  const addCustomMilestone = useCallback(
    (milestone: Omit<CustomMilestone, "id">) => {
      const next: CustomMilestone = { ...milestone, id: uid("cm") };
      setData((prev) => ({
        ...prev,
        customMilestones: [next, ...(prev.customMilestones ?? [])],
      }));
      playClick(data.settings.soundEnabled);
      pushToast(`Added custom milestone: ${next.title}`, "accent");
    },
    [data.settings.soundEnabled, pushToast]
  );

  const toggleCustomMilestoneComplete = useCallback(
    (id: string, event?: React.MouseEvent) => {
      const item = (data.customMilestones ?? []).find((m) => m.id === id);
      if (!item) return;
      const completing = !item.completedAt;
      setData((prev) => ({
        ...prev,
        customMilestones: (prev.customMilestones ?? []).map((m) =>
          m.id === id
            ? { ...m, completedAt: completing ? new Date().toISOString() : undefined }
            : m
        ),
      }));
      if (completing) {
        playFocusCompleteChime(data.settings.soundEnabled);
        spawnFloating(
          `+${item.rewardXp} XP  +${item.rewardCredits} CR · ${item.artifactName}`,
          item.color,
          event?.clientX,
          event?.clientY
        );
        pushToast(`Completed ${item.title}! Unlocked ${item.artifactName}.`, "success");
      } else {
        playClick(data.settings.soundEnabled);
      }
    },
    [data.customMilestones, data.settings.soundEnabled, pushToast, spawnFloating]
  );

  const deleteCustomMilestone = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      customMilestones: (prev.customMilestones ?? []).filter((m) => m.id !== id),
      equippedArtifactId: prev.equippedArtifactId === id ? null : prev.equippedArtifactId,
    }));
  }, []);

  // Persistence helpers
  const replaceAllData = useCallback(
    (nextData: AppData, toastText = "Data loaded successfully.") => {
      const normalized = normalizeImportedData(nextData);
      setData(normalized);
      setSelectedDateKey(getTodayKey(normalized.settings.rolloverHour, new Date()));
      pushToast(toastText, "success");
    },
    [pushToast]
  );

  const resetToBlankCanvas = useCallback(() => {
    const blank = createBlankCanvasData();
    setData(blank);
    setSelectedDateKey(getTodayKey(blank.settings.rolloverHour, new Date()));
    pushToast("Blank Canvas ready — build your own LifeOS from scratch.", "info");
  }, [pushToast]);

  const resetToStarterPreset = useCallback(() => {
    const starter = createStarterData();
    setData(starter);
    setSelectedDateKey(getTodayKey(starter.settings.rolloverHour, new Date()));
    pushToast("Starter preset restored.", "accent");
  }, [pushToast]);

  const value: AppContextValue = {
    data,
    hydrated,
    saveState,
    now,
    todayKey,
    selectedDateKey,
    setSelectedDateKey,
    stepSelectedDate,
    goToToday,
    activeView,
    setActiveView,
    resolvedColors,
    isLightMode,
    commandPaletteOpen,
    setCommandPaletteOpen,
    nightWrapUpOpen,
    setNightWrapUpOpen,
    urgeShieldOpen,
    setUrgeShieldOpen,
    pullBacklogOpen,
    setPullBacklogOpen,
    categoryModalOpen,
    setCategoryModalOpen,
    taskEditor,
    openTaskEditor,
    closeTaskEditor,
    inspectorDateKey,
    setInspectorDateKey,
    colorStudioOpen,
    setColorStudioOpen,
    floatingRewards,
    spawnFloating,
    toasts,
    pushToast,
    updateSettings,
    setSkin,
    toggleLightDark,
    overrideThemeColor,
    applyThemeColorsBatch,
    resetCustomThemeColors,
    saveNewSkin,
    updateSkin,
    deleteSkin,
    applyCoverImage,
    clearCoverImage,
    matchThemeToCover,
    addCategory,
    updateCategory,
    deleteCategory,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    addTracker,
    updateTracker,
    deleteTracker,
    adjustTrackerValue,
    setTrackerValue,
    setColdTurkeyStatus,
    setSleepHours,
    setEnergy,
    addBrainDump,
    deleteBrainDump,
    setDayReflection,
    markDayWrappedUp,
    activeFocus,
    isFloatingWidget,
    enterFloatingWidget,
    exitFloatingWidget,
    startPresetFocus,
    startOpenFlow,
    toggleFocusRunning,
    setFocusInSanctuary,
    cancelFocus,
    completeFocusNow,
    addFocusPreset,
    updateFocusPreset,
    deleteFocusPreset,
    deleteFocusSession,
    logManualFocusSession,
    setAmbientSoundMode,
    setAmbientSoundVolume,
    addProject,
    updateProject,
    deleteProject,
    addProjectStep,
    updateProjectStep,
    deleteProjectStep,
    adjustStepUnits,
    claimProjectReward,
    pullStepToToday,
    addReward,
    updateReward,
    deleteReward,
    redeemReward,
    deleteRedemption,
    claimMilestoneReward,
    claimAllReadyMilestones,
    equipArtifact,
    addCustomMilestone,
    toggleCustomMilestoneComplete,
    deleteCustomMilestone,
    replaceAllData,
    resetToBlankCanvas,
    resetToStarterPreset,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
