// Invented library for the fake Jellyfin server. Nothing here comes from a real server.
// Every id is a hash of the item's name, so the catalog is identical on every run.
import { createHash } from "node:crypto";
import { NOW } from "./clock.mjs";

export const SERVER_ID = "fake";
export const USERS = [
  { Id: "1".repeat(32), Name: "john", password: "wrapped", admin: true },
  { Id: "2".repeat(32), Name: "casey", password: "wrapped", admin: false },
  { Id: "3".repeat(32), Name: "empty", password: "wrapped", admin: false },
  { Id: "4".repeat(32), Name: "mia", password: "wrapped", admin: false },
];

/** The library types each user can see; anyone not listed sees them all. */
export const LIBRARY_TYPES = {
  [USERS[3].Id]: ["movies", "music"],
};
const ALL_LIBRARY_TYPES = [
  "movies",
  "tvshows",
  "music",
  "musicvideos",
  "livetv",
  "books",
];

/** The user's top-level libraries, as GET /UserViews returns them. */
export const libraryViews = (userId) =>
  (LIBRARY_TYPES[userId] ?? ALL_LIBRARY_TYPES).map((type) => ({
    Id: createHash("sha1").update(`View:${type}`).digest("hex").slice(0, 32),
    Name: type,
    ServerId: SERVER_ID,
    Type: "CollectionFolder",
    CollectionType: type,
    IsFolder: true,
  }));

/** @param {string} name */
export const id = (name) =>
  createHash("sha1").update(name).digest("hex").slice(0, 32);
const tag = (name) => createHash("md5").update(`tag:${name}`).digest("hex");
const minutes = (m) => m * 60 * 10_000_000;
const pad = (n) => String(n).padStart(2, "0");

// The library and the plays are anchored to the suite's fixed today (clock.mjs).
const now = NOW;
export const THIS_MONTH = {
  year: now.getFullYear(),
  month: now.getMonth() + 1,
};
export const TODAY = now.getDate();
const ADDED_THIS_MONTH = `${THIS_MONTH.year}-${pad(THIS_MONTH.month)}-01T10:00:00.0000000Z`;
const ADDED_LONG_AGO = "2021-05-05T09:30:00.0000000Z";
const premiere = (ymd) => (ymd ? `${ymd}T00:00:00.0000000Z` : null);

const ACTORS = [
  "Ada Quill",
  "Bram Holloway",
  "Cleo Marsh",
  "Dev Okafor",
  "Esme Lark",
  "Finn Castellan",
  "Greta Voss",
  "Hollis Pike",
  "Ines Ferreira",
  "Jonah Reyes",
];
// Credited for something other than the cast: [name, kind, movie titles].
const CREW_CREDITS = [
  ["Mara Vell", "Director", ["The Long Orbit", "Static Bloom", "Quiet Signal"]],
  ["Otto Brandt", "Writer", ["Harbor Lights", "Crossing Avenue"]],
  // An actor who also directed a film they are not in.
  ["Ada Quill", "Director", ["Harbor Lights"]],
  // Guest stars are performers too.
  ["Pia Sorel", "GuestStar", ["Midnight Freight", "Eighteen Summers"]],
];
// People are items in Jellyfin too (the actors page loads their portraits), so each gets a Person item.
const people = (idx) =>
  idx.map((i, n) => ({
    Name: ACTORS[i],
    Id: PERSONS[i].Id,
    Role: n === 0 ? "Lead" : "Supporting",
    Type: "Actor",
    PrimaryImageTag: PERSONS[i].ImageTags.Primary,
  }));
const genreItems = (genres) =>
  genres.map((g) => ({ Name: g, Id: id(`Genre:${g}`) }));
const userData = (played) => ({
  Played: played,
  PlayCount: played ? 1 : 0,
  IsFavorite: false,
  PlaybackPositionTicks: 0,
  UnplayedItemCount: 0,
});

/** @type {Map<string, Record<string, unknown>>} */
export const ITEMS = new Map();
function add(type, key, fields) {
  const Id = id(`${type}:${key}`);
  const item = {
    Id,
    Type: type,
    ServerId: SERVER_ID,
    Name: key,
    SortName: key.toLowerCase(),
    DateCreated: ADDED_LONG_AGO,
    ImageTags: { Primary: tag(Id) },
    BackdropImageTags: [],
    UserData: userData(false),
    IsFolder: false,
    MediaType: "Video",
    ...fields,
  };
  ITEMS.set(Id, item);
  return item;
}
const PERSONS = ACTORS.map((name) =>
  add("Person", name, { IsFolder: true, MediaType: null })
);
const CREW = new Map(
  CREW_CREDITS.map(([name]) => [
    name,
    PERSONS.find((p) => p.Name === name) ??
      add("Person", name, { IsFolder: true, MediaType: null }),
  ])
);
const crew = (title) =>
  CREW_CREDITS.filter(([, , titles]) => titles.includes(title)).map(
    ([name, kind]) => ({
      Name: name,
      Id: CREW.get(name).Id,
      Role: kind,
      Type: kind,
      PrimaryImageTag: CREW.get(name).ImageTags.Primary,
    })
  );

// --- Movies: [name, year, minutes, rating, genres, actors, premiere, options]
const MOVIE_ROWS = [
  [
    "The Long Orbit",
    2019,
    128,
    8.4,
    ["Science Fiction", "Drama"],
    [0, 1],
    "2019-03-14",
  ],
  ["Harbor Lights", 2015, 104, 7.1, ["Drama", "Romance"], [2, 3], "2015-09-02"],
  [
    "Midnight Freight",
    2021,
    112,
    6.8,
    ["Thriller", "Action"],
    [0, 4],
    "2021-11-19",
  ],
  [
    "The Clockmaker's Daughter",
    2010,
    135,
    8.1,
    ["Drama", "Mystery"],
    [1, 5, 9],
    "2010-06-25",
  ],
  [
    "Paper Kingdoms",
    2023,
    97,
    7.6,
    ["Animation", "Family"],
    [6, 7],
    "2023-07-07",
  ],
  [
    "Static Bloom",
    2008,
    118,
    8.7,
    ["Science Fiction", "Thriller"],
    [0, 2, 8],
    "2008-02-29",
  ],
  ["Thunder Road Revisited", 1972, 96, 7.9, ["Drama"], [5, 8], "1972-10-05"],
  ["Untitled Festival Cut", 0, 90, 6.2, ["Documentary"], [9], null],
  [
    "Winter's Lantern",
    2012,
    110,
    8.0,
    ["Family", "Fantasy"],
    [3, 6],
    "2012-12-07",
  ],
  [
    "The Hollow Orchard",
    2018,
    101,
    7.3,
    ["Horror", "Thriller"],
    [4, 7],
    "2018-10-12",
  ],
  [
    "Crossing Avenue",
    2020,
    125,
    8.9,
    ["Drama", "Romance"],
    [2, 1],
    "2020-02-14",
  ],
  [
    "Eighteen Summers",
    2024,
    143,
    7.7,
    ["Comedy", "Drama"],
    [8, 9, 3],
    "2024-05-31",
  ],
  [
    "Quiet Signal",
    2026,
    108,
    8.2,
    ["Science Fiction", "Mystery"],
    [0, 5],
    "2026-01-16",
    { DateCreated: ADDED_THIS_MONTH },
  ],
  [
    "Last Train to Marrow",
    2026,
    200,
    7.0,
    ["Action", "Adventure"],
    [4, 8],
    "2026-03-20",
    { DateCreated: ADDED_THIS_MONTH },
  ],
];
export const MOVIES = MOVIE_ROWS.map(
  ([name, year, mins, rating, genres, cast, date, extra]) =>
    add("Movie", name, {
      ProductionYear: year,
      RunTimeTicks: minutes(mins),
      CommunityRating: rating,
      Genres: genres,
      GenreItems: genreItems(genres),
      People: [...people(cast), ...crew(name)],
      PremiereDate: premiere(date),
      UserData: userData(true),
      ...extra,
    })
);

// --- Series -> Seasons -> Episodes. `played` = how many episodes (in order) are marked watched.
const EPISODE_TITLES = [
  "Arrivals",
  "Thin Ice",
  "The Long Way Round",
  "Signal Lost",
  "Cold Open",
  "Paper Trail",
  "Low Tide",
  "Night Shift",
  "Borrowed Time",
  "Fault Lines",
  "Last Light",
  "Homecoming",
];
const SERIES_ROWS = [
  {
    name: "Northbound",
    year: 2016,
    rating: 8.6,
    genres: ["Drama", "Crime"],
    cast: [0, 3],
    seasons: [4, 4],
    mins: 44,
    played: 8,
  },
  {
    name: "Kitchen Table Science",
    year: 2022,
    rating: 7.4,
    genres: ["Documentary", "Comedy"],
    cast: [6, 2],
    seasons: [8],
    mins: 24,
    played: 4,
  },
  {
    name: "The Lighthouse Shift",
    year: 2025,
    rating: 8.1,
    genres: ["Mystery", "Drama"],
    cast: [1, 4],
    seasons: [6],
    mins: 30,
    played: 1,
    added: ADDED_THIS_MONTH,
  },
];
export const SERIES = [];
/** @type {Array<Record<string, unknown> & {played: boolean}>} */
export const EPISODES = [];
for (const s of SERIES_ROWS) {
  const series = add("Series", s.name, {
    IsFolder: true,
    ProductionYear: s.year,
    CommunityRating: s.rating,
    Genres: s.genres,
    GenreItems: genreItems(s.genres),
    People: people(s.cast),
    MediaType: null,
    PremiereDate: premiere(`${s.year}-09-10`),
    DateCreated: s.added ?? ADDED_LONG_AGO,
    ChildCount: s.seasons.length,
    RecursiveItemCount: s.seasons.reduce((a, b) => a + b, 0),
  });
  SERIES.push(series);
  let n = 0;
  s.seasons.forEach((count, si) => {
    const season = add("Season", `${s.name} Season ${si + 1}`, {
      Name: `Season ${si + 1}`,
      IsFolder: true,
      ParentId: series.Id,
      SeriesId: series.Id,
      SeriesName: s.name,
      IndexNumber: si + 1,
      MediaType: null,
      ChildCount: count,
      DateCreated: series.DateCreated,
    });
    for (let e = 1; e <= count; e++, n++) {
      const played = n < s.played;
      const title = EPISODE_TITLES[n % EPISODE_TITLES.length];
      const ep = add("Episode", `${s.name} S${si + 1}E${e} ${title}`, {
        Name: title,
        ParentId: season.Id,
        SeasonId: season.Id,
        SeriesId: series.Id,
        SeriesName: s.name,
        SeasonName: season.Name,
        IndexNumber: e,
        ParentIndexNumber: si + 1,
        RunTimeTicks: minutes(s.mins + (n % 3) - 1),
        ProductionYear: s.year + si,
        PremiereDate: premiere(`${s.year + si}-09-${pad(10 + e)}`),
        Genres: s.genres,
        People: people(s.cast),
        UserData: userData(played),
        DateCreated: series.DateCreated,
      });
      EPISODES.push(Object.assign(ep, { played }));
    }
  });
}

// --- Music: two artists, two albums, eight tracks. Tracks mostly have no art of their own.
const ALBUM_ROWS = [
  {
    artist: "Marrow & Pine",
    name: "Low Tide Hymns",
    year: 2017,
    tracks: ["Harbor Bell", "Salt Lines", "Signal Fires", "Driftwood Waltz"],
  },
  {
    artist: "Sable Districts",
    name: "Neon Cartography",
    year: 2022,
    tracks: ["Grid Lights", "Undertow", "Vantablack", "Last Transit"],
  },
];
export const TRACKS = [];
for (const a of ALBUM_ROWS) {
  const artist = add("MusicArtist", a.artist, {
    IsFolder: true,
    MediaType: null,
  });
  const nameId = [{ Name: a.artist, Id: artist.Id }];
  const album = add("MusicAlbum", a.name, {
    IsFolder: true,
    MediaType: null,
    ParentId: artist.Id,
    ProductionYear: a.year,
    AlbumArtist: a.artist,
    AlbumArtists: nameId,
    ArtistItems: nameId,
    Artists: [a.artist],
    Genres: ["Indie"],
    GenreItems: genreItems(["Indie"]),
  });
  a.tracks.forEach((t, i) => {
    const own = t === "Signal Fires";
    TRACKS.push(
      add("Audio", t, {
        MediaType: "Audio",
        ParentId: album.Id,
        AlbumId: album.Id,
        Album: a.name,
        AlbumPrimaryImageTag: album.ImageTags.Primary,
        AlbumArtist: a.artist,
        AlbumArtists: nameId,
        ArtistItems: nameId,
        Artists: [a.artist],
        IndexNumber: i + 1,
        RunTimeTicks: minutes(3 + ((i * 7) % 5) / 2),
        ProductionYear: t === "Last Transit" ? 0 : a.year,
        Genres: ["Indie"],
        ImageTags: own ? { Primary: tag(`${t}-own`) } : {},
        _noImage: !own,
      })
    );
  });
}

// --- Books: one audiobook in a single file, one split into chapter files that share an
// album title and author, as Jellyfin reads them.
export const BOOKS = [];
{
  const lantern = add("AudioBook", "The Lantern Keeper", {
    MediaType: "Audio",
    Album: "The Lantern Keeper",
    AlbumArtist: "Ada Quill",
    Artists: ["Ada Quill"],
    ProductionYear: 2019,
    RunTimeTicks: minutes(7 * 60),
    Genres: ["Audiobook"],
  });
  BOOKS.push(lantern);
  const salt = add("MusicAlbum", "Salt and Starlight", {
    IsFolder: true,
    MediaType: null,
    AlbumArtist: "Rowan Vale",
    Artists: ["Rowan Vale"],
    ProductionYear: 2023,
  });
  ["Part 1", "Part 2", "Part 3"].forEach((part, i) => {
    BOOKS.push(
      add("AudioBook", `Salt and Starlight - ${part}`, {
        MediaType: "Audio",
        ParentId: salt.Id,
        AlbumId: salt.Id,
        Album: "Salt and Starlight",
        AlbumArtist: "Rowan Vale",
        Artists: ["Rowan Vale"],
        IndexNumber: i + 1,
        ProductionYear: 2023,
        RunTimeTicks: minutes(3 * 60),
        Genres: ["Audiobook"],
        ImageTags: { Primary: salt.ImageTags.Primary },
      })
    );
  });
}

export const MUSIC_VIDEOS = [
  add("MusicVideo", "Glass Parade (Official Video)", {
    ProductionYear: 2022,
    RunTimeTicks: minutes(4.5),
    Artists: ["Sable Districts"],
    Genres: ["Indie"],
  }),
  add("MusicVideo", "Undertow (Live)", {
    ProductionYear: 2023,
    RunTimeTicks: minutes(5),
    Artists: ["Sable Districts"],
    Genres: ["Indie"],
  }),
];
export const CHANNEL = add("TvChannel", "Fake News 24", {
  ChannelType: "TV",
  Number: "24",
  MediaType: "Video",
});
export const PLAYLIST = add("Playlist", "Road Trip Mix", {
  IsFolder: true,
  MediaType: "Audio",
  RunTimeTicks: minutes(40),
});

/** Public view of an item: internal flags (keys starting with "_") are dropped. */
export const toDto = (item) =>
  Object.fromEntries(
    Object.entries(item).filter(([k]) => !k.startsWith("_") && k !== "played")
  );
