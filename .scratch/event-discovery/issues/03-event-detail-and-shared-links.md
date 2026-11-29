# 03: Event detail and Shared links

**What to build:**
- **Detail screen:** tapping a row opens it, showing the type, **Event time** with its **City**, **Zone**, country, seats and **Fill rate**, and **Full** or **Cancelled** where it applies. There is no booking action.
- **Share:** a Share button in the header sends a **Shared link** built with `Linking.createURL`.
- **Opening a Shared link:** it opens that **Event**'s detail screen directly, including when the app was fully closed. If the fetch fails, the screen shows an error with retry. If the fetch succeeds but the ID is absent or was dropped, it shows "this event isn't available anymore", with a way back to the list. These are two different states.

See spec (`../spec.md`): user stories 10, 11, 12 and the not-found part of 14; the Link decision and the Event detail screen decision.

**Blocked by:** 02 (Find events with stats, search, filters and sort). Nothing in 02 is needed; this order just keeps the chain linear.

**Status:** ready-for-agent

- [ ] Tapping a row opens the detail screen, and its type, date, time, **Zone**, **City** and seats match that row.
- [ ] A **Cancelled** **Event** opened from the **Cancelled** count shows its **Cancelled** state. A **Full** one shows **Full**.
- [ ] Back returns to the list, with search, filters and scroll position kept.
- [ ] Tapping Share opens the system share sheet with an `exp://…` link that ends with the **Event** ID.
- [ ] Opening that link while the app is running shows that **Event**'s detail screen.
- [ ] After the app is fully closed, opening the same link launches the app straight into that **Event**'s detail screen, after a loading state.
- [ ] Opening a link for `evt_359`, which isn't in the feed, shows "this event isn't available anymore" with a way back to the list.
- [ ] With the endpoint URL broken in code, opening a link from a fully closed app shows an error with Retry, not "isn't available anymore". After the URL is restored, Retry shows the **Event**.
- [ ] Domain tests cover building then parsing a link back to the same ID, plus malformed links.
- [ ] `npx tsc --noEmit`, `npm run lint` and `npm test` pass.
