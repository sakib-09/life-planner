import { Suspense } from "react";
import { BackLink } from "@/components/BackLink";
import { DatabaseUnavailable } from "@/components/DatabaseUnavailable";
import { Skeleton } from "@/components/ui";
import { DatabaseUnavailableError } from "@/lib/db-errors";
import { safeReturnPath } from "@/lib/forms";
import { isDayString, todayInZone } from "@/lib/time";
import { createItemAction } from "@/modules/planner/actions";
import { ItemForm } from "@/modules/planner/components/ItemForm";
import { ITEM_TYPES, type ItemType } from "@/modules/planner/schema";
import { requireSetup } from "@/modules/settings/session";

export default function NewItemPage({ searchParams }: PageProps<"/items/new">) {
  return (
    <main>
      <Suspense fallback={<Skeleton lines={5} />}>
        <NewItem searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function NewItem({ searchParams }: { searchParams: PageProps<"/items/new">["searchParams"] }) {
  const params = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const returnTo = safeReturnPath(one(params.returnTo));

  let timeZone: string;
  try {
    ({ settings: { time_zone: timeZone } } = await requireSetup());
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) return <DatabaseUnavailable />;
    throw error;
  }

  const rawType = one(params.type);
  const type: ItemType = ITEM_TYPES.includes(rawType as ItemType) ? (rawType as ItemType) : "task";
  const rawDay = one(params.day);
  const day = rawDay && isDayString(rawDay) ? rawDay : todayInZone(timeZone);

  return (
    <>
      <BackLink href={returnTo} label="Cancel" />
      <h1 className="px-4 pt-4 pb-4 text-2xl font-bold">New item</h1>
      <ItemForm
        action={createItemAction}
        returnTo={returnTo}
        submitLabel="Add"
        initial={{ type, title: "", notes: "", day, startTime: "", endTime: "", dueTime: "", estimatedMinutes: "" }}
      />
    </>
  );
}
