// Validation and conversion for planner items.
//
// The app's forms and (later) Claude's tools both send an ItemInput: plain
// values like a day "2027-01-05" and times "09:00" in the user's time zone.
// toItemFields() checks it and converts it to what the database stores
// (UTC timestamps plus the local planned_date).

import { z } from "zod";
import { addDays, isDayString, isTimeString, zonedToUtc } from "@/lib/time";

export const ITEM_TYPES = ["task", "shift", "class", "deadline", "event"] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export const ITEM_TYPE_LABELS: Record<ItemType, string> = {
  task: "Task",
  shift: "Shift",
  class: "Class",
  deadline: "Deadline",
  event: "Event",
};

export const ITEM_STATUSES = ["planned", "done", "dropped"] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

/** Types that happen at a set time of day and show on the timeline. */
export const TIMED_TYPES: readonly ItemType[] = ["shift", "class", "event"];

const emptyToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

const day = z.string().refine(isDayString, "Pick a valid date");
const time = z.preprocess(emptyToUndefined, z.string().refine(isTimeString, "Use a time like 09:30").optional());

export const itemInputSchema = z
  .object({
    type: z.enum(ITEM_TYPES),
    title: z.string().trim().min(1, "Give it a title").max(200, "Keep the title under 200 characters"),
    notes: z.preprocess(emptyToUndefined, z.string().trim().max(5000, "Notes are too long").optional()),
    day,
    startTime: time,
    endTime: time,
    dueTime: time,
    estimatedMinutes: z.preprocess(
      emptyToUndefined,
      z.coerce.number().int("Whole minutes only").min(1, "At least 1 minute").max(1440, "At most 24 hours").optional(),
    ),
  })
  .superRefine((v, ctx) => {
    if (v.type === "shift" || v.type === "class") {
      if (!v.startTime) ctx.addIssue({ code: "custom", path: ["startTime"], message: "Add a start time" });
      if (!v.endTime) ctx.addIssue({ code: "custom", path: ["endTime"], message: "Add an end time" });
    }
    if (v.type === "event" && Boolean(v.startTime) !== Boolean(v.endTime)) {
      ctx.addIssue({ code: "custom", path: ["endTime"], message: "Add both times, or neither for an all-day event" });
    }
    if (v.startTime && v.endTime && v.startTime === v.endTime) {
      ctx.addIssue({ code: "custom", path: ["endTime"], message: "End time must differ from start time" });
    }
  });

export type ItemInput = z.input<typeof itemInputSchema>;
export type ValidItemInput = z.output<typeof itemInputSchema>;

/** The database columns an ItemInput sets. */
export type ItemFields = {
  type: ItemType;
  title: string;
  notes: string | null;
  planned_date: string;
  start_at: string | null;
  end_at: string | null;
  due_at: string | null;
  estimated_minutes: number | null;
};

/** Converts validated input (local day and times) into database fields (UTC). */
export function toItemFields(input: ValidItemInput, timeZone: string): ItemFields {
  const base = {
    type: input.type,
    title: input.title,
    notes: input.notes ?? null,
    planned_date: input.day,
    start_at: null as string | null,
    end_at: null as string | null,
    due_at: null as string | null,
    estimated_minutes: null as number | null,
  };

  switch (input.type) {
    case "task":
      return { ...base, estimated_minutes: input.estimatedMinutes ?? null };

    case "deadline":
      // No time given means "by the end of that day".
      return { ...base, due_at: zonedToUtc(input.day, input.dueTime ?? "23:59", timeZone) };

    case "shift":
    case "class":
    case "event": {
      if (!input.startTime || !input.endTime) return base; // all-day event
      const start = zonedToUtc(input.day, input.startTime, timeZone);
      // An end time earlier than the start means it ends the next day (e.g. a 22:00-06:00 night shift).
      const endDay = input.endTime < input.startTime ? addDays(input.day, 1) : input.day;
      const end = zonedToUtc(endDay, input.endTime, timeZone);
      return { ...base, start_at: start, end_at: end };
    }
  }
}

/** Reads an ItemInput out of a submitted HTML form. */
export function itemInputFromForm(form: FormData): Record<string, unknown> {
  const get = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" ? v : undefined;
  };
  return {
    type: get("type"),
    title: get("title"),
    notes: get("notes"),
    day: get("day"),
    startTime: get("startTime"),
    endTime: get("endTime"),
    dueTime: get("dueTime"),
    estimatedMinutes: get("estimatedMinutes"),
  };
}

/** Field name -> first error message, for showing next to form fields. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
