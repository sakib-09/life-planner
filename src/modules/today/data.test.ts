import { describe, expect, it } from "vitest";
import type { Item } from "@/modules/planner/data";
import { greeting, splitToday } from "./data";

let n = 0;
function item(partial: Partial<Item>): Item {
  n += 1;
  return {
    id: `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
    user_id: "u",
    type: "task",
    title: `Item ${n}`,
    notes: null,
    start_at: null,
    end_at: null,
    due_at: null,
    planned_date: "2027-01-05",
    estimated_minutes: null,
    status: "planned",
    completed_at: null,
    parent_id: null,
    source: "manual",
    external_id: null,
    created_at: "",
    updated_at: "",
    ...partial,
  };
}

describe("splitToday", () => {
  it("separates the timeline from tasks and orders both", () => {
    const shift = item({ type: "shift", title: "Shift", start_at: "2027-01-05T21:00:00Z", end_at: "2027-01-06T03:00:00Z" });
    const lecture = item({ type: "class", title: "Lecture", start_at: "2027-01-05T15:00:00Z", end_at: "2027-01-05T16:00:00Z" });
    const doneTask = item({ title: "Done task", status: "done", estimated_minutes: 20 });
    const openTask = item({ title: "Open task", estimated_minutes: 45 });
    const deadline = item({ type: "deadline", title: "Due", due_at: "2027-01-06T04:59:00Z" });

    const result = splitToday("2027-01-05", [shift, doneTask, lecture, openTask, deadline], [], [deadline]);

    expect(result.schedule.map((i) => i.title)).toEqual(["Lecture", "Shift"]);
    expect(result.tasks.map((i) => i.title)).toEqual(["Open task", "Done task"]);
    expect(result.deadlines.map((i) => i.title)).toEqual(["Due"]);
    // Only unfinished tasks count towards the time left.
    expect(result.minutesLeft).toBe(45);
  });
});

describe("greeting", () => {
  it("uses the user's time zone, not the server's", () => {
    const at = new Date("2027-01-05T15:00:00Z");
    expect(greeting("UTC", at)).toBe("Good afternoon");
    expect(greeting("America/Phoenix", at)).toBe("Good morning"); // 08:00 there
    expect(greeting("Asia/Tokyo", at)).toBe("Good night"); // 00:00 there
  });
});
