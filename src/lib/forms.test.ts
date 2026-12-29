import { describe, expect, it } from "vitest";
import { formValues, safeReturnPath } from "./forms";

describe("safeReturnPath", () => {
  it("keeps paths inside the app", () => {
    expect(safeReturnPath("/plan")).toBe("/plan");
    expect(safeReturnPath("/plan?day=2027-01-05")).toBe("/plan?day=2027-01-05");
  });

  it("rejects anything that could leave the app", () => {
    expect(safeReturnPath("https://evil.example")).toBe("/");
    expect(safeReturnPath("//evil.example")).toBe("/");
    expect(safeReturnPath("/\\evil.example")).toBe("/");
    expect(safeReturnPath(null)).toBe("/");
  });
});

describe("formValues", () => {
  it("keeps text fields and drops React's internal ones", () => {
    const form = new FormData();
    form.set("title", "Read");
    form.set("$ACTION_ID_abc", "");
    expect(formValues(form)).toEqual({ title: "Read" });
  });
});
