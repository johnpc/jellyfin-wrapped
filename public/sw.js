// Keeps the app itself, so that it opens without a network: its page, its built files and
// its runtime settings when they hold no API key. /api/ and Jellyfin requests always go to
// the network, so tokens, keys and playback data are never kept here.
const PREFIX = "wrapped-shell-";
const CACHE = `${PREFIX}v2`; // change the number to drop what is stored
const PAGE = "/index.html";
const SETTINGS = "/env.js";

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
  else if (url.pathname === SETTINGS) event.respondWith(settings(event));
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
      event.waitUntil(keepPage(cache, response.clone()));
    return response;
  } catch (error) {
    const stored = await cache.match(PAGE);
    if (stored) return stored;
    throw error;
  }
}

// Stores the page, then drops built files that no release it can load still uses.
async function keepPage(cache, response) {
  const page = await response.clone().text();
  await cache.put(PAGE, response);
  await pruneAssets(cache, page);
}

// A built file is kept when the page names it, or when a kept script imports it (the app
// loads some of its code later, from files only its scripts name).
async function pruneAssets(cache, page) {
  const named = (text) =>
    [...text.matchAll(/(?:\/assets\/|\.\/)([\w.-]+\.(?:js|css))/g)].map(
      (match) => `/assets/${match[1]}`
    );
  const keep = new Set();
  const queue = named(page);
  while (queue.length > 0) {
    const path = queue.pop();
    if (keep.has(path)) continue;
    keep.add(path);
    const stored = path.endsWith(".js") ? await cache.match(path) : undefined;
    if (stored) queue.push(...named(await stored.text()));
  }
  for (const request of await cache.keys()) {
    const path = new URL(request.url).pathname;
    if (path.startsWith("/assets/") && !keep.has(path))
      await cache.delete(request);
  }
}

// Runtime settings: the network first, the stored copy without one. Kept only when they
// hold no API key: in direct mode env.js carries the admin key, which is never stored.
async function settings(event) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(event.request);
    if (response.ok) {
      const text = await response.clone().text();
      event.waitUntil(
        text.includes("JELLYFIN_API_KEY")
          ? cache.delete(SETTINGS)
          : cache.put(SETTINGS, response.clone())
      );
    }
    return response;
  } catch (error) {
    const stored = await cache.match(SETTINGS);
    if (stored) return stored;
    throw error;
  }
}
