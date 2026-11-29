# 03: Event detail and Shared links

**What to build:**
- **Detail screen:** tapping a row opens it, showing the type, **Event time** with its **City**, **Zone**, country, seats and **Fill rate**, and **Full** or **Cancelled** where it applies. There is no booking action.
- **Share:** a Share button in the header sends a **Shared link** built with `Linking.createURL`.
- **Opening a Shared link:** it opens that **Event**'s detail screen directly, including when the app was fully closed. If the fetch fails, the screen shows an error with retry. If the fetch succeeds but the ID is absent or was dropped, it shows "this event isn't available anymore", with a way back to the list. These are two different states.

See spec (`../spec.md`): user stories 10, 11, 12 and the not-found part of 14; the Link decision and the Event detail screen decision.

**Blocked by:** 02 (Find events with stats, search, filters and sort). Nothing in 02 is needed; this order just keeps the chain linear.

**Status:** ready-for-agent

- [x] Tapping a row opens the detail screen, and its type, date, time, **Zone**, **City** and seats match that row.
- [x] A **Cancelled** **Event** opened from the **Cancelled** count shows its **Cancelled** state. A **Full** one shows **Full**.
- [ ] Back returns to the list, with search, filters and scroll position kept. *(Search and filters kept. Scroll is a known issue, see Comments.)*
- [x] Tapping Share opens the system share sheet with an `exp://…` link that ends with the **Event** ID.
- [x] Opening that link while the app is running shows that **Event**'s detail screen.
- [ ] After the app is fully closed, opening the same link launches the app straight into that **Event**'s detail screen, after a loading state. *(Known issue in Expo Go, see Comments.)*
- [x] Opening a link for `evt_359`, which isn't in the feed, shows "this event isn't available anymore" with a way back to the list.
- [ ] With the endpoint URL broken in code, opening a link from a fully closed app shows an error with Retry, not "isn't available anymore". After the URL is restored, Retry shows the **Event**. *(Not checked: a cold-start link opens the list in Expo Go, see Comments.)*
- [x] Domain tests cover building then parsing a link back to the same ID, plus malformed links.
- [x] `npx tsc --noEmit`, `npm run lint` and `npm test` pass.

## Comments

- Checked on the simulator with the `sim-check` subagent, on the build before the final layout fix: rows open the detail; a **Cancelled** **Event** shows **Cancelled** and a **Full** one shows **Full**; Share opens the share sheet with `exp://127.0.0.1:8081/--/events/evt_1177`; a link opened while the app runs shows that **Event**; `evt_359` shows "This event isn't available anymore", and Back to events returns to the list. The **Cancelled** rows now read in date order (2025, 2025, 2026, 2027).
- Not checked on the simulator: the final row and detail layouts (the user checks them by hand), and the broken-endpoint item.
- **Known issue: Back loses the list's scroll position when the search field has focus.** Search and filters are kept, and the list doesn't remount. What the checks showed:
  - With the search field never touched, Back keeps the offset exactly (y=427 before and after).
  - After typing in the search field, Back puts the list at the top (y=174 → -108), and the field shows its cursor again. The likely cause is iOS giving focus back to the field and scrolling it into view. That isn't confirmed.
  - It isn't the refetch: the detail screen used to refetch when it opened, and the list jumped the same way after that stopped (`refetchOnMount: false` on the detail screen, kept because the detail only reads the shared cache).
  - Not tried: blurring the search field before pushing the detail screen.
- **Known issue: in Expo Go, a Shared link opened from a fully closed app lands on the list, not on the Event.** A warm link works.
  - On iOS, Expo Router reads the launch URL only from `expo-linking`'s `getLinkingURL()` (`node_modules/expo-router/build/link/linking.js`, `getInitialURL`). On a cold start in Expo Go it returned `null`, while `Linking.getInitialURL()` and `Constants.experienceUrl` both had the link. With no launch URL, Expo Router opens `/`.
  - Tried: routing the initial launch through `getInitialURL()` with `redirectSystemPath` in `+native-intent`. On the simulator the cold start still opened the list, so it was removed.
  - Not checked in a standalone or development build, where `getLinkingURL()` should be set.
- Decided while implementing:
  - Dates show the year when the **Event** isn't in the current year on its **City**'s clock at fetch time ("Thu 25 Mar 2027 · 16:00"), on rows and on the detail.
  - The **Shared link** is `Linking.createURL('events/<id>')`. Incoming links are parsed by a pure `eventIdFromLink`, because `Linking.parse` depends on the running Expo Go host.
  - `unstable_settings.anchor = 'index'`, so a link opened from a closed app still has Back to the list.
  - The detail screen shows the **Status** for every **Event**, with **Cancelled** or **Full** as a badge.
  - The rows push the route from a `Pressable` instead of `Link asChild`. With `Link asChild`, the rows lost their padding and background.
  - The seats label and **Fill rate** bar moved into `components/Seats.tsx`, shared by the row and the detail screen.
  - In Expo Go, its floating gear button can sit over the header's Share button. This is only Expo Go's overlay.

