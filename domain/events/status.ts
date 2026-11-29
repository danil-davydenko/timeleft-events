import type { Event, EventTime } from './types';

export type Status = 'upcoming' | 'past' | 'cancelled';

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

/** What a wall clock in `timeZone` reads at the instant `now`, as an EventTime. */
export function wallClockAt(now: Date, timeZone: string): EventTime {
  const parts: Record<string, string> = {};
  for (const { type, value } of formatterFor(timeZone).formatToParts(now)) parts[type] = value;
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/**
 * `cancelled` from the API wins. Otherwise Upcoming until the Event time is reached
 * on the clock in the Event's City (ADR 0001).
 */
export function eventStatus(event: Event, now: Date): Status {
  return statusClock(now)(event);
}

/**
 * `eventStatus` for many Events at one "now": reads each City's clock once instead
 * of once per Event.
 */
export function statusClock(now: Date): (event: Event) => Status {
  const clocks = new Map<string, EventTime>();
  return (event) => {
    if (event.cancelled) return 'cancelled';
    const { timeZone } = event.city;
    let clock = clocks.get(timeZone);
    if (clock === undefined) {
      clock = wallClockAt(now, timeZone);
      clocks.set(timeZone, clock);
    }
    return event.eventTime > clock ? 'upcoming' : 'past';
  };
}
