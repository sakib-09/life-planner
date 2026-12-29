import Link from "next/link";
import { ChevronLeftIcon } from "@/components/icons";

export function BackLink({ href, label = "Back" }: { href: string; label?: string }) {
  return (
    <Link href={href} className="pt-safe -mb-2 flex min-h-11 items-center gap-1 px-2 font-medium text-indigo-600 dark:text-indigo-400">
      <ChevronLeftIcon width={22} height={22} />
      {label}
    </Link>
  );
}
