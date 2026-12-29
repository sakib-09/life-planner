// Small shared building blocks so every screen looks the same.
import type { ReactNode } from "react";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <header className="pt-safe flex items-end justify-between gap-3 px-4 pb-3">
      <div className="min-w-0">
        {subtitle ? <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{subtitle}</p> : null}
        <h1 className="truncate text-3xl font-bold tracking-tight">{title}</h1>
      </div>
      {action}
    </header>
  );
}

export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="px-4 py-3">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{title}</h2>
        {aside ? <span className="text-sm text-zinc-500 dark:text-zinc-400">{aside}</span> : null}
      </div>
      {children}
    </section>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-900 ${className}`}>{children}</div>
  );
}

export function EmptyLine({ children }: { children: ReactNode }) {
  return <p className="px-4 py-3 text-zinc-500 dark:text-zinc-400">{children}</p>;
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-3 px-4 py-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="h-14 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
      ))}
    </div>
  );
}

export const inputClass =
  "block w-full min-h-12 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

export const buttonClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 font-semibold text-white active:bg-indigo-700 disabled:opacity-60";

export const secondaryButtonClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-zinc-200 px-5 font-semibold text-zinc-900 active:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:active:bg-zinc-700";

export function FieldError({ message, id }: { message?: string; id?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm text-red-600 dark:text-red-400">
      {message}
    </p>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error"; children: ReactNode }) {
  const styles =
    tone === "error"
      ? "bg-red-50 text-red-800 dark:bg-red-950/60 dark:text-red-200"
      : "bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}
