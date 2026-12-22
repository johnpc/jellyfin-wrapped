#!/usr/bin/env node
// Hermetic fake Jellyfin server for e2e runs. Stdlib only; see README.md.
//   node e2e/fixtures/fake-jellyfin/server.mjs --port 8196
import http from "node:http";
import net from "node:net";
import { ITEMS, SERVER_ID, USERS, libraryViews, toDto } from "./catalog.mjs";
import { renderPrimaryImage } from "./images.mjs";
import { runCustomQuery } from "./sql.mjs";

/** The backend's admin API key (JELLYFIN_API_KEY=fake-admin-key). Never a user. */
export const ADMIN_KEY = "fake-admin-key";
/** Always valid for john, so tests can pre-seed localStorage without logging in. */
export const STATIC_TOKEN = "tok-john-static";
const PLUGIN = {
  Name: "Playback Reporting",
  Id: "5c53438191a343cb907a35aa02eb9d2c",
  Version: "15.0.0.0",
  Description: "fake",
  CanUninstall: true,
  HasImage: false,
  Status: "Active",
};

const john = USERS[0];
/** @type {Map<string, {user: typeof john, deviceId: string}>} token -> session */
const sessions = new Map([[STATIC_TOKEN, { user: john, deviceId: "static" }]]);
let tokenSeq = 0;

const argPort = process.argv.indexOf("--port");
const PORT = Number(
  argPort > -1
    ? process.argv[argPort + 1]
    : (process.env.FAKE_JELLYFIN_PORT ?? 8196)
);
const HOST = process.env.FAKE_JELLYFIN_HOST ?? "127.0.0.1";
const VERBOSE = process.env.FAKE_JELLYFIN_VERBOSE === "1";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Authorization, Content-Type, X-Emby-Authorization, X-Emby-Token",
  "Access-Control-Max-Age": "600",
};
const send = (res, status, type, body) => {
  res.writeHead(status, {
    ...CORS,
    "Content-Type": type,
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
};
const json = (res, status, body) =>
  send(res, status, "application/json; charset=utf-8", JSON.stringify(body));
const empty = (res, status) => {
  res.writeHead(status, CORS);
  res.end();
};
const readJson = (req) =>
  new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => {
      raw += c;
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(raw || "{}"));
      } catch {
        resolve(null);
      }
    });
  });

/** Token and DeviceId from `Authorization: MediaBrowser ..., Token="..."` (also X-Emby-*). */
function credentials(req) {
  const header =
    req.headers.authorization ?? req.headers["x-emby-authorization"] ?? "";
  const pick = (key) => {
    const m = new RegExp(`${key}="([^"]*)"`).exec(String(header));
    return m ? decodeURIComponent(m[1]) : "";
  };
  const token =
    pick("Token") ||
    (typeof req.headers["x-emby-token"] === "string"
      ? req.headers["x-emby-token"]
      : "");
  return { token, deviceId: pick("DeviceId") || "unknown" };
}
const userFor = (token) => sessions.get(token)?.user ?? null;
const userDto = (u) => ({
  Id: u.Id,
  Name: u.Name,
  ServerId: SERVER_ID,
  HasPassword: true,
  Policy: {
    IsAdministrator: u.admin,
    IsDisabled: false,
    EnableAllFolders: true,
  },
});

function login(body, deviceId) {
  const user = USERS.find(
    (u) => u.Name.toLowerCase() === String(body?.Username ?? "").toLowerCase()
  );
  if (!user || body?.Pw !== user.password) return null;
  // A new login from the same device replaces that device's earlier token, as Jellyfin does.
  for (const [token, s] of sessions)
    if (token !== STATIC_TOKEN && s.user === user && s.deviceId === deviceId)
      sessions.delete(token);
  const token =
    `tok-${user.Name}-${deviceId.replace(/[^A-Za-z0-9_-]/g, "_")}-${++tokenSeq}`.slice(
      0,
      128
    );
  sessions.set(token, { user, deviceId });
  return {
    User: userDto(user),
    AccessToken: token,
    ServerId: SERVER_ID,
    SessionInfo: { DeviceId: deviceId },
  };
}

/** GET /Items: the subset of Jellyfin's filters the app uses (ids, types, parent, played, dates, sort, paging). */
function queryItems(q) {
  const list = (key) =>
    q
      .getAll(key)
      .flatMap((v) => v.split(","))
      .filter(Boolean);
  const chain = (item) => {
    const out = [];
    for (let p = item.ParentId; p; p = ITEMS.get(p)?.ParentId) out.push(p);
    return out;
  };
  let items = [...ITEMS.values()];
  const ids = list("ids"),
    types = list("includeItemTypes"),
    filters = list("filters");
  if (ids.length) items = items.filter((i) => ids.includes(i.Id));
  if (types.length) items = items.filter((i) => types.includes(i.Type));
  const parentId = q.get("parentId");
  if (parentId)
    items = items.filter((i) =>
      q.get("recursive") === "true"
        ? chain(i).includes(parentId)
        : i.ParentId === parentId
    );
  if (filters.includes("IsPlayed"))
    items = items.filter((i) => i.UserData?.Played === true);
  if (filters.includes("IsUnplayed"))
    items = items.filter((i) => i.UserData?.Played !== true);
  const minSaved = q.get("minDateLastSaved");
  if (minSaved)
    items = items.filter(
      (i) => Date.parse(i.DateCreated) >= Date.parse(minSaved)
    );
  if (list("sortBy").includes("DateCreated"))
    items.sort((a, b) => Date.parse(a.DateCreated) - Date.parse(b.DateCreated));
  else if (list("sortBy").includes("SortName"))
    items.sort((a, b) => String(a.SortName).localeCompare(String(b.SortName)));
  if (list("sortOrder").includes("Descending")) items.reverse();
  const start = Number(q.get("startIndex") ?? 0),
    limit = Number(q.get("limit") ?? items.length);
  return {
    Items: items.slice(start, start + limit).map(toDto),
    TotalRecordCount: items.length,
    StartIndex: start,
  };
}

async function handle(req, res) {
  const url = new URL(req.url ?? "/", `http://${HOST}:${PORT}`);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (VERBOSE) console.log(`${req.method} ${url.pathname}${url.search}`);
  if (req.method === "OPTIONS") return empty(res, 204);

  // Only the fake answers this, so a test run never mistakes a real server on its port for it.
  if (path === "/fake-jellyfin/ready") return json(res, 200, { fake: true });

  if (path === "/System/Info/Public")
    return json(res, 200, {
      ServerName: "fake-jellyfin",
      Version: "12.4.0",
      Id: SERVER_ID,
      StartupWizardCompleted: true,
      LocalAddress: `http://${HOST}:${PORT}`,
      ProductName: "Jellyfin Server",
    });
  const { token, deviceId } = credentials(req);
  if (path === "/Users/AuthenticateByName" && req.method === "POST") {
    const result = login(await readJson(req), deviceId);
    return result ? json(res, 200, result) : empty(res, 401);
  }

  if (
    path === "/user_usage_stats/submit_custom_query" &&
    req.method === "POST"
  ) {
    const user = userFor(token);
    if (token !== ADMIN_KEY && !user) return empty(res, 401);
    if (token !== ADMIN_KEY && !user.admin) return empty(res, 403);
    const { status, body } = runCustomQuery(await readJson(req));
    return json(res, status, body);
  }

  // Images are public in Jellyfin too: browsers load them with a bare <img src>, no token.
  const image = /^\/Items\/([0-9a-f]{32})\/Images\/Primary(\/\d+)?$/.exec(path);
  if (image) {
    const svg = ITEMS.has(image[1])
      ? renderPrimaryImage(ITEMS.get(image[1]))
      : null;
    return svg ? send(res, 200, "image/svg+xml", svg) : empty(res, 404);
  }

  const user = userFor(token);
  if (!user) return empty(res, 401);
  // Jellyfin ends the session the token belongs to; the token stops working.
  if (path === "/Sessions/Logout" && req.method === "POST") {
    sessions.delete(token);
    return empty(res, 204);
  }
  if (path === "/Users/Me") return json(res, 200, userDto(user));
  // Listing users takes an administrator, as on Jellyfin.
  if (path === "/Users")
    return user.admin ? json(res, 200, USERS.map(userDto)) : empty(res, 403);
  if (path === "/Plugins") return json(res, 200, [PLUGIN]);
  // Another user's data (?userId=) is for administrators only, as on Jellyfin.
  const subject = url.searchParams.get("userId") ?? user.Id;
  if (subject !== user.Id && !user.admin) return empty(res, 403);
  if (path === "/UserViews") {
    const items = libraryViews(subject);
    return json(res, 200, {
      Items: items,
      TotalRecordCount: items.length,
      StartIndex: 0,
    });
  }
  if (path === "/Items") return json(res, 200, queryItems(url.searchParams));

  const single = /^\/(?:Users\/[0-9a-f-]+\/)?Items\/([0-9a-f]{32})$/.exec(path);
  if (single)
    return ITEMS.has(single[1])
      ? json(res, 200, toDto(ITEMS.get(single[1])))
      : empty(res, 404);

  empty(res, 404);
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error("fake-jellyfin:", error);
    if (!res.headersSent) json(res, 500, { message: String(error) });
  });
});
/** Stop with a reason. A test run must never end up talking to some other server on our port. */
function portTaken() {
  console.error(
    `fake-jellyfin: port ${PORT} is already in use. Stop whatever holds it, or pick another port (E2E_FAKE_PORT / --port).`
  );
  process.exit(1);
}

server.on("error", (error) => {
  if (/** @type {NodeJS.ErrnoException} */ (error).code === "EADDRINUSE")
    portTaken();
  console.error(`fake-jellyfin: ${error.message}`);
  process.exit(1);
});

// Binding 127.0.0.1 succeeds even when another process holds the port on every address,
// and clients may still reach that process, so check that nothing answers first.
const probe = net.connect({ host: HOST, port: PORT });
probe.once("connect", () => {
  probe.destroy();
  portTaken();
});
probe.once("error", () =>
  server.listen(PORT, HOST, () =>
    console.log(`fake-jellyfin listening on http://${HOST}:${PORT}`)
  )
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => server.close(() => process.exit(0)));
