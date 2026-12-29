// Planner data functions. The app's pages and actions use these, and so will
// the Claude connector (Milestone 4), so each rule exists in one place.
//
// Each function takes a database client that is already signed in as the user.
// Row-level security makes sure it can only ever touch that user's rows.

import type { Db } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/database.types";
import { unwrap } from "@/lib/db-errors";
import type { DayString } from "@/lib/time";
import type { ItemFields, ItemStatus, ItemType } from "./schema";

export type Item = Omit<Tables<"items">, "type" | "status"> & { type: ItemType; status: ItemStatus };

const COLUMNS =
  "id, user_id, type, title, notes, start_at, end_at, due_at, planned_date, estimated_minutes, status, completed_at, parent_id, source, external_id, created_at, updated_at";

/** Everything planned for one calendar day: timed items first by start time, then the rest. */
export async function listItemsForDay(db: Db, day: DayString): Promise<Item[]> {
  return listItemsInRange(db, day, day);
}

/** Items whose planned day is between two days (inclusive). */
export async function listItemsInRange(db: Db, from: DayString, to: DayString): Promise<Item[]> {
  const result = await db
    .from("items")
    .select(COLUMNS)
    .gte("planned_date", from)
    .lte("planned_date", to)
    .neq("status", "dropped")
    .order("planned_date", { ascending: true })
    .order("start_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true });
  return unwrap(result) as Item[];
}

/** Tasks from earlier days that are still not done. The app never moves them by itself. */
export async function listUnfinishedBefore(db: Db, day: DayString): Promise<Item[]> {
  const result = await db
    .from("items")
    .select(COLUMNS)
    .eq("type", "task")
    .eq("status", "planned")
    .lt("planned_date", day)
    .order("planned_date", { ascending: true })
    .limit(50);
  return unwrap(result) as Item[];
}

/** Open deadlines due between two moments (UTC ISO strings). */
export async function listDeadlines(db: Db, fromIso: string, toIso: string): Promise<Item[]> {
  const result = await db
    .from("items")
    .select(COLUMNS)
    .eq("status", "planned")
    .gte("due_at", fromIso)
    .lte("due_at", toIso)
    .order("due_at", { ascending: true });
  return unwrap(result) as Item[];
}

export async function getItem(db: Db, id: string): Promise<Item | null> {
  const result = await db.from("items").select(COLUMNS).eq("id", id).maybeSingle();
  return unwrap(result) as Item | null;
}

export async function createItem(db: Db, fields: ItemFields, source = "manual"): Promise<Item> {
  const result = await db.from("items").insert({ ...fields, source }).select(COLUMNS).single();
  return unwrap(result) as Item;
}

export async function updateItem(db: Db, id: string, fields: ItemFields): Promise<Item> {
  const result = await db.from("items").update(fields).eq("id", id).select(COLUMNS).single();
  return unwrap(result) as Item;
}

/** Marks an item done or not done. */
export async function setItemDone(db: Db, id: string, done: boolean): Promise<Item> {
  const result = await db
    .from("items")
    .update({ status: done ? "done" : "planned", completed_at: done ? new Date().toISOString() : null })
    .eq("id", id)
    .select(COLUMNS)
    .single();
  return unwrap(result) as Item;
}

export async function deleteItem(db: Db, id: string): Promise<void> {
  unwrap(await db.from("items").delete().eq("id", id));
}

/** Sum of estimated minutes of unfinished tasks, for showing a day's load. */
export function plannedMinutes(items: Item[]): number {
  return items
    .filter((i) => i.type === "task" && i.status === "planned")
    .reduce((sum, i) => sum + (i.estimated_minutes ?? 0), 0);
}

/** Minutes of shifts and classes, which also fill a day. */
export function busyMinutes(items: Item[]): number {
  return items
    .filter((i) => (i.type === "shift" || i.type === "class") && i.start_at && i.end_at)
    .reduce((sum, i) => sum + Math.round((Date.parse(i.end_at!) - Date.parse(i.start_at!)) / 60_000), 0);
}
