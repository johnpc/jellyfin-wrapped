import { Avatar } from "@radix-ui/themes";
import { formatDuration } from "@/lib/utils";
import { SimpleItemDto } from "@/lib/queries";
import { useItemImageUrl } from "@/hooks/useItemImageUrl";
import { Trash2 } from "lucide-react";

interface MovieCardProps {
  item: SimpleItemDto;
  playbackTime?: number;
  episodeCount?: number;
  playCount?: number;
  onHide?: () => void;
}

export function MovieCard({
  item,
  playbackTime,
  episodeCount,
  playCount,
  onHide,
}: MovieCardProps) {
  const imageUrl = useItemImageUrl(item.imageId ?? item.id);

  return (
    <div className="bg-card rounded-lg shadow-lg overflow-hidden">
      <div className="aspect-2/3 relative">
        <Avatar
          size="8"
          src={imageUrl}
          fallback={item.name?.[0] || "?"}
          className="w-full h-full"
          style={{
            borderRadius: 0,
            aspectRatio: "2/3",
            width: "100%",
            height: "100%",
          }}
        />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg">
          {item.name}{" "}
          {onHide && (
            <Trash2
              size={16}
              onClick={(e) => {
                e.stopPropagation();
                onHide();
              }}
              className="w-5 h-5 text-white"
            />
          )}
        </h3>
        {item.productionYear && item.productionYear > 0 ? (
          <p className="text-sm text-muted-foreground">
            Released: {item.productionYear}
          </p>
        ) : null}
        {item.communityRating && (
          <p className="text-sm text-muted-foreground">
            Rating: ⭐ {item.communityRating.toFixed(1)}
          </p>
        )}
        {playCount !== undefined && playCount > 0 && (
          <p className="text-sm text-muted-foreground">
            Played {playCount} {playCount === 1 ? "time" : "times"}
          </p>
        )}
        {playbackTime && episodeCount && episodeCount > 1 && (
          <>
            <p className="text-sm text-muted-foreground">
              You watched {episodeCount} episodes
            </p>
            <p className="text-sm text-muted-foreground">
              Watch time: {formatDuration(playbackTime)}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
