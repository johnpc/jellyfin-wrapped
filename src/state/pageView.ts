// @stateMachine('Page view')
// What a review page shows, derived from its query. Pages switch on `kind`
// instead of juggling isLoading / error / data / length checks.

export type PageView<T> =
  | { kind: "loading" }
  | { kind: "error"; error: Error }
  | { kind: "empty" }
  | { kind: "ready"; data: NonNullable<T> };

export type QueryLike<T> = {
  status: "pending" | "error" | "success";
  data: T | undefined;
  error: Error | null;
};

/**
 * `isEmpty` decides when a successful query has nothing to show. By default an
 * array with no items, or a nullish value, is empty.
 */
export function pageView<T>(
  query: QueryLike<T>,
  isEmpty: (data: T) => boolean = defaultIsEmpty
): PageView<T> {
  switch (query.status) {
    case "pending":
      return { kind: "loading" };
    case "error":
      return {
        kind: "error",
        error: query.error ?? new Error("The request failed."),
      };
    case "success": {
      const data = query.data;
      if (data === undefined || data === null || isEmpty(data)) {
        return { kind: "empty" };
      }
      return { kind: "ready", data: data as NonNullable<T> };
    }
  }
}

function defaultIsEmpty(data: unknown): boolean {
  return Array.isArray(data) && data.length === 0;
}

/**
 * Several queries behind one page: loading while any is pending, the first
 * error wins, otherwise the data tuple (in order) for the page to combine.
 */
export function combineQueries<T extends unknown[]>(queries: {
  [K in keyof T]: QueryLike<T[K]>;
}): QueryLike<T> {
  const failed = queries.find((q) => q.status === "error");
  if (failed) return { status: "error", data: undefined, error: failed.error };
  if (queries.some((q) => q.status === "pending")) {
    return { status: "pending", data: undefined, error: null };
  }
  return {
    status: "success",
    data: queries.map((q) => q.data) as T,
    error: null,
  };
}
