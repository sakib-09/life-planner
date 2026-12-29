"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isUnreachable } from "@/lib/db-errors";
import { UNAVAILABLE_MESSAGE, type FormState } from "@/lib/forms";

const loginSchema = z.object({
  email: z.email("Enter your email address"),
  password: z.string().min(1, "Enter your password"),
});

export async function signInAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { message: parsed.error.issues[0]?.message ?? "Check your details" };

  const db = await createClient();
  const { error } = await db.auth.signInWithPassword(parsed.data);
  if (error) {
    if (isUnreachable(error, error.status)) return { message: UNAVAILABLE_MESSAGE };
    // Same message for wrong email and wrong password, so it doesn't reveal which accounts exist.
    return { message: "That email and password don't match." };
  }
  redirect("/");
}

export async function signOutAction(): Promise<void> {
  const db = await createClient();
  await db.auth.signOut();
  redirect("/login");
}
