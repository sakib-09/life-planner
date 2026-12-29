// Gathers everything the Today screen shows, using the planner's data functions.
import type { Db } from "@/lib/supabase/server";
import { addDays, todayInZone, zonedToUtc, type DayString } from "@/lib/time";
import { listDeadlines, listItemsForDay, listUnfinishedBefore, plannedMinutes, type Item } from "@/modules/planner/data";
import { TIMED_TYPES } from "@/modules/planner/schema";

export type TodayData = {
  today: DayString;
  schedule: Item[];
  tasks: Item[];
  earlier: Item[];
  deadlines: Item[];
  minutesLeft: number;
};

export async function loadToday(db: Db, timeZone: string, now: Date = new Date()): Promise<TodayData> {
  const today = todayInZone(timeZone, now);
  const startOfToday = zonedToUtc(today, "00:00", timeZone);
  const endOfWeek = zonedToUtc(addDays(today, 7), "23:59", timeZone);

  const [dayItems, earlier, deadlines] = await Promise.all([
    listItemsForDay(db, today),
    listUnfinishedBefore(db, today),
    listDeadlines(db, startOfToday, endOfWeek),
  ]);

  return splitToday(today, dayItems, earlier, deadlines);
}

/** Pure part of loadToday, kept separate so it can be unit tested. */
export function splitToday(today: DayString, dayItems: Item[], earlier: Item[], deadlines: Item[]): TodayData {
  const schedule = dayItems
    .filter((i) => TIMED_TYPES.includes(i.type))
    // All-day events first, then by start time.
    .sort((a, b) => (a.start_at ?? "").localeCompare(b.start_at ?? ""));

  const tasks = dayItems
    .filter((i) => i.type === "task")
    // Unfinished first; keep the original order within each group.
    .sort((a, b) => Number(a.status === "done") - Number(b.status === "done"));

  return { today, schedule, tasks, earlier, deadlines, minutesLeft: plannedMinutes(tasks) };
}

export function greeting(timeZone: string, now: Date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }).format(now),
  );
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
