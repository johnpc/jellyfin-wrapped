# State machines in Jellyfin Wrapped

Every multi-step behaviour is an explicit discriminated union with ONE owner and a
tested transition function, never a bag of booleans. Pure machines live in `src/state/`
(no React, no I/O); each has a React owner under `src/features/` or `src/hooks/`.
`scripts/check-state-machines.mjs` verifies that every owner/tests path below exists and
that each `explicit` owner carries a `@stateMachine('<name>')` marker. Add a row when you
add a machine; the gate fails otherwise.

| Machine           | States                                                                                                               | Owner                                                                                                                          | Status   | Tests                                                                        |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------- | ---------------------------------------------------------------------------- |
| Session           | signedOut(reason) → signingIn → signedIn(token) / failed(message); signedIn → signedOut(expired) on a 401            | `src/state/session.ts`, React owner `src/features/session/SessionProvider.tsx`, gate `src/features/session/RequireSession.tsx` | explicit | `src/state/session.test.ts`, `src/features/session/SessionProvider.test.tsx` |
| Prefetch progress | loading(done/total, current step) → finished(failed)                                                                 | `src/state/prefetch.ts`, read by `src/hooks/usePrefetch.ts`, shown by `src/components/pages/LoadingPage.tsx`                   | explicit | `src/state/prefetch.test.ts`                                                 |
| Timeframe         | one selected option of a fixed list; every query key carries its id                                                  | `src/state/timeframe.ts`, React owner `src/features/timeframe/TimeframeProvider.tsx`                                           | explicit | `src/state/timeframe.test.ts`                                                |
| Hidden items      | set of ids: HIDE / UNHIDE / UNHIDE_ALL, persisted                                                                    | `src/state/hiddenItems.ts`, React owner `src/features/hidden/HiddenItemsProvider.tsx`                                          | explicit | `src/state/hiddenItems.test.ts`                                              |
| Page view         | loading → error(error) / empty / ready(data), derived from one or several queries                                    | `src/state/pageView.ts`, applied by `src/hooks/usePageView.ts`                                                                 | explicit | `src/state/pageView.test.ts`                                                 |
| Story order       | the ordered list of pages; previous / next / isLast for a route; keyboard arrows and the side nav read the same list | `src/state/story.ts`, rendered by `src/components/PageContainer.tsx`, keys in `src/hooks/useStoryKeyboard.ts`                  | explicit | `src/state/story.test.ts`                                                    |
| Sign-in method    | password / token (which fields the form shows)                                                                       | `src/features/session/useSignInForm.ts`                                                                                        | guarded  | `src/features/session/SessionProvider.test.tsx`                              |
| Side nav          | closed ⇄ open                                                                                                        | `src/components/Navigation.tsx`                                                                                                | guarded  | `e2e/features/navigation.feature`                                            |
| Timeframe menu    | closed ⇄ open (click outside closes)                                                                                 | `src/components/TimeframeSelector.tsx`                                                                                         | guarded  | `e2e/features/timeframe.feature`                                             |
| Container width   | fallback(600) → measured, from a ResizeObserver                                                                      | `src/hooks/useContainerWidth.ts`                                                                                               | guarded  | `e2e/features/story.feature`                                                 |

Derived, never assigned: `isSubmitting` / `error` on the sign-in form come from the Session
state; `Previous` / `Next` come from the Story position; image URLs are a pure function of
the session's server and the item id (`src/hooks/useItemImageUrl.ts`), so there is no image
loading state of our own (Radix `Avatar` handles the fallback).
