import { Notice } from "@/components/ui";

/** Shown instead of a page when Supabase can't be reached. */
export function DatabaseUnavailable() {
  return (
    <div className="space-y-3 px-4 py-6">
      <Notice tone="error">
        <p className="font-semibold">Can&apos;t reach the database</p>
        <p className="mt-1">
          First check your internet connection. If you haven&apos;t opened the app for about a week, your free
          Supabase project has probably been paused.
        </p>
      </Notice>
      <ol className="list-decimal space-y-1 pl-9 text-sm text-zinc-600 dark:text-zinc-300">
        <li>Open supabase.com/dashboard and sign in.</li>
        <li>Open your project and click <strong>Restore project</strong>.</li>
        <li>Wait a few minutes until it says it&apos;s healthy, then reopen this app.</li>
      </ol>
      <p className="px-4 text-sm text-zinc-500">Your data is kept while the project is paused.</p>
    </div>
  );
}
