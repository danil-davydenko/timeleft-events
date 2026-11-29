# Status comes from city-local Event time, not the API's status field

The API's `date` ends in `Z`, but dinners fall at 17:00–20:30 in every city from Melbourne to Los Angeles, so these are wall-clock times in the event's city, not UTC. The API's `status` is also missing on 7 events and contradicts the date on 17. We treat `date` as city-local time, keep a fixed map from each of the 14 cities to its IANA time zone, and work out Upcoming/Past by comparing with "now" in that zone. The API's `status` is only read for `cancelled`, which overrides the date.

## Consequences

- A city missing from the map has no reliable "now". It falls back to the device's time zone and logs a warning in dev.
- If the backend starts sending real UTC instants, both the parser and the city map have to change.
