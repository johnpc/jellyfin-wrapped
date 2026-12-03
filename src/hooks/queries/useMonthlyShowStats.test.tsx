import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const getMonthlyShowStats = vi.fn((firstPlay: Date | null) =>
  Promise.resolve({ firstPlay })
);
const getEarliestPlayDate = vi.fn<() => Promise<Date | null>>();
vi.mock("@/lib/queries", () => ({
  getMonthlyShowStats: (firstPlay: Date | null) =>
    getMonthlyShowStats(firstPlay),
  getEarliestPlayDate: () => getEarliestPlayDate(),
  listMovies: vi.fn(),
  listShows: vi.fn(),
}));
let timeframe = "all-time";
vi.mock("@/features/timeframe/useTimeframe", () => ({
  useTimeframeKey: () => timeframe,
}));

import { useMonthlyShowStats } from "./useMonthlyShowStats";

const firstPlay = new Date(2025, 11, 1);
const setup = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
};

describe("Show of the Month", () => {
  afterEach(() => {
    vi.clearAllMocks();
    timeframe = "all-time";
  });

  it("starts All Time at the cached first play, without looking it up again", async () => {
    const { client, wrapper } = setup();
    client.setQueryData(["earliestPlay"], firstPlay);
    const { result } = renderHook(() => useMonthlyShowStats(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMonthlyShowStats).toHaveBeenCalledWith(firstPlay);
    expect(getEarliestPlayDate).not.toHaveBeenCalled();
  });

  it("does not need the first play for any other timeframe", async () => {
    timeframe = "last-12-months";
    const { wrapper } = setup();
    const { result } = renderHook(() => useMonthlyShowStats(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMonthlyShowStats).toHaveBeenCalledWith(null);
    expect(getEarliestPlayDate).not.toHaveBeenCalled();
  });

  it("still ranks the months when the first play cannot be found", async () => {
    getEarliestPlayDate.mockRejectedValue(new Error("plugin unavailable"));
    const { wrapper } = setup();
    const { result } = renderHook(() => useMonthlyShowStats(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMonthlyShowStats).toHaveBeenCalledWith(null);
  });
});
