import "@radix-ui/themes/styles.css";
import { ErrorBoundary } from "react-error-boundary";
import { Theme } from "@radix-ui/themes";
import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
  useLocation,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "./features/session/SessionProvider";
import { RequireSession } from "./features/session/RequireSession";
import { SessionExpiredError } from "./features/session/jellyfinClient";
import { TimeframeProvider } from "./features/timeframe/TimeframeProvider";
import { ViewAsProvider } from "./features/viewAs/ViewAsProvider";
import { HiddenItemsProvider } from "./features/hidden/HiddenItemsProvider";
import SplashPage from "./components/pages/SplashPage";
import SignInPage from "./features/session/SignInPage";
import MoviesReviewPage from "./components/pages/MoviesReviewPage";
import ShowReviewPage from "./components/pages/ShowReviewPage";
import LiveTvReviewPage from "./components/pages/LiveTvReviewPage";
import AudioReviewPage from "./components/pages/AudioReviewPage";
import BooksPage from "./components/pages/BooksPage";
import FavoriteActorsPage from "./components/pages/FavoriteActorsPage";
import FavoriteDirectorsPage from "./components/pages/FavoriteDirectorsPage";
import OldestShowPage from "./components/pages/OldestShowPage";
import OldestMoviePage from "./components/pages/OldestMoviePage";
import MusicVideoPage from "./components/pages/MusicVideoPage";
import GenreReviewPage from "./components/pages/GenreReviewPage";
import HolidayReviewPage from "./components/pages/HolidayReviewPage";
import MinutesPlayedPerDayPage from "./components/pages/MinutesPlayedPerDayPage";
import DeviceStatsPage from "./components/pages/DeviceStatsPage";
import ShowOfTheMonthPage from "./components/pages/ShowOfTheMonthPage";
import UnfinishedShowsPage from "./components/pages/UnfinishedShowsPage";
import CriticallyAcclaimedPage from "./components/pages/CriticallyAcclaimedPage";
import TopTenPage from "./components/pages/TopTenPage";
import FirstWatchedPage from "./components/pages/FirstWatchedPage";
import NewThisYearPage from "./components/pages/NewThisYearPage";
import { useEffect } from "react";
import { pageName } from "./state/story";
import ActivityCalendarPage from "./components/pages/ActivityCalendarPage";
import SummaryPage from "./components/pages/SummaryPage";
import Navigation from "./components/Navigation";
import { LoadingPage } from "./components/pages/LoadingPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      gcTime: Infinity,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      // One retry for transient failures; none once the session is gone.
      retry: (failureCount, error) =>
        !(error instanceof SessionExpiredError) && failureCount < 1,
    },
  },
});

// On every route change: scroll to the top, name the browser tab, and tell screen readers
// which page they are on.
function RouteEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
    document.title = `${pageName(pathname)} · Jellyfin Wrapped`;
  }, [pathname]);

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="route-announcement"
      className="wrapped-sr-only"
    >
      {pageName(pathname)}
    </div>
  );
}

function RootLayout() {
  return (
    <ErrorBoundary
      onError={(e) => console.error(e)}
      fallbackRender={() => (
        <div
          style={{
            minHeight: "100vh",
            display: "grid",
            placeContent: "center",
            gap: "1rem",
            textAlign: "center",
            background: "#2D00F7",
            color: "white",
            padding: "1rem",
          }}
        >
          <h1>Something went wrong</h1>
          <p>
            Your stats could not be loaded. Check your connection and try again.
          </p>
          <button onClick={() => window.location.assign("/")}>
            Start over
          </button>
        </div>
      )}
    >
      <a
        className="wrapped-skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <RouteEffects />
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <ViewAsProvider>
            <TimeframeProvider>
              <HiddenItemsProvider>
                <Theme>
                  <Navigation />
                  <Outlet />
                </Theme>
              </HiddenItemsProvider>
            </TimeframeProvider>
          </ViewAsProvider>
        </SessionProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: "/",
        element: <SplashPage />,
      },
      {
        path: "/configure",
        element: <SignInPage />,
      },
      {
        element: <RequireSession />,
        children: [
          {
            path: "/loading",
            element: <LoadingPage />,
          },
          {
            path: "/first-watched",
            element: <FirstWatchedPage />,
          },
          {
            path: "/movies",
            element: <MoviesReviewPage />,
          },
          {
            path: "/oldest-show",
            element: <OldestShowPage />,
          },
          {
            path: "/oldest-movie",
            element: <OldestMoviePage />,
          },
          {
            path: "/shows",
            element: <ShowReviewPage />,
          },
          {
            path: "/tv",
            element: <LiveTvReviewPage />,
          },
          {
            path: "/audio",
            element: <AudioReviewPage />,
          },
          {
            path: "/critically-acclaimed",
            element: <CriticallyAcclaimedPage />,
          },
          {
            path: "/new-this-year",
            element: <NewThisYearPage />,
          },
          {
            path: "/actors",
            element: <FavoriteActorsPage />,
          },
          {
            path: "/directors",
            element: <FavoriteDirectorsPage />,
          },
          {
            path: "/books",
            element: <BooksPage />,
          },
          {
            path: "/music-videos",
            element: <MusicVideoPage />,
          },
          {
            path: "/genres",
            element: <GenreReviewPage />,
          },
          {
            path: "/holidays",
            element: <HolidayReviewPage />,
          },
          {
            path: "/minutes-per-day",
            element: <MinutesPlayedPerDayPage />,
          },
          {
            path: "/show-of-the-month",
            element: <ShowOfTheMonthPage />,
          },
          {
            path: "/unfinished-shows",
            element: <UnfinishedShowsPage />,
          },
          {
            path: "/device-stats",
            element: <DeviceStatsPage />,
          },
          {
            path: "/punch-card",
            element: <ActivityCalendarPage />,
          },
          {
            path: "/summary",
            element: <SummaryPage />,
          },
          {
            path: "/TopTen",
            element: <TopTenPage />,
          },
        ],
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
