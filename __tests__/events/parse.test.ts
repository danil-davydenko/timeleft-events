import { parseEvents } from '@/domain/events';

import { paris, rawEvent } from '@/__fixtures__/events';

describe('parseEvents', () => {
  it('keeps a clean record with its city-local Event time', () => {
    const { events, issues } = parseEvents([rawEvent()]);

    expect(issues).toEqual([]);
    expect(events).toEqual([
      {
        id: 'evt_1',
        type: 'dinner',
        eventTime: '2026-12-12T19:00',
        zone: { id: 1, name: '11th' },
        city: { id: 1, name: 'Paris', timeZone: 'Europe/Paris' },
        country: 'France',
        booked: 4,
        capacity: 6,
        cancelled: false,
      },
    ]);
  });

  it('trims and lowercases the type, and reports the repair', () => {
    const { events, issues } = parseEvents([rawEvent({ type: ' DRINK ' })]);

    expect(events[0].type).toBe('drink');
    expect(issues).toEqual([
      expect.objectContaining({ index: 0, id: 'evt_1', action: 'repaired' }),
    ]);
  });

  it.each([
    ['an empty type', { type: '  ' }],
    ['a null type', { type: null }],
    ['no date', { date: null }],
    ['an unreadable date', { date: 'next friday' }],
    ['no zone', { zone: null }],
  ])('drops a record with %s and reports it', (_label, overrides) => {
    const { events, issues } = parseEvents([rawEvent(overrides)]);

    expect(events).toEqual([]);
    expect(issues).toEqual([
      expect.objectContaining({ index: 0, id: 'evt_1', action: 'dropped' }),
    ]);
  });

  it('fills a missing City from another record with the same Zone ID', () => {
    const { events, issues } = parseEvents([
      rawEvent({ id: 'evt_569', zone: { id: 26, name: 'Shoreditch', city: null } }),
      rawEvent({ id: 'evt_2', zone: { id: 26, name: 'Shoreditch', city: { id: 11, name: 'London', country: { id: 7, name: 'United Kingdom' } } } }),
    ]);

    expect(events[0]).toMatchObject({
      id: 'evt_569',
      zone: { id: 26, name: 'Shoreditch' },
      city: { name: 'London', timeZone: 'Europe/London' },
      country: 'United Kingdom',
    });
    expect(issues).toEqual([expect.objectContaining({ id: 'evt_569', action: 'repaired' })]);
  });

  it('fills an empty Zone name from another record with the same Zone ID', () => {
    const { events } = parseEvents([
      rawEvent({ id: 'evt_280', zone: { id: 5, name: '', city: paris } }),
      rawEvent({ id: 'evt_2', zone: { id: 5, name: 'Le Marais', city: paris } }),
    ]);

    expect(events[0].zone).toEqual({ id: 5, name: 'Le Marais' });
  });

  it('drops a record whose Zone cannot be placed in a City', () => {
    const { events, issues } = parseEvents([
      rawEvent({ zone: { id: 99, name: 'Nowhere', city: null } }),
    ]);

    expect(events).toEqual([]);
    expect(issues).toEqual([expect.objectContaining({ action: 'dropped' })]);
  });

  it('drops a record whose Zone has no name anywhere in the feed', () => {
    const { events } = parseEvents([rawEvent({ zone: { id: 99, name: ' ', city: paris } })]);

    expect(events).toEqual([]);
  });

  it('keeps unknown booked seats as unknown, not 0', () => {
    const { events, issues } = parseEvents([rawEvent({ booked: null })]);

    expect(events[0].booked).toBeNull();
    expect(issues).toEqual([]);
  });

  it('keeps capacity 0 and overbooked records', () => {
    const { events } = parseEvents([
      rawEvent({ id: 'evt_41', booked: 0, capacity: 0 }),
      rawEvent({ id: 'evt_87', booked: 16, capacity: 12 }),
    ]);

    expect(events.map((e) => [e.id, e.booked, e.capacity])).toEqual([
      ['evt_41', 0, 0],
      ['evt_87', 16, 12],
    ]);
  });

  it.each([['lots'], [-3], [2.5], [null]])(
    'keeps a record whose capacity %j is not a seat count, with capacity unknown',
    (capacity) => {
      const { events, issues } = parseEvents([rawEvent({ capacity })]);

      expect(events).toHaveLength(1);
      expect(events[0].capacity).toBeNull();
      expect(issues).toEqual([expect.objectContaining({ action: 'repaired' })]);
    }
  );

  it('falls back to the device time zone for an unknown City, with a warning', () => {
    const atlantis = { id: 99, name: 'Atlantis', country: { id: 99, name: 'Ocean' } };
    const { events, issues } = parseEvents([rawEvent({ zone: { id: 99, name: 'Deep', city: atlantis } })]);

    expect(events[0].city.timeZone).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);
    expect(issues).toEqual([expect.objectContaining({ action: 'warning' })]);
  });

  it('keeps the first record of a duplicate ID and reports the rest', () => {
    const { events, issues } = parseEvents([
      rawEvent({ id: 'evt_219', type: 'dinner' }),
      rawEvent({ id: 'evt_219', type: 'run' }),
    ]);

    expect(events.map((e) => [e.id, e.type])).toEqual([['evt_219', 'dinner']]);
    expect(issues).toEqual([expect.objectContaining({ index: 1, id: 'evt_219', action: 'dropped' })]);
  });

  it('keeps a valid duplicate when the first record with that ID was dropped', () => {
    const { events, issues } = parseEvents([
      rawEvent({ id: 'evt_219', date: 'not a date' }),
      rawEvent({ id: 'evt_219', type: 'run' }),
    ]);

    expect(events.map((e) => [e.id, e.type])).toEqual([['evt_219', 'run']]);
    expect(issues).toEqual([expect.objectContaining({ index: 0, id: 'evt_219', action: 'dropped' })]);
  });

  it('never throws on a bad record, and keeps the good ones around it', () => {
    const feed = [
      rawEvent({ id: 'evt_a' }),
      null,
      'evt',
      42,
      [],
      { id: 7 },
      { zone: { id: 1, city: 'Paris' } },
      rawEvent({ id: 'evt_b', zone: { id: 1, name: '11th', city: { id: 'x', name: 3 } } }),
      rawEvent({ id: 'evt_c' }),
    ];

    const { events, issues } = parseEvents(feed);

    expect(events.map((e) => e.id)).toEqual(['evt_a', 'evt_b', 'evt_c']);
    expect(issues.filter((i) => i.action === 'dropped')).toHaveLength(6);
  });

  it('returns no Events for a response that is not a list', () => {
    expect(parseEvents({ events: [] }).events).toEqual([]);
    expect(parseEvents(null).events).toEqual([]);
  });
});
