import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { SimpleItemDto } from "@/lib/queries";

const listMovies = vi.fn<() => Promise<SimpleItemDto[]>>();
const listShows = vi.fn<() => Promise<{ item: SimpleItemDto }[]>>();
vi.mock("@/lib/queries", async (original) => ({
  ...(await original<typeof import("@/lib/queries")>()),
  listMovies: () => listMovies(),
  listShows: () => listShows(),
}));
vi.mock("@/lib/queries/top-movies", () => ({
  listTopMovies: () => Promise.resolve([]),
}));
vi.mock("@/features/timeframe/useTimeframe", () => ({
  useTimeframeKey: () => "last-12-months",
}));

import { useFavoriteActors } from "./useFavoriteActors";
import { useFavoriteDirectors } from "./useFavoriteDirectors";
import { useTopTen } from "./useTopTen";
import { useMovies } from "./useMovies";

const film = (name: string): SimpleItemDto => ({
  id: name,
  name,
  people: [
    { Name: "Vell", Type: "Director" },
    { Name: "Quill", Type: "Actor" },
  ],
});
const movies = [film("A"), film("B")];

const setup = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
};

describe("pages built from the watched movies and shows", () => {
  afterEach(() => vi.clearAllMocks());

  it("rank people from the cached movies and shows, asking the server for nothing", async () => {
    const { client, wrapper } = setup();
    client.setQueryData(["movies", "last-12-months"], movies);
    client.setQueryData(["shows", "last-12-months"], []);

    const actors = renderHook(() => useFavoriteActors(), { wrapper });
    const directors = renderHook(() => useFavoriteDirectors(), { wrapper });
    const topTen = renderHook(() => useTopTen(), { wrapper });

    await waitFor(() => expect(directors.result.current.isSuccess).toBe(true));
    await waitFor(() => expect(actors.result.current.isSuccess).toBe(true));
    await waitFor(() => expect(topTen.result.current.isSuccess).toBe(true));
    expect(directors.result.current.data?.map((d) => d.name)).toEqual(["Vell"]);
    expect(actors.result.current.data?.map((a) => a.name)).toEqual(["Quill"]);
    expect(listMovies).not.toHaveBeenCalled();
    expect(listShows).not.toHaveBeenCalled();
  });

  it("share one request with the Movies page when nothing is cached yet", async () => {
    listMovies.mockResolvedValue(movies);
    listShows.mockResolvedValue([]);
    const { wrapper } = setup();

    renderHook(() => useMovies(), { wrapper });
    const actors = renderHook(() => useFavoriteActors(), { wrapper });
    const directors = renderHook(() => useFavoriteDirectors(), { wrapper });

    await waitFor(() => expect(directors.result.current.isSuccess).toBe(true));
    await waitFor(() => expect(actors.result.current.isSuccess).toBe(true));
    expect(listMovies).toHaveBeenCalledTimes(1);
    expect(listShows).toHaveBeenCalledTimes(1);
  });
});
