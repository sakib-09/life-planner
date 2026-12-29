"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { requireUser } from "@/lib/auth";
import { DatabaseUnavailableError } from "@/lib/db-errors";
import { formValues, safeReturnPath, UNAVAILABLE_MESSAGE, type FormState } from "@/lib/forms";
import { fieldErrors } from "@/modules/planner/schema";
import { saveSettings } from "./data";
import { settingsInputSchema } from "./schema";

export async function saveSettingsAction(_prev: FormState, form: FormData): Promise<FormState> {
  const { db, userId } = await requireUser();
  const parsed = settingsInputSchema.safeParse({
    displayName: form.get("displayName"),
    timeZone: form.get("timeZone"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: formValues(form) };
  try {
    await saveSettings(db, userId, parsed.data);
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) return { message: UNAVAILABLE_MESSAGE, values: formValues(form) };
    console.error(error);
    return { message: "Couldn't save your settings. Please try again.", values: formValues(form) };
  }
  const returnTo = form.get("returnTo");
  if (returnTo) redirect(safeReturnPath(returnTo));
  refresh();
  return { message: "Saved." };
}
