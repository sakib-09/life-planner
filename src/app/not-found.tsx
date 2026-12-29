import Link from "next/link";

export default function NotFound() {
  return (
    <main className="pt-safe mx-auto max-w-md px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">Not found</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">That item may have been deleted.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-indigo-600 dark:text-indigo-400">
        Back to Today
      </Link>
    </main>
  );
}
