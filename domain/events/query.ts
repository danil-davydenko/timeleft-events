import { fillRate, seatsLeft } from './format';
import { statusClock, type Status } from './status';
import type { Event, EventType } from './types';

export type Sort = 'date' | 'fillRate' | 'seatsLeft';

export type EventQuery = {
  search: string;
  /** `null` for all Cities. */
  cityId: number | null;
  /** Empty for all types. */
  types: readonly EventType[];
  status: Status;
  sort: Sort;
};

export type EventStats = Record<Status, number>;

export const DEFAULT_QUERY: EventQuery = {
  search: '',
  cityId: null,
  types: [],
  status: 'upcoming',
  sort: 'date',
};

/** True when search, City or type narrows the Events. */
export function isFiltered(query: EventQuery): boolean {
  return query.search !== '' || query.cityId !== null || query.types.length > 0;
}

/** Clear: back to the default Upcoming view, keeping the chosen sort. */
export function clearQuery(query: EventQuery): EventQuery {
  return { ...DEFAULT_QUERY, sort: query.sort };
}

/** Lowercase with accents stripped: "Kraków" → "krakow". */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

const haystacks = new WeakMap<Event, string>();

function haystack(event: Event): string {
  let text = haystacks.get(event);
  if (text === undefined) {
    // One field per line, so a word can't match across two fields.
    text = fold([event.type, event.zone.name, event.city.name, event.country].join('\n'));
    haystacks.set(event, text);
  }
  return text;
}

/**
 * The rows to show and the stats bar. Stats follow search, City and type but not
 * the Status filter, so picking Past never zeroes the Upcoming count. The Status
 * filter is exclusive: Cancelled Events only show under Cancelled.
 */
export function queryEvents(
  events: readonly Event[],
  query: EventQuery,
  now: Date
): { items: Event[]; stats: EventStats } {
  const words = fold(query.search).split(/\s+/).filter(Boolean);
  const types = new Set(query.types);
  const statusOf = statusClock(now);
  const stats: EventStats = { upcoming: 0, past: 0, cancelled: 0 };
  const items: Event[] = [];

  for (const event of events) {
    if (query.cityId !== null && event.city.id !== query.cityId) continue;
    if (types.size && !types.has(event.type)) continue;
    if (words.length) {
      const text = haystack(event);
      if (!words.every((word) => text.includes(word))) continue;
    }
    const status = statusOf(event);
    stats[status] += 1;
    if (status === query.status) items.push(event);
  }

  items.sort(comparator(query));
  return { items, stats };
}

const KNOWN_TYPES: readonly EventType[] = ['dinner', 'drink', 'run', 'brunch'];

/** The Cities (by name) and types (known ones first) present in the feed, for filter chips. */
export function eventFacets(events: readonly Event[]): {
  cities: { id: number; name: string }[];
  types: EventType[];
} {
  const cities = new Map<number, string>();
  const types = new Set<EventType>();
  for (const event of events) {
    cities.set(event.city.id, event.city.name);
    types.add(event.type);
  }
  const rank = (type: EventType) => {
    const index = KNOWN_TYPES.indexOf(type);
    return index === -1 ? KNOWN_TYPES.length : index;
  };
  return {
    cities: [...cities].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name)),
    types: [...types].sort((a, b) => rank(a) - rank(b) || compare(a, b)),
  };
}

const compare = (a: string | number, b: string | number) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Date: soonest first, newest first for Past. Seat sorts: highest first, unknown
 * seats last in either direction. Ties break on date, then ID.
 */
function comparator({ sort, status }: EventQuery): (a: Event, b: Event) => number {
  const dateDirection = status === 'past' ? -1 : 1;
  const byDate = (a: Event, b: Event) =>
    dateDirection * compare(a.eventTime, b.eventTime) || compare(a.id, b.id);
  if (sort === 'date') return byDate;

  const value = sort === 'fillRate' ? fillRate : seatsLeft;
  return (a, b) => {
    const va = value(a);
    const vb = value(b);
    if (va === null || vb === null) return (va === null ? 1 : 0) - (vb === null ? 1 : 0) || byDate(a, b);
    return compare(vb, va) || byDate(a, b);
  };
}
