// Keeps the app itself, so that it opens without a network. Only its page and its built
// files are stored. Runtime settings, /api/ and Jellyfin requests always go to the
// network, so tokens and playback data are never kept here.
const PREFIX = "wrapped-shell-";
const CACHE = `${PREFIX}v2`; // change the number to drop what is stored
const PAGE = "/index.html";

// Nothing here depends on the page's version, so a new worker can take over at once.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
            .map((name) => caches.delete(name))
        )
      )
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname.startsWith("/assets/")) event.respondWith(cacheFirst(event));
  else if (request.mode === "navigate") event.respondWith(networkFirst(event));
});

// Built files have hashed names and never change.
async function cacheFirst(event) {
  const cache = await caches.open(CACHE);
  const stored = await cache.match(event.request);
  if (stored) return stored;
  const response = await fetch(event.request);
  // Copy before returning: a body can only be read once.
  if (response.ok) event.waitUntil(cache.put(event.request, response.clone()));
  return response;
}

// The network first, so that a new release shows at once; the stored page without one.
async function networkFirst(event) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(event.request);
    // Only a web page: opening an icon or a script directly must not replace it.
    const type = response.headers.get("content-type") ?? "";
    if (response.ok && type.startsWith("text/html"))
      event.waitUntil(cache.put(PAGE, response.clone()));
    return response;
  } catch (error) {
    const stored = await cache.match(PAGE);
    if (stored) return stored;
    throw error;
  }
}
