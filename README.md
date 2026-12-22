# Jellyfin Wrapped

A web application that generates personalized year-in-review statistics for your Jellyfin media server, inspired by Spotify Wrapped.

## ⚠️ Security Warning

**DO NOT host this application publicly on the internet when using API keys as environment variables.** The API key is embedded in the frontend JavaScript bundle and will be visible to anyone who visits your site. This could expose your Jellyfin server to unauthorized access.

**Recommended deployment options:**

- Host locally on your home network only
- Use behind a VPN or authentication proxy
- Deploy on a private network/intranet
- Consider implementing server-side API key handling for public deployments

## Features

- 📊 View your most watched movies and TV shows
- 🎵 See your most played songs and albums
- ⏱️ Track your total watching/listening time
- 📈 Get insights into your viewing habits
- 🗓️ Choose a timeframe: the last 12, 6 or 3 months, last or current month, a calendar year, or all time
- 🔒 Secure connection to your Jellyfin server
- 📱 Responsive design for mobile and desktop
- 📲 Installable as an app when served over HTTPS

## Getting Started

### Prerequisites

- A Jellyfin server (version 10.8.0 or higher) with Jellyfin's official [Playback Reporting plugin](https://github.com/jellyfin/jellyfin-plugin-playbackreporting) installed
- Admin access to your Jellyfin server to generate an API key
- Your Jellyfin server URL
- A valid Jellyfin username and password for user authentication

### Environment Variables

The application requires the following environment variables to be set:

**For Development (Vite):**

- `VITE_JELLYFIN_SERVER_URL`: The URL of your Jellyfin server (e.g., `http://192.168.1.100:8096`)
- `VITE_JELLYFIN_API_KEY`: An admin API key for accessing playback reporting data

**For Production (Docker/Runtime):**

- `JELLYFIN_SERVER_URL`: The URL of your Jellyfin server (e.g., `http://192.168.1.100:8096`)
- `JELLYFIN_API_KEY`: An admin API key for accessing playback reporting data

You can set these in a `.env` file in the project root for development:

```bash
# Copy the example file
cp .env.example .env

# Edit the .env file with your values
VITE_JELLYFIN_SERVER_URL=http://your-jellyfin-server:8096
VITE_JELLYFIN_API_KEY=your-admin-api-key-here
```

**Optional:**

- `SHARE_WATERMARK` (`VITE_SHARE_WATERMARK` for development): text to show in the footer of share images, such as your site's address. There is none by default.

#### Getting an Admin API Key

1. Log into your Jellyfin server as an administrator
2. Go to Dashboard → API Keys
3. Click "+" to create a new API key
4. Give it a name (e.g., "Jellyfin Wrapped")
5. Copy the generated API key and use it as `VITE_JELLYFIN_API_KEY` (development) or `JELLYFIN_API_KEY` (production)

**Note**: The admin API key is required because recent Jellyfin versions restrict the `user_usage_stats/submit_custom_query` endpoint to admin users only.

### Usage

1. Set up the required environment variables (see Environment Variables section above)
2. Run the application locally or deploy it to your preferred hosting platform
3. If server URL is not configured via environment variables, enter your Jellyfin server URL
4. Log in with your Jellyfin credentials
5. View your personalized media statistics!
6. Share one page as an image with its Share button, or save every page's image in one zip with **Download all images** on the Summary page
7. A Jellyfin administrator can open the menu and pick **Viewing as** to see any user's wrapped without their password, and **Download for everyone** on the Summary page saves every user's images in one zip, a folder each

## Development

This project is built with:

- React 19 + TypeScript (strict)
- Vite, TanStack Query, React Router
- Radix UI Themes, stitches, Tailwind v4
- Explicit state machines (`src/state/`, catalogued in `docs/state-machines.md`)

See [AGENTS.md](AGENTS.md) for the working agreement: architecture rules, quality gates
and the testing philosophy.

### Local Development

```bash
git clone https://github.com/johnpc/jellyfin-wrapped.git
npm install
npm run dev              # against your own Jellyfin (see Environment Variables)
```

To develop with no real server at all, run the repo's fake Jellyfin and the backend:

```bash
npm run fixtures:serve                                   # fake Jellyfin on 127.0.0.1:8196
(cd server && npm install && npm run build && \
  JELLYFIN_SERVER_URL=http://127.0.0.1:8196 JELLYFIN_API_KEY=fake-admin-key PORT=3100 npm start)
VITE_JELLYFIN_SERVER_URL=http://127.0.0.1:8196 WRAPPED_SERVER_URL=http://127.0.0.1:3100 npm run dev
# sign in as john / wrapped (full year of data) or casey / wrapped (nothing watched)
```

### Testing

```bash
npm test                 # unit tests for the state machines (vitest)
npm run e2e              # Gherkin acceptance suite on the production build (Playwright)
npm run quality          # every gate CI runs: typecheck, lint, format, tests, catalog, build, e2e
```

- **CI never touches a real Jellyfin server.** The acceptance suite runs the real app and
  the real backend against `e2e/fixtures/fake-jellyfin/`, a deterministic stand-in with its
  own small catalog, so it needs no credentials and no library content.
- **There is no such thing as a flaky test.** Every scenario runs exactly once with
  `retries: 0`. A test that passes sometimes has a race (wait on a real condition, never a
  sleep) or a real bug; either gets fixed. Never add retries, skips, quarantine lists or
  `continue-on-error` to make CI green.

## Building for Production

### Create production build

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## Building with Docker

To build with docker, run the following commands

```bash
npm run build
docker build -t jellyfin-wrapped .
docker run -p 80:80 \
  -e JELLYFIN_SERVER_URL=http://your-jellyfin-server:8096 \
  -e JELLYFIN_API_KEY=your-admin-api-key \
  jellyfin-wrapped
```

Or, via docker compose:

```bash
# Edit docker-compose.yaml to set your environment variables
# Start the service
docker compose up -d

# Stop the service
docker compose down

# Pull latest version
docker compose pull
```

Now the Jellyfin Wrapped ui is available at `http://localhost` on port 80.

### Server mode (no admin key in the browser)

By default the admin API key is injected into the page, so anyone who can open the
site can read every user's playback data. Server mode keeps the key on a backend
instead:

- The browser signs in with the user's own Jellyfin account.
- It sends that user's token to `/api/playback-report` on the backend.
- The backend asks Jellyfin who the token belongs to, copies only that user's
  rows into a throwaway in-memory database, and runs the page's SQL against it.
  A query cannot read other users' rows, and anything other than a single
  `SELECT`/`WITH` is rejected.

```bash
cp .env.server.example .env.server   # set JELLYFIN_API_KEY here
# set JELLYFIN_SERVER_URL in docker-compose.server.yaml
docker compose -f docker-compose.server.yaml up -d --build
```

Server mode is on whenever the frontend runs without `JELLYFIN_API_KEY`. Setting it
brings back the original behavior. The backend's design, security model and every setting are documented in
[`server/README.md`](server/README.md). Run its tests with `npm run server:test`.

### Signing visitors in automatically (server mode only)

For a private deployment with one viewer, such as a wall display or your own home network,
the backend can sign every visitor in with one Jellyfin account, so nobody types anything.
Set these on the **backend** (`.env.server`), never on the frontend:

- `JELLYFIN_USERNAME` and `JELLYFIN_PASSWORD` (or `JELLYFIN_PASSWORD_FILE`), or
- `JELLYFIN_AUTH_TOKEN` (or `JELLYFIN_AUTH_TOKEN_FILE`): a session token from that user.

The frontend also needs `JELLYFIN_SERVER_URL`. An admin API key can't do this: it belongs
to the whole server, not to a user.

**What this exposes:** the password stays on the backend, but every visitor is handed that
user's Jellyfin session token, so anyone who can open the site can use Jellyfin as that user
(browse and play the library, see their history, change their settings) until the session
is ended in Jellyfin's Dashboard → Devices. Only use it where every visitor is trusted, ideally a
dedicated Jellyfin user. The backend refuses to hand out an administrator's session. After
**Sign out** the form stays; reloading the page signs in again.

The Playback Reporting plugin keeps about three months of history by default.
Raise its retention if you want previous years.

### Updating Published Docker Image

```bash
docker build -t jellyfin-wrapped . --no-cache
docker tag jellyfin-wrapped:latest mrorbitman/jellyfin-wrapped:latest
docker push mrorbitman/jellyfin-wrapped:latest
```

## Contributing

Contributions are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) covers what review asks for, [TESTING.md](TESTING.md) how to test, and [AGENTS.md](AGENTS.md) the full working rules.

## Privacy

This application connects directly to your Jellyfin server and does not store any credentials or personal data on external servers. All data is processed locally in your browser. Your sign-in is kept for the open tab only, unless you tick **Remember me** on the sign-in form, which keeps the server, username and session token on that device. Your password is never saved.

## Demo Screenshots

![](https://files.jpc.io/d/rNQyo-Screenshot%202025-01-02%20at%2012.12.44%E2%80%AFAM.png)

![](https://files.jpc.io/d/rNQyo-Screenshot%202025-01-02%20at%2012.13.40%E2%80%AFAM.png)

![](https://files.jpc.io/d/rNQyo-Screenshot%202025-01-02%20at%2012.14.16%E2%80%AFAM.png)

![](https://files.jpc.io/d/rNQyo-Screenshot%202025-01-02%20at%2012.15.57%E2%80%AFAM.png)

![](https://files.jpc.io/d/rNQyo-Screenshot%202025-01-02%20at%2012.16.33%E2%80%AFAM.png)
