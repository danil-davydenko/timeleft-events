# timeleft-events

Browse, filter and share social dining **Events**. An Expo Router app (SDK 58) that runs in Expo Go.

| List | Event |
| --- | --- |
| <img src="docs/screenshots/list.png" width="300" alt="Events list with stats, search and filters" /> | <img src="docs/screenshots/event.png" width="300" alt="Event detail screen" /> |

- Spec, tickets and open questions: `.scratch/event-discovery/`.
- Vocabulary: `GLOSSARY.md`. Decisions: `docs/adr/`. Coding rules: `CODING_STANDARDS.md`.

## Run it

You need Node, Xcode with an iOS simulator, and Expo Go for SDK 58 on that simulator.

```bash
npm install
```

```bash
npx expo start
```

Press `i` in the Metro terminal to open the app in Expo Go on the iOS simulator.

Checks:

```bash
npm test
```

```bash
npm run lint
```

```bash
npx tsc --noEmit
```

### Open a Shared link on the simulator

Tap Share on an **Event** to get its link. In Expo Go it looks like `exp://127.0.0.1:8081/--/events/<id>`. To open one from the command line while Metro is running:

```bash
xcrun simctl openurl booted "exp://127.0.0.1:8081/--/events/evt_1177"
```

Try `evt_359` for an **Event** that isn't in the feed: it shows "This event isn't available anymore". Open the link while the app is running. From a fully closed app it lands on the list (see Known issues).

## Decisions and trade-offs

From `docs/adr/` and the three tickets in `.scratch/event-discovery/issues/`.

**Platform**
- **The app stays in Expo Go:** no prebuild and no development build, so a reviewer needs one command to run it. That rules out any library with native code Expo Go doesn't ship. It also means the cold-start Shared link bug couldn't be checked in a development build: we only know the launch URL is `null` in Expo Go, not that Expo Go causes it (see Known issues). Decided in 00-setup.

**Data and time**
- **Status comes from city-local Event time, not the API's `status` field** (ADR 0001). The `date` ends in `Z`, but dinners fall at 17:00–20:30 in every city from Melbourne to Los Angeles, so it is wall-clock time in the city. A fixed map gives each of the 14 cities its time zone, and Upcoming or Past is worked out against "now" in that city. The API's `status` is only trusted for `cancelled`. The trade-off: if the backend starts sending real UTC instants, the parser and the city map both have to change.
- **"Now" is the time of the last fetch**, so the list stays stable between refreshes. An **Event** that starts while the app stays open moves to Past on the next refetch, not on the minute.
- **Coming back from the background refetches** (`focusManager` wired to `AppState`). Getting the network back doesn't yet (open question 16).
- **Queries retry once**, so the error states show in about a second.
- **Capacity 0, or a capacity that isn't a seat count, keeps the record** and shows "Seats unknown". Overbooked **Events** show as **Full**.

**List**
- The tabs template is replaced by one Stack: the list and the detail screen.
- The stats bar is the **Status** filter: tapping a count shows that **Status**, and the rows always equal the count. **Cancelled** **Events** only appear under **Cancelled**.
- Search waits 250 ms after typing stops, ignores case and accents, and every word must match.
- Clear resets search, **City**, types and **Status**, and keeps the chosen sort.
- The few-seats warning (bold amber) is for 2 or fewer seats left, because guests read the number, not the percentage. The bar still shows the **Fill rate**.
- FlashList v2's `maintainVisibleContentPosition` is turned off. With it on, toggling a chip off made the list jump far down.
- The search field is uncontrolled. Controlled, it dropped characters when typing fast on iOS. Clear empties it by remounting it.
- Dropped: jumping the list back to the top after a filter change. iOS clamps the offset and leaves the search field under the header. The list keeps its offset instead, without the jump. Details in ticket 02.

**Detail and Shared links**
- The **Shared link** is `Linking.createURL('events/<id>')`, so `exp://…` in Expo Go and the `timeleftevents` scheme outside it. Only the ID goes in route params.
- Expo Router opens incoming links, but `eventIdFromLink` stays: its build-then-parse round-trip test guards the link we share.
- `unstable_settings.anchor = 'index'`, so a link opened from a closed app still has Back to the list.
- The detail screen reads the shared cache and doesn't refetch when it opens (`refetchOnMount: false`). Loading, error with Retry, and "isn't available anymore" are three separate states.
- The detail shows the **Status** for every **Event**, with **Cancelled** or **Full** as a badge. There is no booking action.
- Dates show the year when the **Event** isn't in the current year on its **City**'s clock ("Thu 25 Mar 2027 · 16:00").
- Rows push the route from a `Pressable`, not `Link asChild`, which lost the row's padding and background.
- The seats label and **Fill rate** bar live in `components/Seats.tsx`, shared by the row and the detail screen.

## What the parser fixes and drops

The feed is validated record by record in `domain/events/parse.ts`, so one bad record never breaks the list. Every repair and drop is logged in dev with the reason.

**Fixed, record kept**
- `type` with stray case or whitespace (`" DRINK "` → `drink`).
- A **Zone** with no **City** (2 zones): the **City** is filled in from another record with the same **Zone** ID.
- A **Zone** with an empty name (2 zones): the name is filled in the same way.
- `booked: null` (3 **Events**), or a capacity that isn't a seat count: seats show as unknown, never 0 or NaN.
- Capacity 0 (3 **Events**): kept, with no **Fill rate** bar.
- Overbooked (4 **Events**): kept, shown as **Full**.
- A **City** missing from the time-zone map: falls back to the device's time zone, with a warning.
- The `Z` on `date` is ignored, and the time is read as city-local.

**Dropped**
- A record that isn't an object or has no ID.
- No type, or an empty one.
- No readable date, including impossible ones like 31 February.
- No **Zone** (4 **Events**), a **Zone** with no name anywhere in the feed, or a **Zone** that can't be placed in a **City**.
- A duplicate ID: the first valid record is kept and the rest are reported. `evt_219` appears twice in the feed.
- A response that isn't a list gives an empty list.

## Testing

79 tests in 6 suites (Jest, jest-expo, `@testing-library/react-native`), in `__tests__/`.

**What**
- **The events domain, most of the coverage:** pure-function tests for the parser (each repair, drop and duplicate rule, and one bad record never throws), **Status** around the boundary in Melbourne and Los Angeles with "now" pinned and across daylight saving time, search, filters, each sort with unknown seats last and stable ties, the stats, date and seat labels, and the **Shared link** round trip with malformed links.
- **One list-screen test with fetch mocked:** rows from a fixture, a rejected first fetch with Retry recovering, the empty state, a search narrowing rows and stats, tapping a count to switch **Status**, and Clear from the empty state.

**Why**
- The risk in this app is the data and the time zones, not the UI: a wrong time zone or a dropped record is a wrong answer that looks right. That logic is all pure functions in `domain/events/`, so it is cheap to test thoroughly with real broken records from the feed as fixtures.
- One screen test checks that the wiring (TanStack Query, the parser, the list) holds together, through the public interface only.
- Everything else was checked on the simulator by the `sim-check` subagent with each ticket's checklist, with failure and slow states forced in code and then reverted. Then I clicked through it myself. The results are in each ticket's Comments.

**Next**
- A detail-screen test for its three states: loading, error with Retry, and not found.
- A test for the failed-refresh banner and pull to refresh.
- An end-to-end run of the tickets' simulator checklists, opening a Shared link from a closed app included, once that works in a development build.

## What I'd improve with more time

1. **One seat rule.** "Cancelled, then Full, then few seats left" is written three times, in `Seats.tsx`, `EventRow.tsx` and `app/events/[id].tsx`. One function returning the seat level would replace all three.
2. **Shared links from a closed app.** In Expo Go they land on the list (see Known issues). Check a development or standalone build first. If it still fails, route the launch URL ourselves.
3. **Scroll position on Back** after using search (see Known issues). The next thing to try is blurring the search field before opening the detail screen.
4. **A filter bar that stays on top.** The stats, search and chips scroll away with the list today.
5. **Dark mode.** The color tokens have dark values, but dark mode was never designed or checked on the simulator.

## Small notes from the review

- The **Status** labels are defined twice, in the detail screen and the list header.
- Font sizes are hard-coded, and `Spacing.sm + Spacing.xs` (12) repeats where a token is missing.
- The seat logic (`seatsLeft`, `fillRate`, `hasFewSeatsLeft`) sits in `format.ts` next to the date labels.
- `EventTime` is a plain string. A branded type would keep raw API dates out of the **Status** comparison.
- The City shape `{ id, name }` is repeated in three places.
- `sharedLink` doesn't URL-encode the ID. Today's IDs (`evt_N`) are safe.
- `onRefresh` has no `try/finally`. It's safe while `refetch` doesn't throw.
- The `LoadingState`/`ErrorState` component names read close to **Status**, which the glossary keeps separate.

## Open questions

The full list with our call on each is in `.scratch/event-discovery/questions.md`. The main ones:

- **Is `date` UTC or local?** It reads as city-local. We'd ask the backend for an offset or the city's time zone.
- **Is `status` authoritative?** It's missing on 7 **Events** and contradicts the date on 17. We only trust it for `cancelled`.
- **What is "live"?** **Events** have no duration, so we don't show it.
- **Duplicate IDs.** `evt_219` is two different **Events**, so a Shared link to it may open the wrong one.
- **What is `type`?** The brief says "Coffee", the data has `dinner`/`drink`/`run`/`brunch`. Is there a fixed set?
- **Is overbooking legitimate**, for example a waitlist?
- **Freshness.** The CDN caches for an hour and ignores query strings, so pull to refresh can return data up to an hour old.
- **Booking** isn't defined, so the detail screen stops at seats left.
- **Shared link format.** Production needs a real scheme or universal links with a web fallback.

## Time

This took about 6 hours instead of the suggested 3.
Planning took long, and I let bugs run too long: the scroll-to-top attempts in 02, and the two Known issues in 04.

## How I worked

One chat per task, each starting fresh from the repo:

| Chat | What it did | Commits |
| --- | --- | --- |
| 00-setup | The tabs template, coding standards, lint, tests, agent setup, the `sim-check` subagent, the local issue tracker. Decided to stay in Expo Go | `6c96e22`, `8e24ced`, `e49ebb1`, `7571516` |
| 01-plan | A look at the real data and a grill of the brief, then the glossary, ADR 0001, spec, open questions and three tickets | `3e153ec` |
| 02-ticket-01 | Browse Upcoming **Events**: data, parser, **Status**, list | `4c150ec` |
| 03-ticket-02 | Stats, search, filters and sort, then a cold-start re-check | `b0cf2d5`, `a91ed95` |
| 04-ticket-03 | Event detail and Shared links | `e9abae6` |
| 05-final | Review of the whole branch, three small fixes, this README | `e29989d` and this one |

Why this way:
- **Look at the real data and get grilled before any code**, so wrong guesses come out early (the `Z` dates, the duplicate IDs, the broken seats).
- **A spec and small tickets**, so every step can be traced from the brief to a ticket's checklist to a commit.
- **One chat per task**, for a clean context. Rules live in repo files (`CODING_STANDARDS.md`, `AGENTS.md`, `.claude/agents/`), not in a chat's memory.
- **Review against standards I adapted for this repo**: `CODING_STANDARDS.md`, checked by a standards reviewer and a spec reviewer at the end.
- The skills I used are Matt Pocock's: grill-with-docs, to-spec, to-tickets, implement with tdd, and code-review.

## Known issues

- **Back loses the list's scroll position after using search.** Search and filters are kept, but if the search field had focus, the list returns to the top. If the search field is never touched, the position is kept. The likely cause is iOS giving focus back to the search field on Back and scrolling it into view. This is not confirmed.
- **In Expo Go, a Shared link opened from a fully closed app opens the list, not the Event.** A link opened while the app is running works. On iOS, Expo Router reads the launch URL from `expo-linking`'s `getLinkingURL()`, which is `null` on a cold start in Expo Go, so the app starts at `/`. `Linking.getInitialURL()` still has the link. It hasn't been checked in a standalone build.

Details are in `.scratch/event-discovery/issues/03-event-detail-and-shared-links.md`.
