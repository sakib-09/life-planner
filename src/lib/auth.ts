// The one place pages and actions get "who is signed in".
// Every Server Component, Server Action and Route Handler calls requireUser()
// itself. Hiding a button is not security; checking here, next to the data, is.
import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient, type Db } from "@/lib/supabase/server";
import { DatabaseUnavailableError, isUnreachable } from "@/lib/db-errors";

export type Session = { db: Db; userId: string };

/** Returns the signed-in user and a database client, or redirects to /login. */
export const requireUser = cache(async (): Promise<Session> => {
  const db = await createClient();
  const { data, error } = await db.auth.getClaims();
  if (error && isUnreachable(error)) throw new DatabaseUnavailableError(error);
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  return { db, userId };
});
