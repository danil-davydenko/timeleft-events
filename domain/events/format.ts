import type { Event, EventTime } from './types';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * "Sat 12 Dec · 19:00". The wall clock is shown as is, never converted to the
 * device's time zone, so always show it next to its City.
 */
export function formatEventTime(eventTime: EventTime): string {
  const [year, month, day] = eventTime.slice(0, 10).split('-').map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return `${WEEKDAYS[weekday]} ${day} ${MONTHS[month - 1]} · ${eventTime.slice(11, 16)}`;
}

/**
 * Seats still free, or `null` when unknown: booked or capacity unknown, or capacity 0
 * (the spec's "no Fill rate" case). Overbooked counts as 0.
 */
export function seatsLeft(event: Event): number | null {
  const { booked, capacity } = event;
  if (booked === null || capacity === null || capacity === 0) return null;
  return Math.max(0, capacity - booked);
}

export function formatSeats(event: Event): string {
  const left = seatsLeft(event);
  if (left === null) return 'Seats unknown';
  if (left === 0) return 'Full';
  return left === 1 ? '1 seat left' : `${left} seats left`;
}

/** "11th · Paris". Zone names repeat across Cities, so the City is always shown. */
export function formatPlace(event: Event): string {
  return `${event.zone.name} · ${event.city.name}`;
}
