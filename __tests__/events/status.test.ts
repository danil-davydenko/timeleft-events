import { eventStatus, parseEvents } from '@/domain/events';
import { losAngeles, melbourne, rawEvent } from '@/__fixtures__/events';

function eventIn(city: typeof melbourne, date: string, status = 'upcoming') {
  return parseEvents([rawEvent({ date, status, zone: { id: city.id, name: 'Centre', city } })]).events[0];
}

describe('eventStatus', () => {
  // Melbourne is UTC+11 in December: 19:00 there is 08:00 UTC.
  const melbourneDinner = eventIn(melbourne, '2026-12-12T19:00:00Z');

  it('is Upcoming one minute before the Event time in its City', () => {
    expect(eventStatus(melbourneDinner, new Date('2026-12-12T07:59:00Z'))).toBe('upcoming');
  });

  it('is Past from the Event time in its City', () => {
    expect(eventStatus(melbourneDinner, new Date('2026-12-12T08:00:00Z'))).toBe('past');
  });

  it("doesn't read the date as UTC", () => {
    // 10:00 UTC on the 12th is already 21:00 in Melbourne, two hours after the dinner,
    // even though it is before 19:00 UTC.
    expect(eventStatus(melbourneDinner, new Date('2026-12-12T10:00:00Z'))).toBe('past');
  });

  it('judges a Los Angeles Event against Los Angeles time', () => {
    // Los Angeles is UTC−8 in December: 19:00 there is 03:00 UTC the next day.
    const dinner = eventIn(losAngeles, '2026-12-12T19:00:00Z');

    expect(eventStatus(dinner, new Date('2026-12-13T02:59:00Z'))).toBe('upcoming');
    expect(eventStatus(dinner, new Date('2026-12-13T03:00:00Z'))).toBe('past');
  });

  it('uses daylight saving time in the City', () => {
    // Los Angeles is UTC−7 in July: 19:00 there is 02:00 UTC the next day.
    const dinner = eventIn(losAngeles, '2026-07-12T19:00:00Z');

    expect(eventStatus(dinner, new Date('2026-07-13T01:59:00Z'))).toBe('upcoming');
    expect(eventStatus(dinner, new Date('2026-07-13T02:00:00Z'))).toBe('past');
  });

  it('is Cancelled whatever the date, when the API says so', () => {
    const cancelled = eventIn(melbourne, '2099-01-01T19:00:00Z', 'cancelled');

    expect(eventStatus(cancelled, new Date('2026-12-12T00:00:00Z'))).toBe('cancelled');
  });

  it("ignores the API's upcoming or past, which can contradict the date", () => {
    const saysPast = eventIn(melbourne, '2099-01-01T19:00:00Z', 'past');

    expect(eventStatus(saysPast, new Date('2026-12-12T00:00:00Z'))).toBe('upcoming');
  });
});
