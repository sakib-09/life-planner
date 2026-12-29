import Link from "next/link";
import { Suspense } from "react";
import { DatabaseUnavailable } from "@/components/DatabaseUnavailable";
import { PlusIcon } from "@/components/icons";
import { QuickAddButton } from "@/components/QuickAddButton";
import { Card, PageHeader, Skeleton } from "@/components/ui";
import { DatabaseUnavailableError } from "@/lib/db-errors";
import { addDays, formatDay, formatMinutes, relativeDayLabel, todayInZone, type DayString } from "@/lib/time";
import { ItemList, ItemRow } from "@/modules/planner/components/ItemRow";
import { busyMinutes, listItemsInRange, plannedMinutes, type Item } from "@/modules/planner/data";
import { requireSetup } from "@/modules/settings/session";

const DAYS_AHEAD = 14;

export default function PlanPage() {
  return (
    <main>
      <PageHeader title="Plan" subtitle="Next two weeks" />
      <Suspense fallback={<Skeleton lines={6} />}>
        <Upcoming />
      </Suspense>
      <QuickAddButton href="/items/new?returnTo=%2Fplan" />
    </main>
  );
}

async function Upcoming() {
  let items: Item[];
  let today: DayString;
  let timeZone: string;
  try {
    const { db, settings } = await requireSetup();
    timeZone = settings.time_zone;
    today = todayInZone(timeZone);
    items = await listItemsInRange(db, today, addDays(today, DAYS_AHEAD - 1));
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) return <DatabaseUnavailable />;
    throw error;
  }

  const days = Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i));

  return (
    <div className="space-y-5 px-4 py-2">
      {days.map((day) => {
        const dayItems = items.filter((i) => i.planned_date === day);
        const busy = busyMinutes(dayItems);
        const planned = plannedMinutes(dayItems);
        const load = [busy ? `${formatMinutes(busy)} booked` : null, planned ? `${formatMinutes(planned)} tasks` : null]
          .filter(Boolean)
          .join(" · ");
        return (
          <section key={day} aria-label={formatDay(day)}>
            <div className="mb-2 flex items-center justify-between">
              <div>
                <h2 className="font-semibold">{relativeDayLabel(day, today)}</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {formatDay(day, undefined, { weekday: "long", month: "short", day: "numeric" })}
                  {load ? ` · ${load}` : ""}
                </p>
              </div>
              <Link
                href={`/items/new?day=${day}&returnTo=%2Fplan`}
                aria-label={`Add to ${formatDay(day)}`}
                className="flex size-11 items-center justify-center rounded-full text-indigo-600 active:bg-zinc-100 dark:text-indigo-400 dark:active:bg-zinc-900"
              >
                <PlusIcon width={22} height={22} />
              </Link>
            </div>
            {dayItems.length ? (
              <Card>
                <ItemList>
                  {dayItems.map((item) => (
                    <ItemRow key={item.id} item={item} timeZone={timeZone} today={today} returnTo="/plan" />
                  ))}
                </ItemList>
              </Card>
            ) : (
              <p className="rounded-2xl border border-dashed border-zinc-300 px-4 py-3 text-sm text-zinc-500 dark:border-zinc-800">
                Free
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
