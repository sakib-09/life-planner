"use client";

import { buttonClass } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="pt-safe mx-auto max-w-md px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Try again. If it keeps happening, check your connection, or whether your Supabase project is paused.
      </p>
      <button type="button" onClick={reset} className={`${buttonClass} mt-6`}>
        Try again
      </button>
    </main>
  );
}
