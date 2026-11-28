export type Person = {
  name: string;
  count: number;
  details?: { Id?: string | null };
};

export type PeopleGrid = { shown: Person[]; cols: number; more: number };

// The page shows the top 20, so "more" is counted against those. Up to nine fit on the card.
export function peopleGrid(people: Person[]): PeopleGrid | null {
  const top = people.slice(0, 20);
  if (!top.length) return null;
  const shown = top.slice(0, 9);
  return {
    shown,
    cols: Math.min(3, shown.length),
    more: top.length - shown.length,
  };
}
