// Trimmed copies of real records from the feed.
export const paris = { id: 1, name: 'Paris', country: { id: 1, name: 'France' } };
export const melbourne = { id: 13, name: 'Melbourne', country: { id: 9, name: 'Australia' } };
export const losAngeles = { id: 8, name: 'Los Angeles', country: { id: 4, name: 'United States' } };

export function rawEvent(overrides: Record<string, unknown> = {}) {
  return {
    id: 'evt_1',
    type: 'dinner',
    date: '2026-12-12T19:00:00Z',
    zone: { id: 1, name: '11th', city: paris },
    booked: 4,
    capacity: 6,
    status: 'upcoming',
    ...overrides,
  };
}
