import { useBooks } from "@/hooks/queries/useBooks";
import { hoursListened } from "@/lib/queries";
import type { CardProps } from "../types";
import { plural } from "../format";
import { ItemListLayout } from "../layouts/ItemListLayout";

export function BooksCard({ bg }: CardProps) {
  const { data } = useBooks();
  const books = data ?? [];
  if (!books.length) return null;
  return (
    <ItemListLayout
      bg={bg}
      title={`You Listened to ${plural(books.length, "Book", "Books")}`}
      subtitle={`${plural(hoursListened(books), "hour", "hours")} of audiobooks`}
      items={books.map((book) => book.item)}
      square
    />
  );
}
