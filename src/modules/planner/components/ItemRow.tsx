import Link from "next/link";
import { ChevronRightIcon } from "@/components/icons";
import { formatMinutes, formatTime, relativeDayLabel, type DayString } from "@/lib/time";
import type { Item } from "../data";
import { ITEM_TYPE_LABELS } from "../schema";
import { TaskCheckbox } from "./TaskCheckbox";

const TYPE_COLORS: Record<Item["type"], string> = {
  task: "bg-zinc-400",
  shift: "bg-amber-500",
  class: "bg-sky-500",
  event: "bg-violet-500",
  deadline: "bg-rose-500",
};

type Props = {
  item: Item;
  timeZone: string;
  today: DayString;
  returnTo: string;
  /** Show which day a task was planned for (used for unfinished tasks from earlier). */
  showPlannedDay?: boolean;
};

function editHref(item: Item, returnTo: string) {
  return `/items/${item.id}?returnTo=${encodeURIComponent(returnTo)}`;
}

export function ItemRow({ item, timeZone, today, returnTo, showPlannedDay }: Props) {
  const done = item.status === "done";

  if (item.type === "task") {
    const meta = [
      showPlannedDay && item.planned_date ? `Planned ${relativeDayLabel(item.planned_date, today)}` : null,
      item.estimated_minutes ? formatMinutes(item.estimated_minutes) : null,
    ].filter(Boolean);
    return (
      <li className="flex items-center gap-1 pr-2">
        <TaskCheckbox id={item.id} title={item.title} done={done} />
        <Link href={editHref(item, returnTo)} className="flex min-h-14 min-w-0 flex-1 items-center gap-2 py-2">
          <span className="min-w-0 flex-1">
            <span className={`block truncate ${done ? "text-zinc-400 line-through dark:text-zinc-500" : ""}`}>
              {item.title}
            </span>
            {meta.length ? <span className="block text-sm text-zinc-500 dark:text-zinc-400">{meta.join(" · ")}</span> : null}
          </span>
          <ChevronRightIcon width={18} height={18} className="shrink-0 text-zinc-400" />
        </Link>
      </li>
    );
  }

  let when: string;
  if (item.type === "deadline" && item.due_at) {
    when = `Due ${formatTime(item.due_at, timeZone)}`;
  } else if (item.start_at && item.end_at) {
    when = `${formatTime(item.start_at, timeZone)} – ${formatTime(item.end_at, timeZone)}`;
  } else {
    when = "All day";
  }

  return (
    <li>
      <Link href={editHref(item, returnTo)} className="flex min-h-14 items-center gap-3 px-4 py-2">
        <span className={`h-9 w-1 shrink-0 rounded-full ${TYPE_COLORS[item.type]}`} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className={`block truncate font-medium ${done ? "text-zinc-400 line-through" : ""}`}>{item.title}</span>
          <span className="block text-sm text-zinc-500 dark:text-zinc-400">
            {when} · {ITEM_TYPE_LABELS[item.type]}
          </span>
        </span>
        <ChevronRightIcon width={18} height={18} className="shrink-0 text-zinc-400" />
      </Link>
    </li>
  );
}

export function ItemList({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">{children}</ul>;
}
