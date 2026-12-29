// Supabase client for Server Components, Server Actions and Route Handlers.
// It reads the login session from cookies, so every query runs as the
// signed-in user and row-level security applies.
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { io } from "next/cache";
import type { Database } from "./database.types";
import { supabaseEnv } from "./env";

export async function createClient() {
  const { url, key } = supabaseEnv();
  const cookieStore = await cookies();
  // Supabase checks the clock (is the session expired?). io() tells Next.js
  // this happens at request time, so it is never baked into the static page shell.
  await io();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components can't set cookies. That's fine: the proxy
          // (src/proxy.ts) refreshes the session on every request.
        }
      },
    },
  });
}

export type Db = Awaited<ReturnType<typeof createClient>>;
