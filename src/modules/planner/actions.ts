"use server";
// Server Actions: what the planner's forms and checkboxes call.
// Each one checks who is signed in itself, validates input, then calls the
// shared data functions in ./data.ts.

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { requireSetup } from "@/modules/settings/session";
import { DatabaseUnavailableError } from "@/lib/db-errors";
import { formValues, safeReturnPath, UNAVAILABLE_MESSAGE, type FormState } from "@/lib/forms";
import { fieldErrors, itemInputFromForm, itemInputSchema, toItemFields } from "./schema";
import { createItem, deleteItem, setItemDone, updateItem } from "./data";

const idSchema = z.uuid();

function failure(error: unknown, form?: FormData): FormState {
  const values = form ? formValues(form) : undefined;
  if (error instanceof DatabaseUnavailableError) return { message: UNAVAILABLE_MESSAGE, values };
  console.error(error);
  return { message: "Something went wrong saving that. Please try again.", values };
}

export async function createItemAction(_prev: FormState, form: FormData): Promise<FormState> {
  const { db, settings } = await requireSetup();
  const parsed = itemInputSchema.safeParse(itemInputFromForm(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: formValues(form) };
  try {
    await createItem(db, toItemFields(parsed.data, settings.time_zone));
  } catch (error) {
    return failure(error, form);
  }
  redirect(safeReturnPath(form.get("returnTo")));
}

export async function updateItemAction(_prev: FormState, form: FormData): Promise<FormState> {
  const { db, settings } = await requireSetup();
  const id = idSchema.safeParse(form.get("id"));
  if (!id.success) return { message: "That item no longer exists." };
  const parsed = itemInputSchema.safeParse(itemInputFromForm(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: formValues(form) };
  try {
    await updateItem(db, id.data, toItemFields(parsed.data, settings.time_zone));
  } catch (error) {
    return failure(error, form);
  }
  redirect(safeReturnPath(form.get("returnTo")));
}

export async function deleteItemAction(form: FormData): Promise<void> {
  const { db } = await requireSetup();
  const id = idSchema.parse(form.get("id"));
  await deleteItem(db, id);
  redirect(safeReturnPath(form.get("returnTo")));
}

/** Checkbox on a task. Returns an error message, or null on success. */
export async function toggleItemDoneAction(id: string, done: boolean): Promise<string | null> {
  const { db } = await requireSetup();
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return "That item no longer exists.";
  try {
    await setItemDone(db, parsedId.data, done);
  } catch (error) {
    return failure(error).message ?? null;
  }
  refresh();
  return null;
}
