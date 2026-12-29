import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { requireUser, type Session } from "@/lib/auth";
import { getSettings, type Settings } from "./data";

export type SetupSession = Session & { settings: Settings };

/** The signed-in user plus their settings. First-time users are sent to /welcome. */
export const requireSetup = cache(async (): Promise<SetupSession> => {
  const session = await requireUser();
  const settings = await getSettings(session.db);
  if (!settings) redirect("/welcome");
  return { ...session, settings };
});
