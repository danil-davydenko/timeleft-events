# 01: Browse upcoming events

**What to build:** opening the app shows a list of **Upcoming** **Events**, soonest first. Each row shows the type, **Zone · City**, the **Event time** as the local guest reads it, and seats left or **Full**. The data is fetched, every record is validated on its own, and bad records are repaired or dropped, so the list never breaks. The user can pull to refresh. A failed first load shows an error with retry. A failed refresh keeps the list and shows a short message.

This is the thin path through every layer:
- **Navigation:** the tabs template is replaced by one Stack.
- **Data:** a TanStack Query hook runs the parser.
- **Domain:** parse and normalise, the **City** time-zone map, **Event time** and **Status**.
- **UI:** a FlashList of rows, plus the loading, error and empty states.
- **Tests:** the domain functions and one list-screen test.

See spec (`../spec.md`): user stories 1, 6, 7, 13 and 14 (all but the not-found part); the Parse, Event time, Status and Formatting decisions; and ADR 0001.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] The app opens straight on the list. There is no tab bar, and the template's second tab and modal are gone.
- [ ] The list shows only **Upcoming** **Events** (no **Past**, no **Cancelled**), soonest **Event time** first.
- [ ] Each row shows the type in lowercase with no stray spaces, **Zone · City**, a date and time label like "Sat 12 Dec · 19:00", and seats left or **Full**. There is no relative hint like "in 3 days".
- [ ] Times are city-local: scrolling to a Melbourne or Los Angeles dinner shows a time between 17:00 and 20:30, not early morning.
- [ ] No row is missing a **Zone** or **City**, and no row has an empty type.
- [ ] An **Event** with unknown seats shows seats as unknown, not 0 or NaN. An overbooked **Event** shows as **Full**.
- [ ] Pulling down on the list shows the refresh spinner, which then settles with the list still there.
- [ ] With the endpoint URL broken in code before a cold start, the app shows a full-screen error with a Retry button. After the URL is restored, tapping Retry loads the list.
- [ ] With the URL broken in code after the list has loaded, pulling to refresh keeps the current rows and shows a short error message.
- [ ] With a delay forced on the fetch, a loading state is visible before the rows appear.
- [ ] Domain tests cover each parse rule (repair, keep, drop, duplicate ID, one bad record never throws) and **Status** around the boundary in a far time zone, with "now" pinned.
- [ ] A list-screen test with fetch mocked renders rows from a fixture, and covers a rejected first fetch showing Retry and recovering.
- [ ] `npx tsc --noEmit`, `npm run lint` and `npm test` pass.
