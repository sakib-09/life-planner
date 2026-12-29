"use client";

import { deleteItemAction } from "../actions";

export function DeleteItemButton({ id, returnTo }: { id: string; returnTo: string }) {
  return (
    <form
      action={deleteItemAction}
      onSubmit={(e) => {
        if (!window.confirm("Delete this item? This can't be undone.")) e.preventDefault();
      }}
      className="px-4 pb-10"
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <button
        type="submit"
        className="min-h-12 w-full rounded-xl font-semibold text-red-600 active:bg-red-50 dark:text-red-400 dark:active:bg-red-950/50"
      >
        Delete
      </button>
    </form>
  );
}
