import { describe, expect, it } from "vitest";
import { fieldErrors, itemInputSchema, toItemFields } from "./schema";

const TZ = "America/Toronto"; // UTC-5 in January

function parse(input: Record<string, unknown>) {
  return itemInputSchema.safeParse(input);
}

describe("itemInputSchema", () => {
  it("accepts a simple task and trims the title", () => {
    const r = parse({ type: "task", title: "  Read chapter 4  ", day: "2027-01-05", estimatedMinutes: "45" });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.title).toBe("Read chapter 4");
      expect(r.data.estimatedMinutes).toBe(45);
    }
  });

  it("treats empty form fields as missing", () => {
    const r = parse({ type: "task", title: "x", day: "2027-01-05", estimatedMinutes: "", notes: "  ", startTime: "" });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.estimatedMinutes).toBeUndefined();
      expect(r.data.notes).toBeUndefined();
    }
  });

  it("requires a title and a valid date", () => {
    const r = parse({ type: "task", title: " ", day: "2027-02-31" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const errors = fieldErrors(r.error);
      expect(errors.title).toBeDefined();
      expect(errors.day).toBeDefined();
    }
  });

  it("requires start and end times for shifts and classes", () => {
    const r = parse({ type: "shift", title: "Work", day: "2027-01-05", startTime: "09:00" });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error).endTime).toBe("Add an end time");
  });

  it("rejects unknown types and silly estimates", () => {
    expect(parse({ type: "chore", title: "x", day: "2027-01-05" }).success).toBe(false);
    expect(parse({ type: "task", title: "x", day: "2027-01-05", estimatedMinutes: "0" }).success).toBe(false);
    expect(parse({ type: "task", title: "x", day: "2027-01-05", estimatedMinutes: "2000" }).success).toBe(false);
  });
});

describe("toItemFields", () => {
  const fields = (input: Record<string, unknown>) => {
    const r = itemInputSchema.parse(input);
    return toItemFields(r, TZ);
  };

  it("stores a task on its planned day with no timestamps", () => {
    expect(fields({ type: "task", title: "Read", day: "2027-01-05", estimatedMinutes: 30 })).toMatchObject({
      planned_date: "2027-01-05",
      start_at: null,
      end_at: null,
      due_at: null,
      estimated_minutes: 30,
    });
  });

  it("converts shift times from local time to UTC", () => {
    expect(fields({ type: "shift", title: "Work", day: "2027-01-05", startTime: "09:00", endTime: "17:00" })).toMatchObject({
      planned_date: "2027-01-05",
      start_at: "2027-01-05T14:00:00.000Z",
      end_at: "2027-01-05T22:00:00.000Z",
    });
  });

  it("ends an overnight shift on the next day", () => {
    expect(fields({ type: "shift", title: "Night", day: "2027-01-05", startTime: "22:00", endTime: "06:00" })).toMatchObject({
      planned_date: "2027-01-05",
      start_at: "2027-01-06T03:00:00.000Z",
      end_at: "2027-01-06T11:00:00.000Z",
    });
  });

  it("defaults a deadline with no time to the end of the day", () => {
    expect(fields({ type: "deadline", title: "Essay", day: "2027-01-05" }).due_at).toBe("2027-01-06T04:59:00.000Z");
    expect(fields({ type: "deadline", title: "Essay", day: "2027-01-05", dueTime: "17:00" }).due_at).toBe(
      "2027-01-05T22:00:00.000Z",
    );
  });

  it("keeps an event without times as all-day", () => {
    expect(fields({ type: "event", title: "Holiday", day: "2027-01-05" })).toMatchObject({ start_at: null, end_at: null });
  });

  it("ignores fields that don't apply to the type", () => {
    const f = fields({ type: "shift", title: "Work", day: "2027-01-05", startTime: "09:00", endTime: "17:00", estimatedMinutes: 30 });
    expect(f.estimated_minutes).toBeNull();
  });
});
