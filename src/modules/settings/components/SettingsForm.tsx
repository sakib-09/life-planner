"use client";

import { useActionState, useEffect, useRef } from "react";
import { FieldError, Notice, buttonClass, inputClass } from "@/components/ui";
import type { FormState } from "@/lib/forms";
import { saveSettingsAction } from "../actions";

type Props = {
  displayName: string;
  timeZone: string;
  timeZones: string[];
  submitLabel: string;
  /** Where to go after saving. Without it, the form stays and says "Saved". */
  returnTo?: string;
  /** Pre-select this device's time zone (first-time setup). */
  detectTimeZone?: boolean;
};

const labelClass = "mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300";

export function SettingsForm({ displayName, timeZone, timeZones, submitLabel, returnTo, detectTimeZone }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveSettingsAction, {});
  const zoneRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    if (!detectTimeZone || !zoneRef.current) return;
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timeZones.includes(detected)) zoneRef.current.value = detected;
  }, [detectTimeZone, timeZones]);

  const errors = state.errors ?? {};
  const options = timeZones.includes(timeZone) ? timeZones : [timeZone, ...timeZones];

  return (
    <form action={formAction} className="space-y-5">
      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      {state.message ? <Notice tone={state.message === "Saved." ? "info" : "error"}>{state.message}</Notice> : null}

      <div>
        <label htmlFor="displayName" className={labelClass}>
          Your name (optional)
        </label>
        <input
          id="displayName"
          name="displayName"
          defaultValue={state.values?.displayName ?? displayName}
          maxLength={80}
          autoComplete="given-name"
          className={inputClass}
        />
        <FieldError message={errors.displayName} />
      </div>

      <div>
        <label htmlFor="timeZone" className={labelClass}>
          Time zone
        </label>
        <select id="timeZone" name="timeZone" ref={zoneRef} defaultValue={state.values?.timeZone ?? timeZone} className={inputClass}>
          {options.map((z) => (
            <option key={z} value={z}>
              {z.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <p className="mt-1 text-sm text-zinc-500">Times are shown in this zone and &quot;today&quot; starts at its midnight.</p>
        <FieldError message={errors.timeZone} />
      </div>

      <button type="submit" disabled={pending} className={`${buttonClass} w-full`}>
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
