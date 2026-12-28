/**
 * Returns the logical LifeOS date key (YYYY-MM-DD) taking into account the user's
 * configurable day rollover hour (e.g., 4 means 3:30 AM still belongs to yesterday).
 */
export function getLogicalDate(now: Date, rolloverHour: number): Date {
  const d = new Date(now.getTime());
  if (rolloverHour > 0 && d.getHours() < rolloverHour) {
    d.setDate(d.getDate() - 1);
  }
  return d;
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(dateKey: string, delta: number): string {
  const d = fromDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}

export function getTodayKey(rolloverHour: number, now = new Date()): string {
  return toDateKey(getLogicalDate(now, rolloverHour));
}

/**
 * Returns 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun
 */
export function getDayOfWeekMonFirst(dateKey: string): number {
  const jsDay = fromDateKey(dateKey).getDay(); // 0=Sun..6=Sat
  return (jsDay + 6) % 7;
}

export const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"] as const;
export const DAY_SHORT_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function formatReadableDate(dateKey: string, todayKey: string): string {
  if (dateKey === todayKey) return "Today";
  if (dateKey === addDays(todayKey, -1)) return "Yesterday";
  if (dateKey === addDays(todayKey, 1)) return "Tomorrow";
  const d = fromDateKey(dateKey);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatFullDate(dateKey: string): string {
  const d = fromDateKey(dateKey);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatClockTime(date: Date): string {
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export function formatClockDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatMinutesCompact(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)}m`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/**
 * Generates an array of 52*7 = 364 date keys arranged in columns (weeks), ending on the current week's Sunday (or todayKey's week).
 */
export function buildHeatmapWeeks(endDateKey: string, numWeeks = 52): string[][] {
  const endDow = getDayOfWeekMonFirst(endDateKey);
  // Move to Sunday of the end week so grid columns align Mon..Sun
  const endSunday = addDays(endDateKey, 6 - endDow);
  const startMonday = addDays(endSunday, -(numWeeks * 7 - 1));
  const weeks: string[][] = [];
  for (let w = 0; w < numWeeks; w++) {
    const col: string[] = [];
    for (let d = 0; d < 7; d++) {
      col.push(addDays(startMonday, w * 7 + d));
    }
    weeks.push(col);
  }
  return weeks;
}

export function buildLastNDays(endDateKey: string, count: number): string[] {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    days.push(addDays(endDateKey, -i));
  }
  return days;
}

export function buildMonthGrid(year: number, monthIndex: number): {
  label: string;
  cells: Array<{ dateKey: string | null; dayNum: number | null }>;
} {
  const firstDay = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const label = firstDay.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingBlanks = (firstDay.getDay() + 6) % 7; // Mon-first

  const cells: Array<{ dateKey: string | null; dayNum: number | null }> = [];
  for (let i = 0; i < leadingBlanks; i++) {
    cells.push({ dateKey: null, dayNum: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      dateKey: toDateKey(new Date(year, monthIndex, d, 12, 0, 0, 0)),
      dayNum: d,
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ dateKey: null, dayNum: null });
  }
  return { label, cells };
}
