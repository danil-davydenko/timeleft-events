# Open questions and ambiguities

Questions the brief and the data leave open, with the call we made for now. These go into the README.

## Data contract

1. **Are `date` values UTC or local?** They end in `Z`, but dinners fall at 17:00–20:30 in every city from Melbourne to Los Angeles, so they read as wall-clock times in the city. We treat them as city-local and work out "now" per city (ADR 0001). Ask the backend to send an offset or the city's time zone.
2. **Is `status` authoritative?** It is missing on 7 events and contradicts the date on 17. We work out Upcoming/Past from the date and only trust the field for `cancelled`.
3. **What is "live"?** The brief lists it, but the data never has it and events have no duration. We don't show it. Showing it needs a duration or an end time per event.
4. **`cancelled` isn't in the brief.** We show it as its own status and stats count, and it can't be booked.
5. **Duplicate IDs.** `evt_219` is two different events, and `evt_359` is missing. We keep the first record per ID and log the rest. A shared link to `evt_219` may open the wrong event until the backend fixes it.
6. **What is `type`?** The brief's example is `"Coffee"` but the data has `dinner`/`drink`/`run`, with stray case and whitespace, plus 2 × `brunch`. Is there a fixed set? We trim, lowercase, and accept any non-empty value.
7. **Broken capacity data.** 4 events are overbooked (we show them as Full), 3 have capacity 0 (no fill bar), and 3 have `booked: null` (we show seats as unknown). Is overbooking legitimate, for example a waitlist?
8. **Missing location.** 4 events have no zone and 2 zones have no city. We fill in the city from the zone ID where we can and drop the event where we can't. 2 zones have an empty name, which we fill in from the zone ID.
9. **Zone names repeat across cities** ("Soho" in London and Málaga, "Centro" in Málaga and Manaus). We always show zones as "Zone · City".
10. **No title, description, price or address** for any event, so the detail screen only has type, Event time, zone, city and seats to show.

## Scale and freshness

11. **How big does the feed get?** The brief says the number of events varies by city and week, with some cities over 1,000. Today's feed has 1,200 events in total across 2025–2028, all in one unpaginated array, and Paris is the largest city with 462. We filter on the device. If a single city's feed grows much larger, we'd need server-side paging and filtering by city and date.
12. **Refresh doesn't fetch fresher data within an hour.** The CDN sends `max-age=3600` and ignores query strings: on 2026-11-29 a `?t=` cache-buster returned the same `age` and `etag` as a plain request. Pull-to-refresh refetches, but can return a copy up to an hour old. Showing "latest availability" for real needs a no-cache endpoint or a separate availability API.

## Product

13. **Booking.** "Learn more before deciding to book" assumes a booking step that the brief doesn't define. The detail screen stops at seats left, Full or Cancelled.
14. **Search tolerance.** We ignore case and accents but not typos. A typo-tolerant search would rank results by match score, which conflicts with the user's chosen sort. That needs a product call.
15. **Shared link format.** The link comes from `Linking.createURL`, which gives an `exp://` URL in Expo Go. A production build needs a real scheme or universal links with a web fallback for people who don't have the app.

## Resilience

16. **No refetch on reconnect.** Coming back to the app from the background refetches the list (TanStack Query's `focusManager` is wired to `AppState`), so "now" and seat counts move forward. Getting the network back does not: in React Native TanStack Query can't see connectivity unless `onlineManager` is wired up, which needs `expo-network`. Until then, a user who was offline pulls to refresh.
