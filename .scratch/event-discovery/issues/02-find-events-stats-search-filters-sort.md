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

**Status:** done

- [x] The stats bar shows three counts. On launch, the **Upcoming** count equals the number of rows in the list.
- [x] Tapping **Past** shows **Past** **Events**, newest first. The **Upcoming** count does not change.
- [x] Tapping **Cancelled** shows at most 4 rows, and none of those **Events** appear under **Upcoming** or **Past**.
- [x] Typing "krakow" shows only Kraków **Events**. Typing "MALAGA run" shows only runs in Málaga. The stats counts update to match.
- [x] Picking the Paris chip shows only Paris rows. Picking dinner and drink shows both types and no runs.
- [x] Sorting by **Fill rate** puts the fullest **Events** first. Sorting by seats left puts the most seats first. Either way, **Events** with unknown seats are at the end.
- [x] Clear resets search, **City**, types and **Status** to the default **Upcoming** view, and keeps the chosen sort.
- [x] A search with no matches shows an empty state with a Clear button, and tapping it brings the rows back.
- [x] Typing quickly doesn't stutter or flash the list. Search waits 250 ms after typing stops.
- [x] Domain tests cover search folding and the rule that every word must match, **Zone** names repeated across **Cities**, each sort, **Past** newest first, unknown seats last, stable ties, **Cancelled** only under its own **Status**, and stats that ignore the **Status** filter.
- [x] The list-screen test also covers typing a search to narrow the rows, and tapping a count to switch **Status**.
- [x] `npx tsc --noEmit`, `npm run lint` and `npm test` pass.

## Comments

- Done. The checklist was checked on the simulator with the `sim-check` subagent. The **Fill rate** and seat-warning rows were checked as well. Not checked on the simulator, covered by tests or not at all:
  - The committed build (b0cf2d5) was checked again from a cold start. Launch, a chip on and off, **Status** and sort all passed, with no jump. Pull to refresh left the rows in place, but the spinner was too fast to catch with no delay forced, so the spinner itself is unconfirmed on this build.
  - The failed-refresh message after this ticket's changes. It was checked in ticket 01 and is unchanged here.
  - Clear from the empty state when only a **Status** is set. That case shows no Clear by choice, because the header Clear covers it.
- Fixed after the checks:
  - **Toggling a chip off made the list jump far down.** FlashList v2 turns on `maintainVisibleContentPosition` by default. It pins the visible row, so when a filter widens, the list scrolls down to keep that row in view. It is now turned off. The simulator showed no jump with chips, search, **Status** and sort.
  - **Typing fast dropped characters.** The search field was controlled, and on iOS its value lagged behind the keystrokes. It is now uncontrolled, and Clear empties it by remounting it.
- Dropped: starting the list from the top after a search, chip, **Status** or sort change. The list keeps its scroll offset instead (without the jump). The attempts showed that:
  - On iOS the list's top is at minus the header height (automatic content inset, a translucent header).
  - `scrollTo` with a negative offset is clamped to 0 by React Native's `RCTScrollViewComponentView scrollTo:` (`node_modules/react-native/React/Fabric/Mounting/ComponentViews/ScrollView/RCTScrollViewComponentView.mm`), which clamps to the manual `contentInset`, not the automatic one. That leaves the search field under the header.
  - Padding the content by the header height instead (`contentInsetAdjustmentBehavior="never"`) makes offset 0 the top, but it hides the pull-to-refresh spinner. `progressViewOffset` on iOS shifts the spinner out of its own 60 pt frame.
  - The next step would be `scrollToOverflowEnabled` (which skips that clamp) with `scrollToOffset(-headerHeight)`. It was written but not checked on the simulator, so it is not in this commit.
- Decided while implementing:
  - The seat warning (bold amber) is for 2 or fewer seats left (`hasFewSeatsLeft`), because guests read the number, not the percentage. The bar still shows the **Fill rate**.
  - Clear keeps the sort and resets search, **City**, types and **Status** (`clearQuery`).
  - The header title is now "Events", since the list can show any **Status**.
  - Cancelled rows show "Cancelled" in red instead of seats.
  - `upcomingEvents` was replaced by `queryEvents`.
  - Sizes and radii moved into `constants/Sizes.ts`.
  - `sim-check.md` got notes on typing and inline menus.
