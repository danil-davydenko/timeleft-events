# Event discovery

Status: ready-for-agent

Brief: `docs/brief.md`. Vocabulary: `GLOSSARY.md`. Decisions: `docs/adr/0001-status-from-city-local-event-time.md`. Open questions for the README: `questions.md` in this folder.

## Problem Statement

Someone using the social dining app has no way to see which **Events** are on. They can't tell what is happening in their **City**, when it happens, whether there are seats left, or how to point a friend at one. The feed behind it is large (1,200 **Events** across 14 **Cities**, 2025–2028), unsorted and partly broken: duplicate IDs, missing **Zones**, messy types, a `status` field that contradicts the date, and times labelled UTC that are really local. A naive screen would show wrong times, wrong **Statuses**, or crash on one bad record.

## Solution

One scrollable list of **Events** with search, filters, sort and a summary of **Statuses**, leading to a detail screen for each **Event** that can be shared as a **Shared link**.

- The list opens on **Upcoming** **Events**, soonest first.
- The stats bar at the top counts **Upcoming**, **Past** and **Cancelled** **Events**. Tapping a count switches the list to that **Status**.
- Every row shows the type, **Zone · City**, **Event time** and **Fill rate**.
- Bad records are repaired where possible and dropped where not, so one bad record never breaks the list.
- Times are shown exactly as the guest in that **City** would read them.

## User Stories

1. As a user, I want to browse **Events** across all **Cities** in one scrollable list, opening on **Upcoming** **Events** soonest first, so that I see what I can still join without setting anything up.
2. As a user, I want to filter by one **City** and by one or more types (dinner, drink, run, brunch), so that I only see **Events** I could actually go to.
3. As a user, I want to sort by date, **Fill rate** or seats left, with **Past** **Events** listed newest first, so that I can put the most relevant **Events** at the top.
4. As a user, I want to search by typing a type, **Zone**, **City** or country, ignoring capitals and accents, with every word I type having to match, so that "malaga run" or "krakow" finds what I mean.
5. As a user, I want to clear all search and filters in one tap, keeping my sort, so that I can start over quickly.
6. As a user, I want each row to show how full the **Event** is and how many seats are left, with clear **Full** and **Cancelled** states, so that I can tell at a glance whether it is popular and still has space.
7. As a user, I want to see the **Event time** as the local guest would read it ("Sat 12 Dec · 19:00, Paris"), so that I can plan to attend wherever I am.
8. As a user, I want a summary of **Upcoming**, **Past** and **Cancelled** counts at the top that follows my search, **City** and type filters, so that I understand availability before scrolling.
9. As a user, I want to tap a count in the summary to switch the list to that **Status**, so that the summary is also the way to look at **Past** or **Cancelled** **Events**.
10. As a user, I want to tap an **Event** to open a detail screen with its type, **Event time**, **Zone**, **City**, country, seats and **Status**, so that I can learn more before deciding to book.
11. As a user, I want to share a single **Event** from its detail screen, so that a friend can open the same **Event**.
12. As a user who got a **Shared link**, I want it to open that **Event**'s detail screen in the app directly, even if the app wasn't running, so that I don't have to search for it.
13. As a user, I want to pull to refresh the list, so that I see the latest availability. If the refresh fails, I keep my current list and get a short error message.
14. As a user, I want clear loading, empty and error-with-retry states, plus a separate "this event isn't available anymore" screen for a **Shared link** to an **Event** that no longer exists, so that I'm never staring at a blank or broken screen.

## Implementation Decisions

### Modules

- **Events domain (pure, no React).** This is the one deep module and holds nearly all the logic.
  - **Parse.** Takes the raw response (`unknown`) and returns the clean **Events** plus a list of issues (what was repaired or dropped, and why). Each record is validated on its own, so a bad record never throws.
    - Repair: trim and lowercase `type`; fill in a missing **City** or an empty **Zone** name from the **Zone** ID, using the other records.
    - Keep: `booked: null` becomes unknown seats. Capacity 0 means no **Fill rate**. Overbooked **Events** are **Full**.
    - Drop: no date, no **Zone**, a **Zone** that can't be placed in a **City**, or an empty or `null` type.
    - Duplicate IDs: keep the first record and report the rest.
    - The output has a stable ID per **Event**, and the type is a string with known values plus whatever else arrives.
  - **Event time.** The `date` string is read as a wall-clock date and time in the **Event**'s **City**, ignoring the `Z` (ADR 0001). A fixed map covers the 14 **Cities** with their time zones. An unknown **City** falls back to the device's time zone and reports a dev warning.
  - **Status.** `cancelled` from the API wins. Otherwise the **Event** is **Upcoming** or **Past** by comparing its **Event time** with "now" in that **City**. "Now" is always passed in, never read inside the module.
  - **Query.** Takes the **Events**, the query (search text, **City** or all, set of types, **Status**, sort) and "now". Returns the visible items and the stats.
    - The stats are computed after search, **City** and type, but before the **Status** filter, so choosing **Past** never zeroes the **Upcoming** count.
    - Search folds case and accents (Unicode NFD, then strip combining marks), splits on whitespace, and requires every word to be a substring of the type, **Zone**, **City** or country.
    - The **Status** filter is exclusive: every **Event** has exactly one **Status**, and the rows shown always equal the count tapped. **Cancelled** **Events** appear only under **Cancelled**, never under **Upcoming** or **Past**, whatever their date.
    - Sorts are date, **Fill rate** (highest first) and seats left (most first). For date: soonest first for **Upcoming** and **Cancelled**, newest first for **Past**. An **Event** with no **Fill rate** (unknown seats or capacity 0) goes to the end under both seat-based sorts, in either direction. An overbooked **Event** counts as 100% full with 0 seats left. Ties break on date, then on the **Event** ID, so the order is stable.
  - **Link.** Builds the **Shared link** for an **Event** ID with `Linking.createURL`, which gives `exp://…` in Expo Go and the `timeleftevents` scheme outside it. Parses an incoming link back to an **Event** ID.
  - **Formatting.** Turns an **Event time** into a label ("Sat 12 Dec · 19:00"), always shown with its **City**. The wall clock is never converted into the device's time zone. There is no relative hint like "in 3 days".
- **Events data hook.** A TanStack Query query over the single endpoint that runs the parser in `select`, so the parsed list is cached once and shared by the list and detail screens.
  - Refresh is a plain refetch with no cache-buster. The CDN ignores query strings and caches for an hour (questions.md #12).
  - A failed refetch with data already loaded keeps the data and surfaces the error separately.
  - Parse issues are logged in dev only.
- **List screen.** A search field with a 250 ms debounce, the stats bar (tappable counts), **City** and type chips, a sort menu, Clear, and pull-to-refresh.
  - The list is a FlashList: it ships in Expo Go 58, uses v2 with no `estimatedItemSize`, and has a memoized row and a stable key from the **Event** ID.
  - States: loading, full-screen error with retry (first load only), empty-with-Clear, and a short message when a refresh fails.
  - Filter state is local to the screen. Nothing is saved across launches.
- **Event detail screen.** Gets its **Event** from the shared query by the ID in the route params. With the app closed, it waits for the first fetch.
  - States: loading, error with retry (a failed fetch), and not-found (fetch succeeded, ID absent or dropped). These are separate screens.
  - It has a header Share button using the React Native Share API with the **Shared link**.
  - There is no booking action. It only shows seats left, **Full** or **Cancelled**.

### Navigation

- Remove the tabs template. The app is one Stack with the list and the event detail screen, whose route takes the **Event** ID.
- **Shared links** resolve through Expo Router's built-in linking. Only the ID is passed in params.
- The template's modal and second tab are deleted.

### Dependencies added

- `@tanstack/react-query` holds server state, as required by `CODING_STANDARDS.md`.
- `@shopify/flash-list` renders the long list. It is in Expo Go 58.
- Both are added with `npx expo install`. Nothing else is added: dates use `Intl` (wall-clock formatting, plus a time-zone lookup for "now" in each **City**), and search uses built-in string normalisation.

## Testing Decisions

- **A good test** drives the public interface with realistic inputs and checks what a user would see or the domain would decide. It never checks internal helpers, call counts, or how a component is built. Fixtures are trimmed copies of real broken records from the feed (for example `evt_219`, `" drink "`, `booked: null`, capacity 0, null **Zone**).
- **Seam 1: the events domain (most of the coverage).** Pure-function tests for:
  - **Parse and normalise:** each repair, drop and duplicate rule, plus a whole-feed test showing one bad record never throws.
  - **Status:** **Cancelled** wins. **Upcoming** and **Past** around the boundary in a time zone far from the device's (Melbourne, Los Angeles), with "now" pinned.
  - **Search:** case and accent folding, every word must match, **Zone** names that repeat across **Cities**.
  - **Filter and sort:** each sort, newest first for **Past**, unknown seats last, stable ties, **Cancelled** only under its own **Status**.
  - **Stats:** follow search, **City** and type but ignore the **Status** filter.
  - **Link parse:** build-then-parse round trip, plus malformed links.
- **Seam 2: one list-screen test with fetch mocked**, wrapped in a fresh QueryClient.
  - Renders rows and stats from a small fixture.
  - Typing a search narrows the rows.
  - Tapping a stats count switches **Status**.
  - A rejected first fetch shows the error with retry, and retry recovers.
- **Everything else is checked by hand.** The detail screen, sharing, opening a **Shared link** with the app closed, pull-to-refresh, and the failed-refresh message are checked on the simulator by the `sim-check` subagent with a checklist. Failure and slow states are forced in code before the check and reverted after. Then the user clicks through.
- **Prior art:** only the template smoke test (Jest with the jest-expo preset and `@testing-library/react-native`, tests in `__tests__/`). It is replaced along with the tabs template.
- Before calling it done, `npx tsc --noEmit`, `npm run lint` and `npm test` must pass.

## Out of Scope

- **Booking.** The brief says "before deciding to book" but defines no booking flow, payment or API. The detail screen ends at seats left, **Full** or **Cancelled** (questions.md #13).
- **"Live" status.** **Events** have no duration, so "live" would mean making one up. At about 25 **Events** a month across all **Cities** it would almost always show 0 (questions.md #3).
- **Typo-tolerant search.** Fuzzy matching ranks results by match score, which conflicts with the user's chosen sort. It also needs a tuned threshold to avoid surprise matches on short words like "run". A ranking that fights the sort is worse than no typo tolerance (questions.md #14).
- **Server-side paging and filtering.** The endpoint is one static file with no paging or query parameters, and the feed has 1,200 **Events**, which is fine to filter on the device. Paging only becomes necessary if a single **City**'s feed grows far beyond today's (questions.md #11).
- **Fresher-than-CDN refresh.** A cache-buster doesn't get past the CDN's one-hour cache. True live availability needs a backend change (questions.md #12).
- Saving filters across launches, offline storage, a map view, a **Zone** picker, and universal links or a web fallback for **Shared links**.

## Further Notes

- The detail screen is a thin view over the domain module.
- Expect the API to keep changing shape. Every assumption about the data lives in the parser and the **City** time-zone map, so a backend fix (real UTC instants, unique IDs, a stable `type` list) only touches that module and its tests.
- All open questions and data anomalies for the README are in `questions.md` next to this spec.
