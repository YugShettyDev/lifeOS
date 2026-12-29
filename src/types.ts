export type ViewId = "today" | "analytics" | "backlog" | "shop" | "settings";

export interface ThemeColors {
  canvas: string;
  card: string;
  elevated: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  secondary: string;
  clay: string;
  success: string;
  danger: string;
}

export interface ThemeSkin {
  id: string;
  name: string;
  mode: "dark" | "light";
  colors: ThemeColors;
  isCustom?: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export type TrackerMode = "target" | "limit";
export type TrackerVisualStyle = "bar" | "matrix" | "counter" | "lattice";

export interface Tracker {
  id: string;
  name: string;
  mode: TrackerMode;
  visualStyle: TrackerVisualStyle;
  goal: number;
  unit: string;
  step: number;
  color: string;
  overLimitColor: string;
  lostColor?: string;
  countsForConsistency: boolean;
  pinned: boolean;
  categoryId?: string;
  xpPerGoal: number;
  creditsPerGoal: number;
  isColdTurkey?: boolean;
  description?: string;
}

export interface FocusPreset {
  id: string;
  name: string;
  durationMinutes: number;
  color: string;
  linkedTrackerId?: string;
  xp: number;
  credits: number;
}

export interface FocusSession {
  id: string;
  dateKey: string;
  presetId?: string;
  label: string;
  durationMinutes: number;
  mode: "countdown" | "open-flow";
  linkedTrackerId?: string;
  completedAt: string;
  xpEarned: number;
  creditsEarned: number;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  categoryId: string;
  scheduleType: "one-off" | "recurring";
  recurrenceDays: number[]; // 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun
  scheduledDate?: string; // YYYY-MM-DD for one-off
  xp: number;
  credits: number;
  sourceProjectId?: string;
  sourceStepId?: string;
  linkedTrackerId?: string;
  notes?: string;
  createdAt: string;
}

export interface BrainDumpNote {
  id: string;
  dateKey: string;
  text: string;
  createdAt: string;
}

export type ColdTurkeyEntry = "survived" | "lost" | null;

export interface DayRecord {
  dateKey: string;
  completedTaskIds: string[];
  trackerValues: Record<string, number>;
  coldTurkey: ColdTurkeyEntry;
  sleepHours: number | null;
  energy: number | null;
  brainDump: BrainDumpNote[];
  focusSessions: FocusSession[];
  wrappedUp?: boolean;
  reflection?: string;
}

export interface ProjectStep {
  id: string;
  title: string;
  unitsTotal: number;
  unitsDone: number;
  unitLabel: string;
  notes?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  color: string;
  rewardXp: number;
  rewardCredits: number;
  rewardClaimed: boolean;
  steps: ProjectStep[];
  createdAt: string;
  completedAt?: string;
}

export interface RewardItem {
  id: string;
  title: string;
  cost: number;
  icon: string;
  description?: string;
}

export interface RedemptionEntry {
  id: string;
  rewardId: string;
  rewardTitle: string;
  cost: number;
  redeemedAt: string;
  dateKey: string;
}

export interface RankThreshold {
  rank: string;
  label: string;
  minXp: number;
  color: string;
}

export type SanctuaryStyle = "aurora" | "starfield" | "breathing" | "cover";
export type AmbientSound = "none" | "brown" | "rain";
export type SurfaceStyle = "solid" | "frosted";
export type FontMood = "sans" | "serif" | "mono";

export interface AppSettings {
  activeSkinId: string;
  customColors: Partial<ThemeColors>;
  gameMode: boolean;
  rolloverHour: number; // 0 = midnight, 4 = 4:00 AM
  consistencyThreshold: number; // default 80
  heatmapBaseColor: string;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  sanctuaryStyle: SanctuaryStyle;
  ambientSound: AmbientSound;
  ambientVolume: number;
  urgeShieldSeconds: number;
  coldTurkeyBonusXp: number;
  coldTurkeyBonusCr: number;
  userName: string;
  rankThresholds: RankThreshold[];
  coverImage?: string | null;
  coverPositionY?: number;
  coverPalette?: string[];
  surfaceStyle?: SurfaceStyle;
  fontMood?: FontMood;
  sidebarCollapsed?: boolean;
}

export type MilestoneRarity = "common" | "rare" | "epic" | "mythic";
export type MilestoneCategory = "discipline" | "focus" | "consistency" | "execution" | "vault" | "custom";
export type ArtifactShape =
  | "seal"
  | "compass"
  | "shield"
  | "monolith"
  | "crown"
  | "sun"
  | "hourglass"
  | "prism"
  | "astrolabe"
  | "tile"
  | "ring"
  | "lattice"
  | "quill"
  | "crest"
  | "key"
  | "lantern";

export interface MilestoneDefinition {
  id: string;
  title: string;
  description: string;
  category: MilestoneCategory;
  rarity: MilestoneRarity;
  target: number;
  unit: string;
  rewardXp: number;
  rewardCredits: number;
  artifactName: string;
  artifactShape: ArtifactShape;
  color: string;
  metricKey:
    | "ct_best_streak"
    | "focus_hours"
    | "locked_days"
    | "completed_tasks"
    | "cleared_projects"
    | "redemptions"
    | "pulse_logs"
    | "wrapups";
}

export interface CustomMilestone {
  id: string;
  title: string;
  description: string;
  rarity: MilestoneRarity;
  rewardXp: number;
  rewardCredits: number;
  artifactName: string;
  artifactShape: ArtifactShape;
  color: string;
  completedAt?: string;
}

export interface AppData {
  version: number;
  settings: AppSettings;
  skins: ThemeSkin[];
  categories: Category[];
  trackers: Tracker[];
  focusPresets: FocusPreset[];
  tasks: Task[];
  projects: Project[];
  rewards: RewardItem[];
  redemptions: RedemptionEntry[];
  dayRecords: Record<string, DayRecord>;
  unlockedBadges: Record<string, string>; // badgeId -> ISO timestamp
  claimedBadges?: string[]; // badgeIds whose CR/XP reward has been claimed
  equippedArtifactId?: string | null;
  customMilestones?: CustomMilestone[];
  bonusXp: number;
  bonusCredits: number;
  spentCredits: number;
}

export interface FloatingReward {
  id: string;
  text: string;
  color: string;
  x?: number;
  y?: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone?: "info" | "success" | "danger" | "accent";
}

export interface BackupEntry {
  name: string;
  size_bytes: number;
  date_label: string;
}

export interface DataInfo {
  data_path: string;
  backup_dir: string;
  exists: boolean;
  size_bytes: number;
  backups: BackupEntry[];
}
