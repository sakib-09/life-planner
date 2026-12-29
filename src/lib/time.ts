// Time zone helpers.
//
// Rule: the database stores moments in UTC. The user's time zone (a setting)
// is only used to turn "9:00 on Tuesday" into a UTC moment, and back again for display.
// Calendar days ("2027-01-05") are plain strings, so they never shift by a time zone.

import { TZDate } from "@date-fns/tz";

/** A calendar day, "YYYY-MM-DD". */
export type DayString = string;

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isDayString(value: string): value is DayString {
  if (!DAY_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export function isTimeString(value: string): boolean {
  return TIME_RE.test(value);
}

/** True if the runtime knows this IANA time zone, e.g. "America/New_York". */
export function isValidTimeZone(tz: string): boolean {
  if (!tz || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** The calendar day of a moment, as seen in a time zone. */
export function dayInZone(moment: Date | string, tz: string): DayString {
  const date = typeof moment === "string" ? new Date(moment) : moment;
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Today's calendar day in a time zone. */
export function todayInZone(tz: string, now: Date = new Date()): DayString {
  return dayInZone(now, tz);
}

/** "HH:MM" (24h) of a moment in a time zone, for filling form inputs. */
export function timeInZone(moment: Date | string, tz: string): string {
  const date = typeof moment === "string" ? new Date(moment) : moment;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  return `${hour}:${minute}`;
}

/**
 * Turns a wall-clock day and time in a time zone into a UTC ISO string.
 * Example: ("2027-01-05", "09:00", "America/Toronto") -> "2027-01-05T14:00:00.000Z"
 */
export function zonedToUtc(day: DayString, time: string, tz: string): string {
  if (!isDayString(day)) throw new Error(`Invalid day: ${day}`);
  if (!isTimeString(time)) throw new Error(`Invalid time: ${time}`);
  const [y, m, d] = day.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const zoned = new TZDate(y, m - 1, d, hh, mm, tz);
  return new Date(zoned.getTime()).toISOString();
}

/** Adds (or subtracts) whole days to a calendar day. */
export function addDays(day: DayString, amount: number): DayString {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + amount));
  return date.toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (positive if `to` is later). */
export function daysBetween(from: DayString, to: DayString): number {
  const [y1, m1, d1] = from.split("-").map(Number);
  const [y2, m2, d2] = to.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

/** "9:00 AM" style time of a moment in a time zone. */
export function formatTime(moment: Date | string, tz: string, locale?: string): string {
  const date = typeof moment === "string" ? new Date(moment) : moment;
  return new Intl.DateTimeFormat(locale, { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(date);
}

/** "Tuesday, January 5" style label for a calendar day. */
export function formatDay(day: DayString, locale?: string, opts?: Intl.DateTimeFormatOptions): string {
  const [y, m, d] = day.split("-").map(Number);
  // Noon UTC, formatted in UTC, so the label never slips to a neighbouring day.
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
    ...opts,
  }).format(new Date(Date.UTC(y, m - 1, d, 12)));
}

/** "Today", "Tomorrow", "Yesterday", or a short weekday + date. */
export function relativeDayLabel(day: DayString, today: DayString, locale?: string): string {
  const diff = daysBetween(today, day);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return formatDay(day, locale, { weekday: "short", month: "short", day: "numeric" });
}

/** "1h 30m" style duration. */
export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}
