// @vitest-environment node
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { beforeEach, describe, expect, it } from "vitest";

// Runs public/sw.js as a browser would, with a fake Cache Storage and network.
const ORIGIN = "http://app.test";
const pathOf = (request: string | { url: string }): string =>
  new URL(typeof request === "string" ? request : request.url, ORIGIN).pathname;

class FakeCache {
  readonly entries = new Map<string, Response>();
  match(request: string | { url: string }): Promise<Response | undefined> {
    return Promise.resolve(this.entries.get(pathOf(request))?.clone());
  }
  put(request: string | { url: string }, response: Response): Promise<void> {
    this.entries.set(pathOf(request), response);
    return Promise.resolve();
  }
  delete(request: string | { url: string }): Promise<boolean> {
    return Promise.resolve(this.entries.delete(pathOf(request)));
  }
  keys(): Promise<{ url: string }[]> {
    return Promise.resolve(
      [...this.entries.keys()].map((p) => ({ url: ORIGIN + p }))
    );
  }
}

type Handler = (event: FetchLike) => void;
type FetchLike = {
  request: { url: string; method: string; mode: string };
  respondWith: (response: Promise<Response>) => void;
  waitUntil: (work: Promise<unknown>) => void;
};

let cache: FakeCache;
let network: Map<string, () => Response>;
let onFetch: Handler;

const text = (body: string, type: string) =>
  new Response(body, { headers: { "content-type": type } });

/** Sends one request through the worker and waits for everything it started. */
async function request(path: string, mode = "no-cors"): Promise<Response> {
  let response: Promise<Response> | undefined;
  const pending: Promise<unknown>[] = [];
  onFetch({
    request: { url: ORIGIN + path, method: "GET", mode },
    respondWith: (r) => {
      response = r;
    },
    waitUntil: (work) => pending.push(work),
  });
  if (!response) throw new Error(`The worker did not answer ${path}`);
  const result = await response;
  await Promise.all(pending);
  return result;
}

const offline = () => network.clear();

beforeEach(() => {
  cache = new FakeCache();
  network = new Map();
  const handlers = new Map<string, Handler>();
  runInNewContext(readFileSync("public/sw.js", "utf8"), {
    self: {
      addEventListener: (type: string, handler: Handler) =>
        handlers.set(type, handler),
      skipWaiting: () => undefined,
    },
    location: new URL(ORIGIN),
    caches: { open: () => Promise.resolve(cache) },
    fetch: (req: { url: string }) => {
      const answer = network.get(pathOf(req));
      return answer
        ? Promise.resolve(answer())
        : Promise.reject(new TypeError("offline"));
    },
    URL,
  });
  onFetch = handlers.get("fetch")!;
});

describe("runtime settings (env.js)", () => {
  const serverMode = "window.ENV = { JELLYFIN_SERVER_URL: 'http://jf:8096' };";
  const directMode =
    "window.ENV = { JELLYFIN_SERVER_URL: 'http://jf:8096', JELLYFIN_API_KEY: 'secret' };";

  it("are kept when they hold no API key, so the app still knows its server offline", async () => {
    network.set("/env.js", () => text(serverMode, "text/javascript"));
    await request("/env.js");
    offline();
    expect(await (await request("/env.js")).text()).toBe(serverMode);
  });

  it("are never kept when they hold the API key", async () => {
    network.set("/env.js", () => text(directMode, "text/javascript"));
    expect(await (await request("/env.js")).text()).toBe(directMode);
    expect(cache.entries.has("/env.js")).toBe(false);
  });

  it("drop an earlier copy once the settings gain a key", async () => {
    network.set("/env.js", () => text(serverMode, "text/javascript"));
    await request("/env.js");
    network.set("/env.js", () => text(directMode, "text/javascript"));
    await request("/env.js");
    expect(cache.entries.has("/env.js")).toBe(false);
  });
});

describe("built files", () => {
  beforeEach(async () => {
    // A release whose entry script loads another file later, and an older release's file.
    for (const [path, body] of [
      ["/assets/old-11111111.js", "old"],
      ["/assets/index-AAAAAAAA.js", 'import("./index-BBBBBBBB.js")'],
      ["/assets/index-BBBBBBBB.js", "lazy code"],
      ["/assets/index-CCCCCCCC.css", "body{}"],
    ])
      await cache.put(path, text(body, "text/javascript"));
  });

  it("are dropped once no page the worker can load uses them", async () => {
    network.set("/", () =>
      text(
        '<script src="/assets/index-AAAAAAAA.js"></script><link href="/assets/index-CCCCCCCC.css">',
        "text/html"
      )
    );
    await request("/", "navigate");
    expect([...cache.entries.keys()].sort()).toEqual([
      "/assets/index-AAAAAAAA.js",
      "/assets/index-BBBBBBBB.js", // only the entry script names it
      "/assets/index-CCCCCCCC.css",
      "/index.html",
    ]);
  });

  it("are left alone when the page is not stored (offline)", async () => {
    offline();
    await expect(request("/", "navigate")).rejects.toThrow();
    expect(cache.entries.size).toBe(4);
  });
});
