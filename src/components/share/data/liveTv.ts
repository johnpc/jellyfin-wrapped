export type Channel = { channelName: string; duration: number };

// Channels, most watched first, and the time spent on all of them.
export function rankChannels(channels: readonly Channel[]): {
  ranked: Channel[];
  total: number;
} {
  const ranked = [...channels].sort((a, b) => b.duration - a.duration);
  return { ranked, total: ranked.reduce((s, c) => s + c.duration, 0) };
}
