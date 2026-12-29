"use client";

import { useActionState, useState } from "react";
import { FieldError, Notice, buttonClass, inputClass } from "@/components/ui";
import type { FormState } from "@/lib/forms";
import { ITEM_TYPES, ITEM_TYPE_LABELS, type ItemType } from "../schema";

export type ItemFormValues = {
  id?: string;
  type: ItemType;
  title: string;
  notes: string;
  day: string;
  startTime: string;
  endTime: string;
  dueTime: string;
  estimatedMinutes: string;
};

type Props = {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  initial: ItemFormValues;
  returnTo: string;
  submitLabel: string;
};

const labelClass = "mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300";

export function ItemForm({ action, initial, returnTo, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [type, setType] = useState<ItemType>(initial.type);
  const errors = state.errors ?? {};
  // After a failed save, refill the form with what was typed.
  const v: ItemFormValues = { ...initial, ...(state.values as Partial<ItemFormValues> | undefined), type };

  const timed = type === "shift" || type === "class" || type === "event";

  return (
    <form action={formAction} className="space-y-5 px-4 pb-8" noValidate>
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <input type="hidden" name="returnTo" value={returnTo} />

      {state.message ? <Notice tone="error">{state.message}</Notice> : null}

      <fieldset>
        <legend className={labelClass}>Type</legend>
        <div className="grid grid-cols-5 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900">
          {ITEM_TYPES.map((t) => (
            <label
              key={t}
              className={`flex min-h-11 cursor-pointer items-center justify-center rounded-lg text-sm font-medium ${
                type === t ? "bg-white shadow-sm dark:bg-zinc-700" : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              <input
                type="radio"
                name="type"
                value={t}
                defaultChecked={type === t}
                onChange={() => setType(t)}
                className="sr-only"
              />
              {ITEM_TYPE_LABELS[t]}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="title" className={labelClass}>
          Title
        </label>
        <input
          id="title"
          name="title"
          defaultValue={v.title}
          required
          maxLength={200}
          autoFocus={!initial.id}
          autoComplete="off"
          enterKeyHint="done"
          placeholder={type === "shift" ? "Work shift" : type === "class" ? "Lecture" : "What needs doing?"}
          className={inputClass}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "title-error" : undefined}
        />
        <FieldError id="title-error" message={errors.title} />
      </div>

      <div>
        <label htmlFor="day" className={labelClass}>
          {type === "deadline" ? "Due date" : "Date"}
        </label>
        <input id="day" name="day" type="date" defaultValue={v.day} required className={inputClass} aria-invalid={Boolean(errors.day)} />
        <FieldError message={errors.day} />
      </div>

      {timed ? (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="startTime" className={labelClass}>
              Starts{type === "event" ? " (optional)" : ""}
            </label>
            <input id="startTime" name="startTime" type="time" defaultValue={v.startTime} className={inputClass} />
            <FieldError message={errors.startTime} />
          </div>
          <div>
            <label htmlFor="endTime" className={labelClass}>
              Ends{type === "event" ? " (optional)" : ""}
            </label>
            <input id="endTime" name="endTime" type="time" defaultValue={v.endTime} className={inputClass} />
            <FieldError message={errors.endTime} />
          </div>
          <p className="col-span-2 -mt-1 text-sm text-zinc-500">An end time before the start means it ends the next day.</p>
        </div>
      ) : null}

      {type === "deadline" ? (
        <div>
          <label htmlFor="dueTime" className={labelClass}>
            Due time (optional)
          </label>
          <input id="dueTime" name="dueTime" type="time" defaultValue={v.dueTime} className={inputClass} />
          <p className="mt-1 text-sm text-zinc-500">Leave empty for the end of the day.</p>
          <FieldError message={errors.dueTime} />
        </div>
      ) : null}

      {type === "task" ? (
        <div>
          <label htmlFor="estimatedMinutes" className={labelClass}>
            Estimated minutes (optional)
          </label>
          <input
            id="estimatedMinutes"
            name="estimatedMinutes"
            type="number"
            inputMode="numeric"
            min={1}
            max={1440}
            step={5}
            defaultValue={v.estimatedMinutes}
            className={inputClass}
          />
          <FieldError message={errors.estimatedMinutes} />
        </div>
      ) : null}

      <div>
        <label htmlFor="notes" className={labelClass}>
          Notes (optional)
        </label>
        <textarea id="notes" name="notes" rows={3} maxLength={5000} defaultValue={v.notes} className={inputClass} />
        <FieldError message={errors.notes} />
      </div>

      <button type="submit" disabled={pending} className={`${buttonClass} w-full`}>
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
