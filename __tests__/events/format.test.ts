import { formatEventTime, formatSeats, hasFewSeatsLeft, parseEvents } from '@/domain/events';
import { losAngeles, melbourne, rawEvent } from '@/__fixtures__/events';

const event = (overrides: Record<string, unknown>) => parseEvents([rawEvent(overrides)]).events[0];

describe('formatEventTime', () => {
  // 29 Nov 2026, midday in Paris.
  const now = new Date('2026-11-29T11:00:00Z');

  it('labels the wall-clock time as the local guest reads it', () => {
    expect(formatEventTime(event({ date: '2026-12-12T19:00:00Z' }), now)).toBe('Sat 12 Dec · 19:00');
  });

  it('keeps the City clock, whatever the device time zone', () => {
    const laDinner = event({ date: '2026-03-01T18:30:00Z', zone: { id: 8, name: 'Venice', city: losAngeles } });

    expect(formatEventTime(laDinner, now)).toBe('Sun 1 Mar · 18:30');
  });

  it('shows the year when the Event is not in the current year', () => {
    expect(formatEventTime(event({ date: '2027-01-09T19:00:00Z' }), now)).toBe('Sat 9 Jan 2027 · 19:00');
    expect(formatEventTime(event({ date: '2025-12-12T19:00:00Z' }), now)).toBe('Fri 12 Dec 2025 · 19:00');
  });

  it('judges the current year on the City clock', () => {
    // 31 Dec 2026 15:00 UTC is already 1 Jan 2027 in Melbourne.
    const newYearsEve = new Date('2026-12-31T15:00:00Z');
    const melbourneRun = event({ date: '2027-01-01T07:00:00Z', zone: { id: 13, name: 'Fitzroy', city: melbourne } });
    const parisDinner = event({ date: '2027-01-01T19:00:00Z' });

    expect(formatEventTime(melbourneRun, newYearsEve)).toBe('Fri 1 Jan · 07:00');
    expect(formatEventTime(parisDinner, newYearsEve)).toBe('Fri 1 Jan 2027 · 19:00');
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
