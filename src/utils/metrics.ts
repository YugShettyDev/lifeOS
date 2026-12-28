import type {
  AppData,
  DayRecord,
  MilestoneDefinition,
  RankThreshold,
  Task,
  ThemeColors,
  ThemeSkin,
  Tracker,
} from "../types";
import { MILESTONE_DEFINITIONS } from "../defaults";
import { addDays, formatMinutesCompact, getDayOfWeekMonFirst } from "./date";

export function getEmptyDayRecord(dateKey: string): DayRecord {
  return {
    dateKey,
    completedTaskIds: [],
    trackerValues: {},
    coldTurkey: null,
    sleepHours: null,
    energy: null,
    brainDump: [],
    focusSessions: [],
    wrappedUp: false,
  };
}

export function getDayRecord(data: AppData, dateKey: string): DayRecord {
  return data.dayRecords[dateKey] ?? getEmptyDayRecord(dateKey);
}

export function getActiveSkin(data: AppData): ThemeSkin {
  return (
    data.skins.find((s) => s.id === data.settings.activeSkinId) ??
    data.skins[0] ?? {
      id: "fallback",
      name: "Warm Midnight Ocean",
      mode: "dark",
      colors: {
        canvas: "#0D131F",
        card: "#161D2B",
        elevated: "#1D2638",
        border: "#273248",
        text: "#EAE6DF",
        muted: "#95A0B3",
        accent: "#E2B05E",
        secondary: "#4A7C9B",
        clay: "#D97757",
        success: "#52A684",
        danger: "#C84B4B",
      },
    }
  );
}

export function getResolvedColors(data: AppData): ThemeColors {
  const skin = getActiveSkin(data);
  return {
    ...skin.colors,
    ...data.settings.customColors,
  };
}

export function isTaskScheduledForDate(task: Task, dateKey: string): boolean {
  if (task.scheduleType === "one-off") {
    return task.scheduledDate === dateKey;
  }
  const dow = getDayOfWeekMonFirst(dateKey);
  return task.recurrenceDays.includes(dow);
}

export function getTasksForDate(tasks: Task[], dateKey: string): Task[] {
  return tasks.filter((t) => isTaskScheduledForDate(t, dateKey));
}

export function getTrackerProgress(
  tracker: Tracker,
  record: DayRecord
): {
  value: number;
  hasExplicitValue: boolean;
  ratio: number; // 0..1 for consistency
  percent: number; // 0..100+
  isOverLimit: boolean;
  isComplete: boolean;
} {
  if (tracker.isColdTurkey) {
    const survived = record.coldTurkey === "survived";
    const lost = record.coldTurkey === "lost";
    return {
      value: survived ? 1 : 0,
      hasExplicitValue: survived || lost,
      ratio: survived ? 1 : 0,
      percent: survived ? 100 : 0,
      isOverLimit: lost,
      isComplete: survived,
    };
  }

  const hasExplicitValue = Object.prototype.hasOwnProperty.call(
    record.trackerValues,
    tracker.id
  );
  const value = record.trackerValues[tracker.id] ?? 0;
  const safeGoal = Math.max(1, tracker.goal);

  if (tracker.mode === "limit") {
    const isOverLimit = value > safeGoal;
    const isComplete = hasExplicitValue && !isOverLimit;
    return {
      value,
      hasExplicitValue,
      ratio: isComplete ? 1 : 0,
      percent: Math.round((value / safeGoal) * 100),
      isOverLimit,
      isComplete,
    };
  }

  const rawPercent = Math.round((value / safeGoal) * 100);
  const ratio = Math.max(0, Math.min(1, value / safeGoal));
  return {
    value,
    hasExplicitValue,
    ratio,
    percent: rawPercent,
    isOverLimit: false,
    isComplete: value >= safeGoal,
  };
}

export interface DayConsistencyResult {
  percent: number;
  level: 0 | 1 | 2 | 3 | 4;
  locked: boolean;
  itemsMet: number;
  itemsTotal: number;
  hasActivity: boolean;
}

export function getDayConsistency(data: AppData, dateKey: string): DayConsistencyResult {
  const record = getDayRecord(data, dateKey);
  const threshold = data.settings.consistencyThreshold ?? 80;
  const consistencyTrackers = data.trackers.filter((t) => t.countsForConsistency);
  const scheduledTasks = getTasksForDate(data.tasks, dateKey);

  let weightedSum = 0;
  let weightCount = 0;
  let itemsMet = 0;

  for (const tracker of consistencyTrackers) {
    const p = getTrackerProgress(tracker, record);
    weightedSum += p.ratio;
    weightCount += 1;
    if (p.isComplete) itemsMet += 1;
  }

  if (scheduledTasks.length > 0 && consistencyTrackers.length === 0) {
    const done = scheduledTasks.filter((t) => record.completedTaskIds.includes(t.id)).length;
    weightedSum += done / scheduledTasks.length;
    weightCount += 1;
    if (done === scheduledTasks.length) itemsMet += 1;
  } else if (scheduledTasks.length > 0) {
    // Include tasks as a gentle bonus weight so completing tasks visibly pushes consistency too
    const done = scheduledTasks.filter((t) => record.completedTaskIds.includes(t.id)).length;
    weightedSum += (done / scheduledTasks.length) * 0.5;
    weightCount += 0.5;
    if (done === scheduledTasks.length) itemsMet += 1;
  }

  const hasActivity =
    record.completedTaskIds.length > 0 ||
    record.focusSessions.length > 0 ||
    Object.values(record.trackerValues).some((v) => v > 0) ||
    record.coldTurkey !== null ||
    record.brainDump.length > 0;

  if (weightCount === 0) {
    return {
      percent: 0,
      level: 0,
      locked: false,
      itemsMet: 0,
      itemsTotal: 0,
      hasActivity,
    };
  }

  const percent = Math.round((weightedSum / weightCount) * 100);
  let level: 0 | 1 | 2 | 3 | 4 = 0;
  if (percent >= threshold) {
    level = 4;
  } else if (percent >= 51) {
    level = 3;
  } else if (percent >= 26) {
    level = 2;
  } else if (percent >= 1) {
    level = 1;
  }

  return {
    percent,
    level,
    locked: percent >= threshold,
    itemsMet,
    itemsTotal: consistencyTrackers.length + (scheduledTasks.length > 0 ? 1 : 0),
    hasActivity,
  };
}

export interface EconomyTotals {
  totalXp: number;
  totalCreditsEarned: number;
  spendableCredits: number;
  spentCredits: number;
  currentRank: RankThreshold;
  nextRank: RankThreshold | null;
  rankProgressPercent: number;
  totalFocusMinutes: number;
  totalCompletedTasks: number;
}

export function calculateTotals(data: AppData): EconomyTotals {
  let xp = data.bonusXp || 0;
  let creditsEarned = data.bonusCredits || 0;
  let totalFocusMinutes = 0;
  let totalCompletedTasks = 0;

  const taskMap = new Map(data.tasks.map((t) => [t.id, t]));

  for (const record of Object.values(data.dayRecords)) {
    // Tasks
    for (const taskId of record.completedTaskIds) {
      const task = taskMap.get(taskId);
      if (task) {
        xp += task.xp;
        creditsEarned += task.credits;
        totalCompletedTasks += 1;
      }
    }

    // Focus sessions
    for (const session of record.focusSessions) {
      xp += session.xpEarned;
      creditsEarned += session.creditsEarned;
      totalFocusMinutes += session.durationMinutes;
    }

    // Trackers (goal completion bonuses)
    for (const tracker of data.trackers) {
      if (tracker.isColdTurkey) continue;
      const p = getTrackerProgress(tracker, record);
      if (p.isComplete) {
        xp += tracker.xpPerGoal;
        creditsEarned += tracker.creditsPerGoal;
      }
    }

    // Cold Turkey survived bonus
    if (record.coldTurkey === "survived") {
      xp += data.settings.coldTurkeyBonusXp;
      creditsEarned += data.settings.coldTurkeyBonusCr;
    }
  }

  // Project rewards claimed
  for (const project of data.projects) {
    if (project.rewardClaimed) {
      xp += project.rewardXp;
      creditsEarned += project.rewardCredits;
    }
  }

  // Claimed milestone rewards
  const claimedSet = new Set(data.claimedBadges ?? []);
  for (const m of MILESTONE_DEFINITIONS) {
    if (claimedSet.has(m.id)) {
      xp += m.rewardXp;
      creditsEarned += m.rewardCredits;
    }
  }
  for (const cm of data.customMilestones ?? []) {
    if (cm.completedAt) {
      xp += cm.rewardXp;
      creditsEarned += cm.rewardCredits;
    }
  }

  const spentCredits = data.redemptions.reduce((sum, r) => sum + r.cost, 0);
  const spendableCredits = Math.max(0, creditsEarned - spentCredits);

  const sortedRanks = [...data.settings.rankThresholds].sort((a, b) => a.minXp - b.minXp);
  let currentRank = sortedRanks[0] ?? {
    rank: "E",
    label: "E-RANK",
    minXp: 0,
    color: "#95A0B3",
  };
  let nextRank: RankThreshold | null = null;

  for (let i = 0; i < sortedRanks.length; i++) {
    if (xp >= sortedRanks[i].minXp) {
      currentRank = sortedRanks[i];
      nextRank = sortedRanks[i + 1] ?? null;
    }
  }

  let rankProgressPercent = 100;
  if (nextRank) {
    const span = Math.max(1, nextRank.minXp - currentRank.minXp);
    rankProgressPercent = Math.max(
      0,
      Math.min(100, Math.round(((xp - currentRank.minXp) / span) * 100))
    );
  }

  return {
    totalXp: Math.round(xp),
    totalCreditsEarned: Math.round(creditsEarned),
    spendableCredits: Math.round(spendableCredits),
    spentCredits: Math.round(spentCredits),
    currentRank,
    nextRank,
    rankProgressPercent,
    totalFocusMinutes: Math.round(totalFocusMinutes),
    totalCompletedTasks,
  };
}

export function getDayEarnedCreditsAndXp(data: AppData, dateKey: string): {
  xp: number;
  credits: number;
} {
  const record = getDayRecord(data, dateKey);
  const taskMap = new Map(data.tasks.map((t) => [t.id, t]));
  let xp = 0;
  let credits = 0;

  for (const taskId of record.completedTaskIds) {
    const t = taskMap.get(taskId);
    if (t) {
      xp += t.xp;
      credits += t.credits;
    }
  }
  for (const s of record.focusSessions) {
    xp += s.xpEarned;
    credits += s.creditsEarned;
  }
  for (const tracker of data.trackers) {
    if (tracker.isColdTurkey) continue;
    if (getTrackerProgress(tracker, record).isComplete) {
      xp += tracker.xpPerGoal;
      credits += tracker.creditsPerGoal;
    }
  }
  if (record.coldTurkey === "survived") {
    xp += data.settings.coldTurkeyBonusXp;
    credits += data.settings.coldTurkeyBonusCr;
  }
  return { xp: Math.round(xp), credits: Math.round(credits) };
}

export function getColdTurkeyStats(data: AppData, endDateKey: string): {
  currentStreak: number;
  bestStreak: number;
  totalSurvived: number;
  totalLost: number;
  winRate: number;
} {
  // Current streak: if today is unlogged (null), measure backwards from yesterday
  let cursor = endDateKey;
  if (getDayRecord(data, cursor).coldTurkey === null) {
    cursor = addDays(cursor, -1);
  }
  let currentStreak = 0;
  for (let i = 0; i < 3650; i++) {
    const status = getDayRecord(data, cursor).coldTurkey;
    if (status === "survived") {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  const allKeys = Object.keys(data.dayRecords)
    .filter((k) => data.dayRecords[k].coldTurkey !== null)
    .sort();

  let totalSurvived = 0;
  let totalLost = 0;
  let bestStreak = 0;
  let run = 0;
  let prevKey: string | null = null;

  for (const key of allKeys) {
    const status = data.dayRecords[key].coldTurkey;
    if (status === "survived") {
      totalSurvived += 1;
      if (prevKey && addDays(prevKey, 1) === key) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > bestStreak) bestStreak = run;
    } else if (status === "lost") {
      totalLost += 1;
      run = 0;
    }
    prevKey = key;
  }

  const total = totalSurvived + totalLost;
  const winRate = total === 0 ? 0 : Math.round((totalSurvived / total) * 100);
  return { currentStreak, bestStreak, totalSurvived, totalLost, winRate };
}

export function getConsistencyStreak(data: AppData, endDateKey: string): number {
  let cursor = endDateKey;
  if (!getDayConsistency(data, cursor).locked) {
    cursor = addDays(cursor, -1);
  }
  let streak = 0;
  for (let i = 0; i < 3650; i++) {
    if (getDayConsistency(data, cursor).locked) {
      streak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function getNextMoveSummary(data: AppData, dateKey: string): {
  headline: string;
  subline: string;
  locked: boolean;
  percent: number;
} {
  const record = getDayRecord(data, dateKey);
  const consistency = getDayConsistency(data, dateKey);
  const totals = calculateTotals(data);
  const threshold = data.settings.consistencyThreshold;

  const remainingParts: string[] = [];
  for (const tracker of data.trackers.filter((t) => t.countsForConsistency)) {
    if (tracker.isColdTurkey) {
      if (record.coldTurkey === null) remainingParts.push("Cold Turkey log");
      continue;
    }
    const p = getTrackerProgress(tracker, record);
    if (tracker.mode === "target" && !p.isComplete) {
      const left = Math.max(0, tracker.goal - p.value);
      const unitFormatted = tracker.unit === "min" ? `${left}m` : `${left} ${tracker.unit}`;
      remainingParts.push(`${unitFormatted} ${tracker.name}`);
    } else if (tracker.mode === "limit" && !p.hasExplicitValue) {
      remainingParts.push(`${tracker.name} check`);
    }
  }

  const sortedRewards = [...data.rewards].sort((a, b) => a.cost - b.cost);
  const affordableReward = [...sortedRewards]
    .reverse()
    .find((r) => totals.spendableCredits >= r.cost);
  const nextReward = sortedRewards.find((r) => totals.spendableCredits < r.cost);

  let rewardPhrase = "";
  if (data.settings.gameMode) {
    if (affordableReward) {
      rewardPhrase = `Ready to afford ${affordableReward.title} (${affordableReward.cost} CR)`;
    } else if (nextReward) {
      const gap = nextReward.cost - totals.spendableCredits;
      rewardPhrase = `${gap} CR away from ${nextReward.title}`;
    }
  }

  if (consistency.locked) {
    return {
      headline: `Today's ${threshold}% tile is LOCKED (${consistency.percent}%).`,
      subline:
        remainingParts.length > 0
          ? `Optional bonus: ${remainingParts.slice(0, 2).join(" + ")}${
              rewardPhrase ? ` · ${rewardPhrase}` : ""
            }`
          : rewardPhrase || "Clean execution. Stay sharp or enjoy guilt-free rest.",
      locked: true,
      percent: consistency.percent,
    };
  }

  if (remainingParts.length > 0) {
    const shown = remainingParts.slice(0, 3).join(" + ");
    const extra = remainingParts.length > 3 ? ` + ${remainingParts.length - 3} more` : "";
    return {
      headline: `${shown}${extra} left to lock today's ${threshold}% tile`,
      subline: rewardPhrase || `Currently at ${consistency.percent}% consistency today.`,
      locked: false,
      percent: consistency.percent,
    };
  }

  const tasks = getTasksForDate(data.tasks, dateKey);
  const openTasks = tasks.filter((t) => !record.completedTaskIds.includes(t.id));
  if (openTasks.length > 0) {
    return {
      headline: `${openTasks.length} task${openTasks.length === 1 ? "" : "s"} remaining on your board`,
      subline: rewardPhrase || "Check off your next chunk to keep momentum rolling.",
      locked: false,
      percent: consistency.percent,
    };
  }

  return {
    headline: "Blank slate ready — add a task, tracker, or launch a Focus sprint.",
    subline: "Press Ctrl+K anytime for instant keyboard navigation.",
    locked: false,
    percent: consistency.percent,
  };
}

export interface WeeklyRecap {
  days: string[];
  lockedDays: number;
  totalFocusMinutes: number;
  totalSessions: number;
  ctSurvived: number;
  ctLost: number;
  ctWinRate: number;
  bestDayKey: string | null;
  bestDayPercent: number;
  bySkill: Array<{
    id: string;
    name: string;
    color: string;
    minutes: number;
  }>;
}

export function getWeeklyRecap(data: AppData, endDateKey: string): WeeklyRecap {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    days.push(addDays(endDateKey, -i));
  }

  let lockedDays = 0;
  let totalFocusMinutes = 0;
  let totalSessions = 0;
  let ctSurvived = 0;
  let ctLost = 0;
  let bestDayKey: string | null = null;
  let bestDayPercent = -1;

  const skillTotals = new Map<string, { id: string; name: string; color: string; minutes: number }>();

  for (const key of days) {
    const rec = getDayRecord(data, key);
    const con = getDayConsistency(data, key);
    if (con.locked) lockedDays += 1;
    if (con.percent > bestDayPercent && (con.hasActivity || con.percent > 0)) {
      bestDayPercent = con.percent;
      bestDayKey = key;
    }

    if (rec.coldTurkey === "survived") ctSurvived += 1;
    if (rec.coldTurkey === "lost") ctLost += 1;

    for (const s of rec.focusSessions) {
      totalFocusMinutes += s.durationMinutes;
      totalSessions += 1;
      const tracker = s.linkedTrackerId
        ? data.trackers.find((t) => t.id === s.linkedTrackerId)
        : null;
      const skillId = tracker ? tracker.id : s.label;
      const name = tracker ? tracker.name : s.label;
      const color = tracker ? tracker.color : s.color;
      const existing = skillTotals.get(skillId);
      if (existing) {
        existing.minutes += s.durationMinutes;
      } else {
        skillTotals.set(skillId, { id: skillId, name, color, minutes: s.durationMinutes });
      }
    }
  }

  // Also include minute-based trackers if no focus sessions logged for them
  for (const tracker of data.trackers) {
    if (tracker.unit !== "min" || tracker.mode !== "target") continue;
    let totalTracked = 0;
    for (const key of days) {
      totalTracked += getDayRecord(data, key).trackerValues[tracker.id] ?? 0;
    }
    const existing = skillTotals.get(tracker.id);
    if (totalTracked > 0 && (!existing || totalTracked > existing.minutes)) {
      skillTotals.set(tracker.id, {
        id: tracker.id,
        name: tracker.name,
        color: tracker.color,
        minutes: totalTracked,
      });
    }
  }

  const bySkill = [...skillTotals.values()].sort((a, b) => b.minutes - a.minutes);
  const ctTotal = ctSurvived + ctLost;

  return {
    days,
    lockedDays,
    totalFocusMinutes: Math.round(totalFocusMinutes),
    totalSessions,
    ctSurvived,
    ctLost,
    ctWinRate: ctTotal === 0 ? 0 : Math.round((ctSurvived / ctTotal) * 100),
    bestDayKey,
    bestDayPercent: Math.max(0, bestDayPercent),
    bySkill,
  };
}

export interface MilestoneProgressItem {
  def: MilestoneDefinition;
  current: number;
  target: number;
  percent: number;
  unlocked: boolean;
  unlockedAt?: string;
  claimed: boolean;
  equipped: boolean;
}

export function getMilestoneMetrics(data: AppData, todayKey: string) {
  const totals = calculateTotals(data);
  const ct = getColdTurkeyStats(data, todayKey);
  const allRecords = Object.values(data.dayRecords);

  const lockedDays = Object.keys(data.dayRecords).filter(
    (k) => getDayConsistency(data, k).locked
  ).length;
  const clearedProjects = data.projects.filter(
    (p) => p.steps.length > 0 && p.steps.every((s) => s.unitsDone >= s.unitsTotal)
  ).length;
  const pulseLogs = allRecords.filter((r) => r.sleepHours !== null || r.energy !== null).length;
  const wrapups = allRecords.filter((r) => r.wrappedUp).length;

  return {
    ct_best_streak: ct.bestStreak,
    focus_hours: Number((totals.totalFocusMinutes / 60).toFixed(1)),
    locked_days: lockedDays,
    completed_tasks: totals.totalCompletedTasks,
    cleared_projects: clearedProjects,
    redemptions: data.redemptions.length,
    pulse_logs: pulseLogs,
    wrapups,
  };
}

export function getMilestoneProgressList(
  data: AppData,
  todayKey: string
): MilestoneProgressItem[] {
  const metrics = getMilestoneMetrics(data, todayKey);
  const claimedSet = new Set(data.claimedBadges ?? []);

  return MILESTONE_DEFINITIONS.map((def) => {
    const raw = metrics[def.metricKey] ?? 0;
    const current = Math.min(raw, def.target);
    const percent = Math.min(100, Math.round((raw / Math.max(1, def.target)) * 100));
    const unlockedAt = data.unlockedBadges[def.id];
    const unlocked = !!unlockedAt || raw >= def.target;
    return {
      def,
      current,
      target: def.target,
      percent,
      unlocked,
      unlockedAt,
      claimed: claimedSet.has(def.id),
      equipped: data.equippedArtifactId === def.id,
    };
  });
}

export function findNewUnlockedBadges(data: AppData, todayKey: string): string[] {
  const unlocked = data.unlockedBadges;
  const metrics = getMilestoneMetrics(data, todayKey);
  const newlyUnlocked: string[] = [];

  for (const def of MILESTONE_DEFINITIONS) {
    if (!unlocked[def.id] && (metrics[def.metricKey] ?? 0) >= def.target) {
      newlyUnlocked.push(def.id);
    }
  }
  return newlyUnlocked;
}

export function formatMinutesLabel(minutes: number): string {
  return formatMinutesCompact(minutes);
}
