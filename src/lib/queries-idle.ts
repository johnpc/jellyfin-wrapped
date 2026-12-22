import type { QueryClient } from "@tanstack/react-query";

/** Resolves once no query is being fetched and the components reading them have been told. */
export async function queriesIdle(client: QueryClient): Promise<void> {
  if (client.isFetching() > 0)
    await new Promise<void>((resolve) => {
      const stop = client.getQueryCache().subscribe(() => {
        if (client.isFetching() > 0) return;
        stop();
        resolve();
      });
    });
  // TanStack Query tells components about new data in a task of its own; run after it.
  await new Promise((resolve) => setTimeout(resolve));
}
