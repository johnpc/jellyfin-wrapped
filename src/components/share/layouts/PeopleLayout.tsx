import type { CardProps } from "../types";
import { ellipsis } from "../styles";
import { plural } from "../format";
import { peopleGrid, type Person } from "../data/people";
import { ShareShell } from "../parts/ShareShell";
import { More } from "../parts/More";
import { Thumb } from "../parts/Thumb";

type PeopleLayoutProps = CardProps & {
  people: Person[];
  title: string;
  subtitle: string;
};

// Round portraits in a grid of up to three columns, each with a title count.
export function PeopleLayout({
  bg,
  people,
  title,
  subtitle,
}: PeopleLayoutProps) {
  const grid = peopleGrid(people);
  if (!grid) return null;
  return (
    <ShareShell bg={bg} center title={title} subtitle={subtitle}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${grid.cols}, 1fr)`,
          gap: "14px 8px",
        }}
      >
        {grid.shown.map((a) => (
          <div
            key={a.name}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              minWidth: 0,
            }}
          >
            <Thumb
              item={{ id: a.details?.Id ?? a.name }}
              w={76}
              h={76}
              radius={38}
            />
            <div
              style={{
                ...ellipsis,
                maxWidth: "100%",
                fontSize: 12,
                fontWeight: 700,
                marginTop: 5,
              }}
            >
              {a.name}
            </div>
            <div style={{ fontSize: 11, opacity: 0.85 }}>
              {plural(a.count, "title", "titles")}
            </div>
          </div>
        ))}
      </div>
      <More n={grid.more} />
    </ShareShell>
  );
}
