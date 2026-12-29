import Link from "next/link";
import { PlusIcon } from "@/components/icons";

/** The round "+" button that floats above the tab bar. */
export function QuickAddButton({ href, label = "Add" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="fixed right-4 z-10 flex size-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 active:bg-indigo-700"
      style={{ bottom: "calc(4.5rem + env(safe-area-inset-bottom))" }}
    >
      <PlusIcon width={28} height={28} />
    </Link>
  );
}
