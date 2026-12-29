/** What a form's Server Action sends back when it can't finish. */
export type FormState = {
  errors?: Record<string, string>;
  message?: string;
  /**
   * What was typed, sent back on failure. React clears a form after its action
   * runs; the form uses these as default values so nothing typed is lost.
   */
  values?: Record<string, string>;
};

/** The text fields of a submitted form, for FormState.values. */
export function formValues(form: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) out[key] = value;
  }
  return out;
}

/** Only allow redirects back into this app (blocks "//evil.example" tricks). */
export function safeReturnPath(value: FormDataEntryValue | null | undefined, fallback = "/"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}

export const UNAVAILABLE_MESSAGE =
  "Can't reach the database. Check your connection. If you haven't opened the app in a week, your free Supabase project may be paused: see More → Help.";
