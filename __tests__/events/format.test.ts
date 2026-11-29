import { formatEventTime, formatSeats, hasFewSeatsLeft, parseEvents } from '@/domain/events';
import { losAngeles, rawEvent } from '@/__fixtures__/events';

const event = (overrides: Record<string, unknown>) => parseEvents([rawEvent(overrides)]).events[0];

describe('formatEventTime', () => {
  it('labels the wall-clock time as the local guest reads it', () => {
    expect(formatEventTime('2026-12-12T19:00')).toBe('Sat 12 Dec · 19:00');
  });

  it('keeps the City clock, whatever the device time zone', () => {
    const laDinner = event({ date: '2026-03-01T18:30:00Z', zone: { id: 8, name: 'Venice', city: losAngeles } });

    expect(formatEventTime(laDinner.eventTime)).toBe('Sun 1 Mar · 18:30');
  });
});

describe('formatSeats', () => {
  it.each([
    [{ booked: 4, capacity: 6 }, '2 seats left'],
    [{ booked: 5, capacity: 6 }, '1 seat left'],
    [{ booked: 6, capacity: 6 }, 'Full'],
    [{ booked: 16, capacity: 12 }, 'Full'],
    [{ booked: null, capacity: 6 }, 'Seats unknown'],
    [{ booked: 0, capacity: 0 }, 'Seats unknown'],
    [{ booked: 4, capacity: 'lots' }, 'Seats unknown'],
  ])('%j → %s', (seats, label) => {
    expect(formatSeats(event(seats))).toBe(label);
  });
});

describe('hasFewSeatsLeft', () => {
  const withSeats = (booked: number | null, capacity: number) =>
    parseEvents([rawEvent({ booked, capacity })]).events[0];

  it('warns at 2 seats left or fewer, whatever the capacity', () => {
    expect(hasFewSeatsLeft(withSeats(4, 6))).toBe(true);
    expect(hasFewSeatsLeft(withSeats(59, 60))).toBe(true);
    expect(hasFewSeatsLeft(withSeats(52, 60))).toBe(false);
    expect(hasFewSeatsLeft(withSeats(3, 6))).toBe(false);
  });

  it('does not warn when Full, overbooked or seats are unknown', () => {
    expect(hasFewSeatsLeft(withSeats(6, 6))).toBe(false);
    expect(hasFewSeatsLeft(withSeats(9, 6))).toBe(false);
    expect(hasFewSeatsLeft(withSeats(null, 6))).toBe(false);
    expect(hasFewSeatsLeft(withSeats(0, 0))).toBe(false);
  });
});
