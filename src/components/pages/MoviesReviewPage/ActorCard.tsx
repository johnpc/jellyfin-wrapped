import { Poster } from "@/components/Poster";
import { SimpleItemDto } from "@/lib/queries";
import { useItemImageUrl } from "@/hooks/useItemImageUrl";
import { BaseItemPerson } from "@jellyfin/sdk/lib/generated-client";

interface ActorCardProps {
  name: string;
  count: number;
  details: BaseItemPerson;
  seenInMovies: SimpleItemDto[];
  seenInShows: SimpleItemDto[];
  // What the card says about the count. Defaults to "You watched {name} {count} times".
  summary?: string;
}

export function ActorCard({
  name,
  count,
  details,
  seenInMovies,
  seenInShows,
  summary = `You watched ${name} ${count} times`,
}: ActorCardProps) {
  const imageUrl = useItemImageUrl(details.Id);

  return (
    <div className="bg-card text-card-foreground rounded-lg shadow-lg overflow-hidden">
      <div className="aspect-2/3 relative">
        <Poster
          src={imageUrl}
          name={details.Name}
          style={{
            borderRadius: 0,
            aspectRatio: "2/3",
            width: "100%",
            height: "100%",
          }}
        />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg">{name}</h3>
        {count > 0 && (
          <>
            <p className="text-sm text-muted-foreground">{summary}</p>
            <ul>
              {[...seenInMovies, ...seenInShows].map((itemDto) => (
                <li key={itemDto.id ?? itemDto.name}>{itemDto.name}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
