import { eventStatus } from './status';
import type { Event } from './types';

/** Upcoming Events, soonest Event time first; ties break on ID so the order is stable. */
export function upcomingEvents(events: readonly Event[], now: Date): Event[] {
  return events
    .filter((event) => eventStatus(event, now) === 'upcoming')
    .sort((a, b) => compare(a.eventTime, b.eventTime) || compare(a.id, b.id));
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
