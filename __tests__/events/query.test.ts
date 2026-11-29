import { DEFAULT_QUERY, clearQuery, eventFacets, isFiltered, parseEvents, queryEvents, type EventQuery } from '@/domain/events';
import { paris, rawEvent } from '@/__fixtures__/events';

const now = new Date('2026-12-01T12:00:00Z');
const malaga = { id: 4, name: 'Málaga', country: { id: 3, name: 'Spain' } };
const madrid = { id: 3, name: 'Madrid', country: { id: 3, name: 'Spain' } };
const krakow = { id: 9, name: 'Kraków', country: { id: 6, name: 'Poland' } };

const ids = (events: readonly { id: string }[]) => events.map((e) => e.id);
const run = (raw: unknown[], query: Partial<EventQuery> = {}) =>
  queryEvents(parseEvents(raw).events, { ...DEFAULT_QUERY, ...query }, now);

describe('queryEvents search', () => {
  const feed = [
    rawEvent({ id: 'paris-dinner' }),
    rawEvent({ id: 'malaga-run', type: 'run', zone: { id: 20, name: 'Centro', city: malaga } }),
    rawEvent({ id: 'malaga-dinner', zone: { id: 20, name: 'Centro', city: malaga } }),
    rawEvent({ id: 'madrid-run', type: 'run', zone: { id: 30, name: 'Centro', city: madrid } }),
    rawEvent({ id: 'krakow-drink', type: 'drink', zone: { id: 40, name: 'Kazimierz', city: krakow } }),
  ];

  it('ignores case and accents', () => {
    expect(ids(run(feed, { search: 'krakow' }).items)).toEqual(['krakow-drink']);
    expect(ids(run(feed, { search: 'KRAKÓW' }).items)).toEqual(['krakow-drink']);
  });

  it('needs every word to match the type, Zone, City or country', () => {
    expect(ids(run(feed, { search: 'MALAGA run' }).items)).toEqual(['malaga-run']);
    expect(ids(run(feed, { search: '  spain   run ' }).items).sort()).toEqual(['madrid-run', 'malaga-run']);
    expect(run(feed, { search: 'paris run' }).items).toEqual([]);
  });

  it('matches a Zone name in every City that has it, and the City narrows it', () => {
    expect(ids(run(feed, { search: 'centro' }).items).sort()).toEqual([
      'madrid-run',
      'malaga-dinner',
      'malaga-run',
    ]);
    expect(ids(run(feed, { search: 'centro madrid' }).items)).toEqual(['madrid-run']);
  });
});

describe('queryEvents filters', () => {
  const feed = [
    rawEvent({ id: 'paris-dinner' }),
    rawEvent({ id: 'paris-drink', type: 'drink' }),
    rawEvent({ id: 'paris-run', type: 'run' }),
    rawEvent({ id: 'madrid-dinner', zone: { id: 30, name: 'Centro', city: madrid } }),
  ];

  it('keeps one City', () => {
    expect(ids(run(feed, { cityId: madrid.id }).items)).toEqual(['madrid-dinner']);
  });

  it('keeps any of the chosen types', () => {
    expect(ids(run(feed, { cityId: paris.id, types: ['dinner', 'drink'] }).items).sort()).toEqual([
      'paris-dinner',
      'paris-drink',
    ]);
  });
});

describe('queryEvents Status and stats', () => {
  const feed = [
    rawEvent({ id: 'up-later', date: '2027-01-10T19:00:00Z' }),
    rawEvent({ id: 'up-soon', date: '2026-12-02T19:00:00Z' }),
    rawEvent({ id: 'past-old', date: '2025-01-01T19:00:00Z' }),
    rawEvent({ id: 'past-recent', date: '2026-11-30T19:00:00Z', status: 'upcoming' }),
    rawEvent({ id: 'cancelled-future', date: '2026-12-05T19:00:00Z', status: 'cancelled' }),
    rawEvent({ id: 'cancelled-past', date: '2025-06-05T19:00:00Z', status: 'cancelled' }),
    rawEvent({ id: 'run-up', type: 'run', date: '2026-12-03T19:00:00Z' }),
  ];

  it('opens on Upcoming, soonest first', () => {
    expect(ids(run(feed).items)).toEqual(['up-soon', 'run-up', 'up-later']);
  });

  it('lists Past newest first', () => {
    expect(ids(run(feed, { status: 'past' }).items)).toEqual(['past-recent', 'past-old']);
  });

  it('shows Cancelled Events only under Cancelled, soonest first', () => {
    expect(ids(run(feed, { status: 'cancelled' }).items)).toEqual(['cancelled-past', 'cancelled-future']);
    const elsewhere = [...run(feed).items, ...run(feed, { status: 'past' }).items];
    expect(ids(elsewhere)).not.toContain('cancelled-future');
    expect(ids(elsewhere)).not.toContain('cancelled-past');
  });

  it('counts follow search, City and type but not the Status filter', () => {
    expect(run(feed, { status: 'past' }).stats).toEqual({ upcoming: 3, past: 2, cancelled: 2 });
    expect(run(feed, { status: 'cancelled', types: ['run'] }).stats).toEqual({
      upcoming: 1,
      past: 0,
      cancelled: 0,
    });
    expect(run(feed, { search: 'nowhere' }).stats).toEqual({ upcoming: 0, past: 0, cancelled: 0 });
  });
});

describe('queryEvents sort', () => {
  const feed = [
    rawEvent({ id: 'half', date: '2026-12-10T19:00:00Z', booked: 3, capacity: 6 }),
    rawEvent({ id: 'unknown-booked', date: '2026-12-02T19:00:00Z', booked: null }),
    rawEvent({ id: 'overbooked', date: '2026-12-20T19:00:00Z', booked: 9, capacity: 6 }),
    rawEvent({ id: 'no-capacity', date: '2026-12-03T19:00:00Z', capacity: 0 }),
    rawEvent({ id: 'big-empty', date: '2026-12-15T19:00:00Z', booked: 2, capacity: 50 }),
    rawEvent({ id: 'tie-b', date: '2026-12-08T19:00:00Z', booked: 3, capacity: 6 }),
    rawEvent({ id: 'tie-a', date: '2026-12-08T19:00:00Z', booked: 3, capacity: 6 }),
  ];

  it('puts the fullest first, overbooked as 100%, unknown seats last', () => {
    expect(ids(run(feed, { sort: 'fillRate' }).items)).toEqual([
      'overbooked',
      'tie-a',
      'tie-b',
      'half',
      'big-empty',
      'unknown-booked',
      'no-capacity',
    ]);
  });

  it('puts the most seats left first, overbooked as 0, unknown seats last', () => {
    expect(ids(run(feed, { sort: 'seatsLeft' }).items)).toEqual([
      'big-empty',
      'tie-a',
      'tie-b',
      'half',
      'overbooked',
      'unknown-booked',
      'no-capacity',
    ]);
  });

  it('keeps unknown seats last for Past too, ties newest first', () => {
    const past = [
      rawEvent({ id: 'p-unknown', date: '2026-11-20T19:00:00Z', booked: null }),
      rawEvent({ id: 'p-old', date: '2026-10-01T19:00:00Z', booked: 3, capacity: 6 }),
      rawEvent({ id: 'p-new', date: '2026-11-01T19:00:00Z', booked: 3, capacity: 6 }),
    ];
    expect(ids(run(past, { status: 'past', sort: 'fillRate' }).items)).toEqual([
      'p-new',
      'p-old',
      'p-unknown',
    ]);
  });
});

describe('eventFacets', () => {
  it('lists each City once by name, and known types first', () => {
    const { events } = parseEvents([
      rawEvent({ id: 'a', type: 'run', zone: { id: 20, name: 'Centro', city: malaga } }),
      rawEvent({ id: 'b', type: 'karaoke' }),
      rawEvent({ id: 'c', type: 'dinner', zone: { id: 30, name: 'Centro', city: madrid } }),
      rawEvent({ id: 'd', type: 'run' }),
    ]);
    expect(eventFacets(events)).toEqual({
      cities: [
        { id: madrid.id, name: 'Madrid' },
        { id: malaga.id, name: 'Málaga' },
        { id: paris.id, name: 'Paris' },
      ],
      types: ['dinner', 'run', 'karaoke'],
    });
  });
});

describe('clearQuery', () => {
  it('goes back to the default Upcoming view and keeps the sort', () => {
    const cleared = clearQuery({ search: 'paris', cityId: 1, types: ['run'], status: 'past', sort: 'seatsLeft' });
    expect(cleared).toEqual({ ...DEFAULT_QUERY, sort: 'seatsLeft' });
    expect(isFiltered(cleared)).toBe(false);
  });
});
