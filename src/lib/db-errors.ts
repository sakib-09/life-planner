// Turns Supabase errors into two kinds:
//  - DatabaseUnavailableError: Supabase can't be reached (network down, or the
//    free project was paused after a week without activity). Pages show a
//    clear message with the fix instead of crashing.
//  - a plain Error for everything else (bugs, invalid data).

export class DatabaseUnavailableError extends Error {
  constructor(cause?: unknown) {
    super("The database can't be reached right now.");
    this.name = "DatabaseUnavailableError";
    this.cause = cause;
  }
}

type SupabaseLikeError = { message?: string; code?: string; name?: string } | null | undefined;

const NETWORK_HINTS = ["fetch failed", "failed to fetch", "networkerror", "econnrefused", "enotfound", "etimedout", "network request failed"];

export function isUnreachable(error: SupabaseLikeError, status?: number): boolean {
  if (!error) return false;
  if (error.name === "AuthRetryableFetchError") return true;
  // Status 0 means no response arrived; 5xx (and Supabase's 540 "project paused") means the server isn't serving.
  if (status !== undefined && (status === 0 || status >= 500)) return true;
  const message = (error.message ?? "").toLowerCase();
  return NETWORK_HINTS.some((hint) => message.includes(hint));
}

/**
 * Unwraps a Supabase query result: returns the data, or throws the right kind of error.
 */
export function unwrap<T>(result: { data: T | null; error: SupabaseLikeError; status?: number }): T {
  if (result.error) {
    if (isUnreachable(result.error, result.status)) throw new DatabaseUnavailableError(result.error);
    throw new Error(result.error.message ?? "Database error");
  }
  return result.data as T;
}
