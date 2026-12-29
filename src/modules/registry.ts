// The module registry: one list of the app's sections.
// The bottom tabs read it today; the Claude connector (Milestone 4) will read
// each module's tools from it too. Adding a section later (fitness, habits)
// means adding a folder under src/modules/ and one entry here, without
// rewriting the others.

import type { IconName } from "@/components/icons";

export type ModuleStatus = "ready" | "coming";

export type AppModule = {
  id: string;
  title: string;
  /** Where its tab points. */
  href: string;
  icon: IconName;
  status: ModuleStatus;
  /** Shown on its placeholder page while status is "coming". */
  summary: string;
};

export const MODULES: readonly AppModule[] = [
  { id: "today", title: "Today", href: "/", icon: "sun", status: "ready", summary: "Your day at a glance." },
  { id: "planner", title: "Plan", href: "/plan", icon: "calendar", status: "ready", summary: "Upcoming days." },
  {
    id: "goals",
    title: "Goals",
    href: "/goals",
    icon: "target",
    status: "coming",
    summary: "Goals with milestones and tasks, progress, and a daily study target on Today.",
  },
  {
    id: "money",
    title: "Money",
    href: "/money",
    icon: "wallet",
    status: "coming",
    summary: "Accounts, bills, savings goals, loans, and a \"safe to spend\" number with its working shown.",
  },
  { id: "more", title: "More", href: "/more", icon: "more", status: "ready", summary: "Settings and your data." },
];

export function getModule(id: string): AppModule {
  const found = MODULES.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown module: ${id}`);
  return found;
}

/**
 * Which tab is active, from the first part of the URL after "/"
 * ("plan" for /plan, null for the home page).
 */
export function activeModuleId(segment: string | null): string {
  if (!segment) return "today";
  const match = MODULES.find((m) => m.href === "/" + segment);
  return match?.id ?? "today";
}
