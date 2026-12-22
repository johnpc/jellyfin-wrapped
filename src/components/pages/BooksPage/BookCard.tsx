import { Poster } from "@/components/Poster";
import { useItemImageUrl } from "@/hooks/useItemImageUrl";
import type { BookPlayDto } from "@/lib/queries";
import { listenedFor } from "./listenedFor";

/** One audiobook: cover, title, author and the time spent listening. */
export function BookCard({ book }: { book: BookPlayDto }) {
  const { item } = book;
  const imageUrl = useItemImageUrl(item.imageId ?? item.id);
  return (
    <div
      className="bg-card text-card-foreground rounded-lg shadow-lg overflow-hidden"
      data-testid="book"
    >
      <div className="aspect-square relative">
        <Poster
          src={imageUrl}
          name={item.name}
          style={{
            borderRadius: 0,
            aspectRatio: "1",
            width: "100%",
            height: "100%",
          }}
        />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg">{item.name}</h3>
        {item.artist && (
          <p className="text-sm text-muted-foreground">{item.artist}</p>
        )}
        <p className="text-sm text-muted-foreground">
          Listened: {listenedFor(book.seconds)}
        </p>
        {book.parts > 1 && (
          <p className="text-sm text-muted-foreground">
            {book.parts} parts played
          </p>
        )}
      </div>
    </div>
  );
}
