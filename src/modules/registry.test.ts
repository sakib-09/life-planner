import { describe, expect, it } from "vitest";
import { MODULES, activeModuleId } from "./registry";

describe("module registry", () => {
  it("lists the five tabs in order", () => {
    expect(MODULES.map((m) => m.title)).toEqual(["Today", "Plan", "Goals", "Money", "More"]);
  });

  it("has unique ids and paths", () => {
    expect(new Set(MODULES.map((m) => m.id)).size).toBe(MODULES.length);
    expect(new Set(MODULES.map((m) => m.href)).size).toBe(MODULES.length);
  });

  it("picks the active tab from the first URL segment", () => {
    expect(activeModuleId(null)).toBe("today");
    expect(activeModuleId("plan")).toBe("planner");
    expect(activeModuleId("more")).toBe("more");
    expect(activeModuleId("items")).toBe("today");
  });
});
