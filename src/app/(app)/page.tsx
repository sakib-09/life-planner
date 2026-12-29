import { Suspense } from "react";
import { DatabaseUnavailable } from "@/components/DatabaseUnavailable";
import { QuickAddButton } from "@/components/QuickAddButton";
import { PageHeader, Skeleton } from "@/components/ui";
import { DatabaseUnavailableError } from "@/lib/db-errors";
import { formatDay } from "@/lib/time";
import { requireSetup } from "@/modules/settings/session";
import { TodayView } from "@/modules/today/components/TodayView";
import { greeting, loadToday, type TodayData } from "@/modules/today/data";

export default function TodayPage() {
  return (
    <main>
      <Suspense fallback={<TodayFallback />}>
        <Today />
      </Suspense>
      <QuickAddButton href="/items/new?type=task" label="Add to today" />
    </main>
  );
}

function TodayFallback() {
  return (
    <>
      <PageHeader title="Today" />
      <Skeleton lines={4} />
    </>
  );
}

async function Today() {
  let data: TodayData;
  let timeZone: string;
  let name: string | null;
  try {
    const { db, settings } = await requireSetup();
    timeZone = settings.time_zone;
    name = settings.display_name;
    data = await loadToday(db, timeZone);
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return (
        <>
          <PageHeader title="Today" />
          <DatabaseUnavailable />
        </>
      );
    }
    throw error;
  }

  return (
    <>
      <PageHeader title={formatDay(data.today)} subtitle={`${greeting(timeZone)}${name ? `, ${name}` : ""}`} />
      <TodayView data={data} timeZone={timeZone} />
    </>
  );
}
