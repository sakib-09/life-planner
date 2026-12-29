import { describe, expect, it } from "vitest";
import { DatabaseUnavailableError, isUnreachable, unwrap } from "./db-errors";

describe("isUnreachable", () => {
  it("spots network failures and paused projects", () => {
    expect(isUnreachable({ message: "TypeError: fetch failed" })).toBe(true);
    expect(isUnreachable({ name: "AuthRetryableFetchError", message: "" })).toBe(true);
    expect(isUnreachable({ message: "whatever" }, 540)).toBe(true);
    expect(isUnreachable({ message: "whatever" }, 0)).toBe(true);
  });

  it("does not treat ordinary errors as an outage", () => {
    expect(isUnreachable({ message: "new row violates row-level security policy" }, 403)).toBe(false);
    expect(isUnreachable(null)).toBe(false);
  });
});

describe("unwrap", () => {
  it("returns data when there is no error", () => {
    expect(unwrap({ data: [1, 2], error: null, status: 200 })).toEqual([1, 2]);
  });

  it("throws DatabaseUnavailableError for outages and Error otherwise", () => {
    expect(() => unwrap({ data: null, error: { message: "fetch failed" }, status: 0 })).toThrow(DatabaseUnavailableError);
    const ordinary = () => unwrap({ data: null, error: { message: "bad input" }, status: 400 });
    expect(ordinary).toThrow("bad input");
    expect(ordinary).not.toThrow(DatabaseUnavailableError);
  });
});
