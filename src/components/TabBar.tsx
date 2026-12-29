"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { ICONS } from "@/components/icons";
import { MODULES, activeModuleId } from "@/modules/registry";

/** Highlights the current section. Must sit inside <Suspense>: it reads the live URL. */
export function TabBar() {
  return <TabBarView active={activeModuleId(useSelectedLayoutSegment())} />;
}

/** The bar itself. With active={null} nothing is highlighted (used while loading). */
export function TabBarView({ active }: { active: string | null }) {
  return (
    <nav
      aria-label="Main"
      className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200 bg-white/90 backdrop-blur-lg dark:border-zinc-800 dark:bg-zinc-950/90"
    >
      <ul className="mx-auto flex max-w-xl">
        {MODULES.map((m) => {
          const Icon = ICONS[m.icon];
          const isActive = m.id === active;
          return (
            <li key={m.id} className="flex-1">
              <Link
                href={m.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                  isActive ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-500 dark:text-zinc-400"
                }`}
              >
                <Icon width={24} height={24} />
                {m.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
