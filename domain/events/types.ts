/** Known types, plus whatever else the API sends. */
export type EventType = 'dinner' | 'drink' | 'run' | 'brunch' | (string & {});

/**
 * Wall-clock date and time in the Event's City, `YYYY-MM-DDTHH:mm`.
 * Not a UTC instant (ADR 0001). Strings of this shape sort chronologically.
 */
export type EventTime = string;

export type Event = {
  id: string;
  type: EventType;
  eventTime: EventTime;
  zone: { id: number; name: string };
  city: { id: number; name: string; timeZone: string };
  country: string;
  /** `null` when the API doesn't know how many seats are booked. */
  booked: number | null;
  /** `null` when the API sends something that isn't a seat count. */
  capacity: number | null;
  cancelled: boolean;
};

export type ParseIssue = {
  /** Position of the record in the raw response. */
  index: number;
  id?: string;
  action: 'repaired' | 'dropped' | 'warning';
  reason: string;
};

export type ParseResult = { events: Event[]; issues: ParseIssue[] };
