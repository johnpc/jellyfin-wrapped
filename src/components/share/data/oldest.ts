// Undated items sort as if released today, so they come last.
const releasedAt = (date: string | null | undefined): number =>
  new Date(date ?? new Date()).getTime();

// The item with the earliest release date, or undefined for an empty list.
export function oldest<T>(
  items: readonly T[],
  dateOf: (item: T) => string | null | undefined
): T | undefined {
  return [...items].sort(
    (a, b) => releasedAt(dateOf(a)) - releasedAt(dateOf(b))
  )[0];
}
