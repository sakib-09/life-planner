import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { BackLink } from "@/components/BackLink";
import { DatabaseUnavailable } from "@/components/DatabaseUnavailable";
import { Skeleton } from "@/components/ui";
import { DatabaseUnavailableError } from "@/lib/db-errors";
import { safeReturnPath } from "@/lib/forms";
import { dayInZone, timeInZone } from "@/lib/time";
import { updateItemAction } from "@/modules/planner/actions";
import { DeleteItemButton } from "@/modules/planner/components/DeleteItemButton";
import { ItemForm } from "@/modules/planner/components/ItemForm";
import { getItem, type Item } from "@/modules/planner/data";
import { requireSetup } from "@/modules/settings/session";

type Props = PageProps<"/items/[id]">;

export default function EditItemPage({ params, searchParams }: Props) {
  return (
    <main>
      <Suspense fallback={<Skeleton lines={5} />}>
        <EditItem params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function EditItem({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const returnTo = safeReturnPath(Array.isArray(query.returnTo) ? query.returnTo[0] : query.returnTo);
  if (!z.uuid().safeParse(id).success) notFound();

  let item: Item | null;
  let timeZone: string;
  try {
    const { db, settings } = await requireSetup();
    timeZone = settings.time_zone;
    item = await getItem(db, id);
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) return <DatabaseUnavailable />;
    throw error;
  }
  if (!item) notFound();

  const day = item.planned_date ?? dayInZone(item.start_at ?? item.due_at ?? new Date(), timeZone);

  return (
    <>
      <BackLink href={returnTo} />
      <h1 className="px-4 pt-4 pb-4 text-2xl font-bold">Edit</h1>
      <ItemForm
        action={updateItemAction}
        returnTo={returnTo}
        submitLabel="Save"
        initial={{
          id: item.id,
          type: item.type,
          title: item.title,
          notes: item.notes ?? "",
          day,
          startTime: item.start_at ? timeInZone(item.start_at, timeZone) : "",
          endTime: item.end_at ? timeInZone(item.end_at, timeZone) : "",
          dueTime: item.due_at ? timeInZone(item.due_at, timeZone) : "",
          estimatedMinutes: item.estimated_minutes ? String(item.estimated_minutes) : "",
        }}
      />
      <DeleteItemButton id={item.id} returnTo={returnTo} />
    </>
  );
}
