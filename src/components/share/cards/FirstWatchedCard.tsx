import { format } from "date-fns";
import { useFirstWatched } from "@/hooks/queries/useFirstWatched";
import type { CardProps } from "../types";
import { SingleItemLayout } from "../layouts/SingleItemLayout";

export function FirstWatchedCard({ bg }: CardProps) {
  const { data: first } = useFirstWatched();
  if (!first) return null;
  const when = format(first.watchedAt, "MMMM d, yyyy");
  return (
    <SingleItemLayout
      bg={bg}
      title="Where It Started"
      subtitle={`The first ${first.kind === "movie" ? "movie" : "show"} you watched`}
      item={first.item}
      lines={[
        first.kind === "show" && first.episodeName
          ? `${when} · ${first.episodeName}`
          : when,
      ]}
    />
  );
}
