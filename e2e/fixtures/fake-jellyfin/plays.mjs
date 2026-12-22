// PlaybackActivity rows (the Playback Reporting plugin's table) for the fake server.
// All timing is arithmetic on the row index, so the same rows come out on every run;
// only the anchor month moves with the calendar.
import {
  BOOKS,
  CHANNEL,
  EPISODES,
  MOVIES,
  MUSIC_VIDEOS,
  PLAYLIST,
  THIS_MONTH,
  TODAY,
  TRACKS,
  USERS,
} from "./catalog.mjs";

export const COLUMNS = [
  "DateCreated",
  "UserId",
  "ItemId",
  "ItemType",
  "ItemName",
  "PlaybackMethod",
  "ClientName",
  "DeviceName",
  "PlayDuration",
];
export const SCHEMA = COLUMNS.map((name) => [
  name,
  name === "PlayDuration"
    ? "INT"
    : name === "DateCreated"
      ? "DATETIME"
      : "TEXT",
]);

const JOHN = USERS[0].Id;
/** [ClientName, DeviceName] */
const DEVICES = [
  ["Jellyfin Android TV", "SHIELD"],
  ["Jellyfin Web", "Living Room TV"],
  ["Swiftfin", "iPhone"],
];
const METHODS = ["DirectPlay", "DirectStream", "Transcode"];
const pad = (n) => String(n).padStart(2, "0");
const seconds = (item) => Math.round((item.RunTimeTicks ?? 0) / 10_000_000);

/** Months covered: index 0 is eleven months ago, index 11 is the current month. */
const MONTHS = Array.from({ length: 12 }, (_, i) => {
  const d = new Date(THIS_MONTH.year, THIS_MONTH.month - 1 - (11 - i), 1);
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
});
const daysIn = ({ year, month }) => new Date(year, month, 0).getDate();

/** "yyyy-MM-dd HH:mm:ss" for a day in one of the covered months. The current month never reaches past today. */
function stamp(monthIdx, day, hour, minute = 0) {
  const m = MONTHS[monthIdx];
  const last = monthIdx === 11 ? Math.min(TODAY, daysIn(m)) : daysIn(m);
  return `${m.year}-${pad(m.month)}-${pad(Math.min(day, last))} ${pad(hour)}:${pad(minute)}:00`;
}

/** The most recent occurrence of a month/day that is already in the past (same rule as the app's holiday page). */
function lastHoliday(month, day, hour) {
  const today = new Date(THIS_MONTH.year, THIS_MONTH.month - 1, TODAY);
  const thisYear = new Date(THIS_MONTH.year, month - 1, day);
  const year = today > thisYear ? THIS_MONTH.year : THIS_MONTH.year - 1;
  return `${year}-${pad(month)}-${pad(day)} ${pad(hour)}:00:00`;
}

/** @type {string[][]} rows without ROWID */
const rows = [];
function play(when, item, deviceIdx, duration, methodIdx = 0, override = {}) {
  const [client, device] = DEVICES[deviceIdx % DEVICES.length];
  rows.push([
    when,
    override.userId ?? JOHN,
    override.itemId ?? item.Id,
    override.type ?? item.Type,
    override.name ?? item.Name,
    METHODS[methodIdx % METHODS.length],
    client,
    device,
    String(duration),
  ]);
}

// Movies: one play each, spread over the year; the last two were added this month.
MOVIES.forEach((movie, i) => {
  const month = i >= 12 ? 11 : (i * 5) % 12;
  play(
    stamp(month, 3 + ((i * 7) % 25), (18 + i * 3) % 24, (i * 17) % 60),
    movie,
    i,
    seconds(movie) - 300 * (i % 3),
    i
  );
});
// "Harbor Lights" (104 min) watched twice, both times reported longer than its runtime.
play(stamp(2, 14, 21, 5), MOVIES[1], 1, 7000, 0);
play(stamp(8, 27, 20, 40), MOVIES[1], 0, 7300, 2);
// Holiday viewing on the dates the app's holiday page asks for.
play(lastHoliday(12, 24, 20), MOVIES[8], 1, seconds(MOVIES[8]));
play(lastHoliday(12, 25, 19), MOVIES[8], 0, seconds(MOVIES[8]) - 60);
play(lastHoliday(10, 31, 22), MOVIES[9], 0, seconds(MOVIES[9]));
play(lastHoliday(2, 14, 21), MOVIES[10], 2, seconds(MOVIES[10]));

// Episodes: Northbound (8 played) across the first half of the year, Kitchen Table Science (4 played)
// in the autumn, The Lighthouse Shift (1 played) this month. One unfinished play of an unplayed episode.
const played = EPISODES.filter((ep) => ep.played);
played.forEach((ep, i) => {
  const series = ep.SeriesName;
  const month =
    series === "Northbound"
      ? Math.floor((i * 6) / 8)
      : series === "Kitchen Table Science"
        ? 6 + (i % 4)
        : 11;
  play(
    stamp(month, 2 + ((i * 5) % 26), 19 + (i % 3), (i * 23) % 60),
    ep,
    i % 3,
    seconds(ep) - 30 * (i % 4),
    i % 3
  );
  if (i % 4 === 0)
    play(
      stamp(month, 9 + ((i * 3) % 18), 22, 15),
      ep,
      (i + 1) % 3,
      seconds(ep),
      1
    );
});
const abandoned = EPISODES.find(
  (ep) => ep.SeriesName === "Kitchen Table Science" && !ep.played
);
play(stamp(10, 11, 23, 30), abandoned, 2, 95, 2);
// The deleted-episode case is covered by the deleted movie below.

// Audio: 60 plays weighted towards a few favourites so the most-played ranking is meaningful.
const TRACK_ORDER = [
  0, 0, 0, 2, 2, 5, 5, 5, 1, 4, 0, 2, 6, 3, 7, 5, 1, 0, 2, 4,
];
for (let k = 0; k < 60; k++) {
  const track = TRACKS[TRACK_ORDER[k % TRACK_ORDER.length]];
  play(
    stamp((k * 5) % 12, 1 + ((k * 11) % 28), (6 + k * 7) % 24, (k * 13) % 60),
    track,
    (k + 1) % 3,
    seconds(track),
    0
  );
}

// Books: The Lantern Keeper once (2 h), Salt and Starlight part by part (3 x 2.5 h).
play(stamp(3, 9, 21, 15), BOOKS[0], 2, 2 * 3600);
for (let i = 1; i <= 3; i++)
  play(stamp(7, 10 + i * 3, 22, 5), BOOKS[i], 2, 150 * 60);

// Music videos, live TV, a playlist.
play(stamp(4, 18, 17, 10), MUSIC_VIDEOS[0], 1, seconds(MUSIC_VIDEOS[0]));
play(stamp(9, 5, 16, 45), MUSIC_VIDEOS[1], 1, seconds(MUSIC_VIDEOS[1]));
play(stamp(11, 2, 12, 0), MUSIC_VIDEOS[0], 2, 120);
for (let k = 0; k < 6; k++)
  play(
    stamp((k * 2 + 1) % 12, 6 + k * 4, 7 + (k % 2) * 12, 30),
    CHANNEL,
    0,
    1800 + 900 * k,
    1
  );
play(stamp(7, 22, 8, 0), PLAYLIST, 2, 2400);

// Rows that must not break anything: a negative duration and an item the library no longer has.
play(stamp(5, 8, 23, 59), MOVIES[0], 0, -120, 0);
play(stamp(6, 15, 20, 0), MOVIES[0], 1, 3600, 0, {
  itemId: "deadbeef".repeat(4),
  name: "Deleted Movie",
  type: "Movie",
});

// Mia only has movie and music libraries, so she has watched movies and nothing else.
const MIA = USERS[3].Id;
for (const row of [...rows])
  if (row[1] === JOHN && row[3] === "Movie" && Number(row[8]) > 0)
    rows.push([...row.slice(0, 1), MIA, ...row.slice(2)]);

rows.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
/** Full table: [ROWID, ...COLUMNS], ordered by ROWID. */
export const TABLE = rows.map((r, i) => [String(i + 1), ...r]);

/** Rows for one user, each as [ROWID, ...columns]. Only john and mia have any. */
export const rowsFor = (userId) => TABLE.filter((r) => r[2] === userId);

/** When John's earliest play happened, "yyyy-MM-dd HH:mm:ss". */
export const FIRST_PLAY = rowsFor(JOHN)
  .map((r) => r[1])
  .sort()[0];
