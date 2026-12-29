import { describe, expect, it } from "vitest";
import {
  addDays,
  dayInZone,
  daysBetween,
  formatMinutes,
  isDayString,
  isValidTimeZone,
  relativeDayLabel,
  timeInZone,
  todayInZone,
  zonedToUtc,
} from "./time";

describe("zonedToUtc", () => {
  it("converts a wall-clock time in a fixed-offset zone", () => {
    // America/Phoenix is UTC-7 all year (no daylight saving).
    expect(zonedToUtc("2027-01-05", "09:00", "America/Phoenix")).toBe("2027-01-05T16:00:00.000Z");
    expect(zonedToUtc("2027-07-05", "09:00", "America/Phoenix")).toBe("2027-07-05T16:00:00.000Z");
  });

  it("follows daylight saving in zones that have it", () => {
    expect(zonedToUtc("2027-01-05", "09:00", "America/Toronto")).toBe("2027-01-05T14:00:00.000Z");
    expect(zonedToUtc("2027-07-05", "09:00", "America/Toronto")).toBe("2027-07-05T13:00:00.000Z");
  });

  it("handles zones ahead of UTC (the UTC day can be the day before)", () => {
    expect(zonedToUtc("2027-01-05", "02:00", "Asia/Tokyo")).toBe("2027-01-04T17:00:00.000Z");
  });

  it("rejects bad input", () => {
    expect(() => zonedToUtc("2027-02-30", "09:00", "UTC")).toThrow();
    expect(() => zonedToUtc("2027-01-05", "25:00", "UTC")).toThrow();
  });
});

describe("dayInZone / todayInZone / timeInZone", () => {
  const lateEvening = new Date("2027-01-06T05:30:00Z"); // 22:30 on Jan 5 in UTC-7

  it("gives the local calendar day, not the UTC day", () => {
    expect(dayInZone(lateEvening, "America/Phoenix")).toBe("2027-01-05");
    expect(dayInZone(lateEvening, "UTC")).toBe("2027-01-06");
    expect(todayInZone("America/Phoenix", lateEvening)).toBe("2027-01-05");
  });

  it("gives the local time", () => {
    expect(timeInZone(lateEvening, "America/Phoenix")).toBe("22:30");
    expect(timeInZone("2027-01-05T06:05:00Z", "UTC")).toBe("06:05");
  });

  it("round-trips with zonedToUtc", () => {
    const utc = zonedToUtc("2027-03-01", "23:45", "Asia/Tokyo");
    expect(dayInZone(utc, "Asia/Tokyo")).toBe("2027-03-01");
    expect(timeInZone(utc, "Asia/Tokyo")).toBe("23:45");
  });
});

describe("calendar day maths", () => {
  it("adds days across months and leap years", () => {
    expect(addDays("2027-01-31", 1)).toBe("2027-02-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
  });

  it("counts days between", () => {
    expect(daysBetween("2027-01-01", "2027-01-08")).toBe(7);
    expect(daysBetween("2027-03-10", "2027-03-01")).toBe(-9);
  });

  it("labels nearby days", () => {
    expect(relativeDayLabel("2027-01-05", "2027-01-05")).toBe("Today");
    expect(relativeDayLabel("2027-01-06", "2027-01-05")).toBe("Tomorrow");
    expect(relativeDayLabel("2027-01-04", "2027-01-05")).toBe("Yesterday");
  });
});

describe("validators and formatting", () => {
  it("validates calendar days", () => {
    expect(isDayString("2027-01-05")).toBe(true);
    expect(isDayString("2027-02-29")).toBe(false);
    expect(isDayString("5/1/2027")).toBe(false);
  });

  it("validates time zones", () => {
    expect(isValidTimeZone("America/Phoenix")).toBe(true);
    expect(isValidTimeZone("UTC")).toBe(true);
    expect(isValidTimeZone("Mars/Olympus")).toBe(false);
    expect(isValidTimeZone("")).toBe(false);
  });

  it("formats durations", () => {
    expect(formatMinutes(30)).toBe("30m");
    expect(formatMinutes(60)).toBe("1h");
    expect(formatMinutes(95)).toBe("1h 35m");
  });
});
