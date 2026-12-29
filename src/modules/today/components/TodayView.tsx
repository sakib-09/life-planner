import Link from "next/link";
import { Card, EmptyLine, Section } from "@/components/ui";
import { formatMinutes, relativeDayLabel, dayInZone, formatTime } from "@/lib/time";
import { ItemList, ItemRow } from "@/modules/planner/components/ItemRow";
import type { TodayData } from "../data";

export function TodayView({ data, timeZone }: { data: TodayData; timeZone: string }) {
  const { today, schedule, tasks, earlier, deadlines, minutesLeft } = data;
  const doneCount = tasks.filter((t) => t.status === "done").length;

  return (
    <>
      <Section title="Schedule">
        <Card>
          {schedule.length ? (
            <ItemList>
              {schedule.map((item) => (
                <ItemRow key={item.id} item={item} timeZone={timeZone} today={today} returnTo="/" />
              ))}
            </ItemList>
          ) : (
            <EmptyLine>No shifts or classes today.</EmptyLine>
          )}
        </Card>
      </Section>

      <Section
        title="Tasks"
        aside={tasks.length ? `${doneCount}/${tasks.length} done${minutesLeft ? ` · ${formatMinutes(minutesLeft)} left` : ""}` : undefined}
      >
        <Card>
          {tasks.length ? (
            <ItemList>
              {tasks.map((item) => (
                <ItemRow key={item.id} item={item} timeZone={timeZone} today={today} returnTo="/" />
              ))}
            </ItemList>
          ) : (
            <EmptyLine>
              Nothing planned.{" "}
              <Link href={`/items/new?type=task&day=${today}`} className="font-medium text-indigo-600 dark:text-indigo-400">
                Add a task
              </Link>
            </EmptyLine>
          )}
        </Card>
      </Section>

      {earlier.length ? (
        <Section title="Not done from earlier">
          <Card>
            <ItemList>
              {earlier.map((item) => (
                <ItemRow key={item.id} item={item} timeZone={timeZone} today={today} returnTo="/" showPlannedDay />
              ))}
            </ItemList>
          </Card>
          <p className="mt-2 px-1 text-sm text-zinc-500">
            These stay where they are until you decide. Tap one to move it to another day.
          </p>
        </Section>
      ) : null}

      <Section title="Deadlines · next 7 days">
        <Card>
          {deadlines.length ? (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {deadlines.map((d) => {
                const dueDay = dayInZone(d.due_at!, timeZone);
                return (
                  <li key={d.id}>
                    <Link
                      href={`/items/${d.id}?returnTo=%2F`}
                      className="flex min-h-14 items-center justify-between gap-3 px-4 py-2"
                    >
                      <span className="min-w-0 truncate font-medium">{d.title}</span>
                      <span className="shrink-0 text-right text-sm text-zinc-500 dark:text-zinc-400">
                        <span className={dueDay === today ? "font-semibold text-rose-600 dark:text-rose-400" : ""}>
                          {relativeDayLabel(dueDay, today)}
                        </span>
                        <span className="block">{formatTime(d.due_at!, timeZone)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyLine>No deadlines this week.</EmptyLine>
          )}
        </Card>
      </Section>
    </>
  );
}
