"use client";

import { useOptimistic, useState, useTransition } from "react";
import { CheckIcon } from "@/components/icons";
import { toggleItemDoneAction } from "../actions";

/**
 * Ticks instantly ("optimistic UI"), then saves in the background.
 * If saving fails, the tick is undone and the error is shown.
 */
export function TaskCheckbox({ id, title, done }: { id: string; title: string; done: boolean }) {
  const [optimisticDone, setOptimisticDone] = useOptimistic(done);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle() {
    const next = !optimisticDone;
    setError(null);
    startTransition(async () => {
      setOptimisticDone(next);
      const message = await toggleItemDoneAction(id, next);
      if (message) setError(message);
    });
  }

  return (
    <>
      <button
        type="button"
        role="checkbox"
        aria-checked={optimisticDone}
        aria-label={`${optimisticDone ? "Mark not done" : "Mark done"}: ${title}`}
        onClick={toggle}
        className="flex size-12 shrink-0 items-center justify-center"
      >
        <span
          className={`flex size-6 items-center justify-center rounded-full border-2 transition-colors ${
            optimisticDone
              ? "border-emerald-500 bg-emerald-500 text-white"
              : "border-zinc-400 text-transparent dark:border-zinc-500"
          }`}
        >
          <CheckIcon width={16} height={16} strokeWidth={3} />
        </span>
      </button>
      {error ? (
        <span role="alert" className="sr-only">
          {error}
        </span>
      ) : null}
    </>
  );
}
