# 02: Find events with stats, search, filters and sort

**What to build:**
- **Stats bar:** a bar at the top counts **Upcoming**, **Past** and **Cancelled** **Events** and follows the current search, **City** and type. Tapping a count switches the list to that **Status**. There is no separate status picker.
- **Search:** ignores case and accents, and every word typed must match the type, **Zone**, **City** or country.
- **Filters:**
  - **City** chips allow one choice.
  - Type chips allow several.
  - A sort menu offers date, **Fill rate** and seats left.
  - Clear resets everything except the sort.
- **Empty state:** when nothing matches, the list says so and offers Clear.

See spec (`../spec.md`): user stories 2, 3, 4, 5, 8 and 9, and the Query decision. That decision covers the exclusive **Status** filter, the sort directions, unknown seats last, and stats that ignore the **Status** filter.

**Blocked by:** 01 (Browse upcoming events).

**Status:** ready-for-agent

- [ ] The stats bar shows three counts. On launch, the **Upcoming** count equals the number of rows in the list.
- [ ] Tapping **Past** shows **Past** **Events**, newest first. The **Upcoming** count does not change.
- [ ] Tapping **Cancelled** shows at most 4 rows, and none of those **Events** appear under **Upcoming** or **Past**.
- [ ] Typing "krakow" shows only Kraków **Events**. Typing "MALAGA run" shows only runs in Málaga. The stats counts update to match.
- [ ] Picking the Paris chip shows only Paris rows. Picking dinner and drink shows both types and no runs.
- [ ] Sorting by **Fill rate** puts the fullest **Events** first. Sorting by seats left puts the most seats first. Either way, **Events** with unknown seats are at the end.
- [ ] Clear resets search, **City**, types and **Status** to the default **Upcoming** view, and keeps the chosen sort.
- [ ] A search with no matches shows an empty state with a Clear button, and tapping it brings the rows back.
- [ ] Typing quickly doesn't stutter or flash the list. Search waits 250 ms after typing stops.
- [ ] Domain tests cover search folding and the rule that every word must match, **Zone** names repeated across **Cities**, each sort, **Past** newest first, unknown seats last, stable ties, **Cancelled** only under its own **Status**, and stats that ignore the **Status** filter.
- [ ] The list-screen test also covers typing a search to narrow the rows, and tapping a count to switch **Status**.
- [ ] `npx tsc --noEmit`, `npm run lint` and `npm test` pass.
