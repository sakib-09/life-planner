import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DatabaseUnavailable } from "@/components/DatabaseUnavailable";
import { Skeleton } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { DatabaseUnavailableError } from "@/lib/db-errors";
import { getSettings } from "@/modules/settings/data";
import { SettingsForm } from "@/modules/settings/components/SettingsForm";
import { allTimeZones } from "@/modules/settings/timezones";

// First-time setup: shown once, right after the first sign-in.
export default function WelcomePage() {
  return (
    <main className="pt-safe mx-auto max-w-md px-4 pb-10">
      <h1 className="pt-8 text-3xl font-bold">Welcome</h1>
      <p className="mt-2 mb-6 text-zinc-600 dark:text-zinc-400">
        One quick step: confirm your time zone so &quot;today&quot; and your shift times are right.
      </p>
      <Suspense fallback={<Skeleton lines={2} />}>
        <WelcomeForm />
      </Suspense>
    </main>
  );
}

async function WelcomeForm() {
  try {
    const { db } = await requireUser();
    if (await getSettings(db)) redirect("/");
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) return <DatabaseUnavailable />;
    throw error;
  }
  return (
    <SettingsForm displayName="" timeZone="UTC" timeZones={allTimeZones()} submitLabel="Start planning" returnTo="/" detectTimeZone />
  );
}
