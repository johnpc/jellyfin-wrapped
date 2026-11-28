import type { UseQueryResult } from "@tanstack/react-query";
import {
  combineQueries,
  pageView,
  type PageView,
  type QueryLike,
} from "@/state/pageView";

/** The Page view machine for a query, with an optional emptiness rule. */
export function usePageView<T>(
  query: UseQueryResult<T, Error>,
  isEmpty?: (data: T) => boolean
): PageView<T> {
  return pageView(toQueryLike(query), isEmpty);
}

/** The Page view machine for a page that needs several queries at once. */
export function usePageViews<T extends unknown[]>(
  queries: { [K in keyof T]: UseQueryResult<T[K], Error> },
  isEmpty?: (data: T) => boolean
): PageView<T> {
  const likes = queries.map((q) => toQueryLike(q)) as {
    [K in keyof T]: QueryLike<T[K]>;
  };
  return pageView(combineQueries<T>(likes), isEmpty);
}

/** Refetch every query that failed, for a page's "Try again". */
export function retryAll(
  queries: readonly UseQueryResult<unknown, Error>[]
): () => void {
  return () => {
    for (const q of queries) if (q.status === "error") void q.refetch();
  };
}

function toQueryLike<T>(q: UseQueryResult<T, Error>): QueryLike<T> {
  return { status: q.status, data: q.data, error: q.error };
}
