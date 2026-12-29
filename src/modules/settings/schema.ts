import { z } from "zod";
import { isValidTimeZone } from "@/lib/time";

export const settingsInputSchema = z.object({
  displayName: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(80, "Keep it under 80 characters").optional(),
  ),
  timeZone: z.string().refine(isValidTimeZone, "Pick a time zone from the list"),
});

export type SettingsInput = z.output<typeof settingsInputSchema>;
