// Per-user settings. Name and time zone live in the database, never in code.
import type { Db } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/database.types";
import { unwrap } from "@/lib/db-errors";
import type { SettingsInput } from "./schema";

export type Settings = Tables<"settings">;

export async function getSettings(db: Db): Promise<Settings | null> {
  const result = await db.from("settings").select("*").maybeSingle();
  return unwrap(result);
}

export async function saveSettings(db: Db, userId: string, input: SettingsInput): Promise<Settings> {
  const result = await db
    .from("settings")
    .upsert({ user_id: userId, display_name: input.displayName ?? null, time_zone: input.timeZone })
    .select("*")
    .single();
  return unwrap(result);
}
