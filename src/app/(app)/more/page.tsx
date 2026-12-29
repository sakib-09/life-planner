import { Suspense } from "react";
import { DatabaseUnavailable } from "@/components/DatabaseUnavailable";
import { Card, PageHeader, Section, Skeleton, secondaryButtonClass } from "@/components/ui";
import { DatabaseUnavailableError } from "@/lib/db-errors";
import { signOutAction } from "@/app/login/actions";
import { MODULES } from "@/modules/registry";
import { SettingsForm } from "@/modules/settings/components/SettingsForm";
import { requireSetup } from "@/modules/settings/session";
import { allTimeZones } from "@/modules/settings/timezones";

export default function MorePage() {
  return (
    <main>
      <PageHeader title="More" />
      <Suspense fallback={<Skeleton lines={3} />}>
        <SettingsSection />
      </Suspense>

      <Section title="Your data">
        <Card className="p-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Download everything you&apos;ve entered as a JSON file. Keep it somewhere private: it contains your schedule.
          </p>
          <a href="/api/export" download className={`${secondaryButtonClass} mt-3 w-full`}>
            Export all my data
          </a>
        </Card>
      </Section>

      <Section title="Coming later">
        <Card className="p-4">
          <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            {MODULES.filter((m) => m.status === "coming").map((m) => (
              <li key={m.id}>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{m.title}:</span> {m.summary}
              </li>
            ))}
            <li>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">Connected feeds:</span> calendar feeds that sync
              automatically.
            </li>
            <li>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">Reminders:</span> morning summary, night
              check-in and deadline alerts.
            </li>
          </ul>
        </Card>
      </Section>

      <Section title="Help">
        <Card className="space-y-2 p-4 text-sm text-zinc-600 dark:text-zinc-400">
          <p>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">App says it can&apos;t reach the database?</span>{" "}
            Free Supabase projects pause after about a week without use. Open supabase.com/dashboard, open your project
            and click <strong>Restore project</strong>. Your data is kept.
          </p>
        </Card>
      </Section>

      <div className="px-4 py-6">
        <form action={signOutAction}>
          <button type="submit" className={`${secondaryButtonClass} w-full text-red-600 dark:text-red-400`}>
            Sign out
          </button>
        </form>
      </div>
    </main>
  );
}

async function SettingsSection() {
  let displayName: string;
  let timeZone: string;
  try {
    const { settings } = await requireSetup();
    displayName = settings.display_name ?? "";
    timeZone = settings.time_zone;
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) return <DatabaseUnavailable />;
    throw error;
  }
  return (
    <Section title="Settings">
      <Card className="p-4">
        <SettingsForm displayName={displayName} timeZone={timeZone} timeZones={allTimeZones()} submitLabel="Save settings" />
      </Card>
    </Section>
  );
}
