import { PageHeader } from "@/components/ui";
import { getModule } from "@/modules/registry";

/** Placeholder for a module that isn't built yet. */
export function ComingSoon({ moduleId }: { moduleId: string }) {
  const m = getModule(moduleId);
  return (
    <main>
      <PageHeader title={m.title} />
      <div className="mx-4 rounded-2xl bg-zinc-100 px-5 py-8 text-center dark:bg-zinc-900">
        <p className="font-semibold">Coming in a later update</p>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">{m.summary}</p>
      </div>
    </main>
  );
}
