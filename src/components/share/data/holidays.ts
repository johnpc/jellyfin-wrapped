import { CARD_INNER_W } from "@/lib/share-constants";
import type { SimpleItemDto } from "@/lib/queries";

export type HolidaySection = { label: string; items: SimpleItemDto[] };

// Posters per row on the card; the rest are counted as "more".
export const HOLIDAY_ROW = 5;
// Height the holiday rows share, and what each row's label takes of it.
const ROWS_HEIGHT = 440;
const LABEL_HEIGHT = 34;

// Posters grow when there are few of them, within the width and height of the card.
export function holidayPosterWidth(sections: HolidaySection[]): number {
  const perRow = Math.min(
    HOLIDAY_ROW,
    Math.max(...sections.map((s) => s.items.length))
  );
  return Math.max(
    40,
    Math.min(
      110,
      Math.floor((CARD_INNER_W - 8 * (perRow - 1)) / perRow),
      Math.floor((ROWS_HEIGHT / sections.length - LABEL_HEIGHT) / 1.5)
    )
  );
}
