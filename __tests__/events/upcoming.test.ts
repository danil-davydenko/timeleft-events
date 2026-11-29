import { parseEvents, upcomingEvents } from '@/domain/events';
import { rawEvent } from '@/__fixtures__/events';

describe('upcomingEvents', () => {
  const now = new Date('2026-12-01T12:00:00Z');

  it('keeps only Upcoming Events, soonest Event time first', () => {
    const { events } = parseEvents([
      rawEvent({ id: 'later', date: '2027-01-10T19:00:00Z' }),
      rawEvent({ id: 'past', date: '2026-11-30T19:00:00Z', status: 'upcoming' }),
      rawEvent({ id: 'cancelled', date: '2026-12-05T19:00:00Z', status: 'cancelled' }),
      rawEvent({ id: 'soon', date: '2026-12-02T19:00:00Z' }),
      rawEvent({ id: 'same-time-b', date: '2026-12-20T19:00:00Z' }),
      rawEvent({ id: 'same-time-a', date: '2026-12-20T19:00:00Z' }),
    ]);

    expect(upcomingEvents(events, now).map((e) => e.id)).toEqual([
      'soon',
      'same-time-a',
      'same-time-b',
      'later',
    ]);
  });
});
