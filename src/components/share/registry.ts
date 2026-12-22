import type { ComponentType } from "react";
import type { CardProps } from "./types";
import { ActorsCard } from "./cards/ActorsCard";
import { DirectorsCard } from "./cards/DirectorsCard";
import { AudioCard } from "./cards/AudioCard";
import { BooksCard } from "./cards/BooksCard";
import { CalendarCard } from "./cards/CalendarCard";
import { CriticalCard } from "./cards/CriticalCard";
import { DeviceCard } from "./cards/DeviceCard";
import { FirstWatchedCard } from "./cards/FirstWatchedCard";
import { GenreCard } from "./cards/GenreCard";
import { HolidayCard } from "./cards/HolidayCard";
import { LiveTvCard } from "./cards/LiveTvCard";
import { MinutesCard } from "./cards/MinutesCard";
import { MoviesCard } from "./cards/MoviesCard";
import { MusicVideosCard } from "./cards/MusicVideosCard";
import { NewThisYearCard } from "./cards/NewThisYearCard";
import { OldestMovieCard } from "./cards/OldestMovieCard";
import { OldestShowCard } from "./cards/OldestShowCard";
import { ShowOfMonthCard } from "./cards/ShowOfMonthCard";
import { ShowsCard } from "./cards/ShowsCard";
import { SummaryShareCard } from "./cards/SummaryShareCard";
import { TopTenCard } from "./cards/TopTenCard";
import { UnfinishedCard } from "./cards/UnfinishedCard";

// Every story page shares a purpose-built 9:16 card (see registry.test.ts). A card with nothing to show falls back to a poster wall or the page.
export const SHARE_CARDS: Record<string, ComponentType<CardProps>> = {
  "/TopTen": TopTenCard,
  "/first-watched": FirstWatchedCard,
  "/audio": AudioCard,
  "/music-videos": MusicVideosCard,
  "/books": BooksCard,
  "/tv": LiveTvCard,
  "/critically-acclaimed": CriticalCard,
  "/oldest-movie": OldestMovieCard,
  "/oldest-show": OldestShowCard,
  "/new-this-year": NewThisYearCard,
  "/holidays": HolidayCard,
  "/minutes-per-day": MinutesCard,
  "/show-of-the-month": ShowOfMonthCard,
  "/device-stats": DeviceCard,
  "/punch-card": CalendarCard,
  "/movies": MoviesCard,
  "/shows": ShowsCard,
  "/actors": ActorsCard,
  "/directors": DirectorsCard,
  "/genres": GenreCard,
  "/unfinished-shows": UnfinishedCard,
  "/summary": SummaryShareCard,
};
