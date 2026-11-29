import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';

import EventsScreen from '@/app/index';
import { paris, rawEvent } from '@/__fixtures__/events';

const feed = [
  rawEvent({ id: 'evt_later', type: ' DRINK ', date: '2099-12-12T19:00:00Z', booked: 6, capacity: 6 }),
  rawEvent({ id: 'evt_soon', type: 'run', date: '2099-06-05T08:30:00Z', booked: null, zone: { id: 5, name: 'Le Marais', city: paris } }),
  rawEvent({ id: 'evt_past', type: 'brunch', date: '2001-01-01T11:00:00Z' }),
  rawEvent({ id: 'evt_cancelled', type: 'dinner', date: '2099-07-01T19:00:00Z', status: 'cancelled' }),
  rawEvent({ id: 'evt_broken', type: null }),
];

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response;

function renderScreen() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  return render(
    <QueryClientProvider client={client}>
      <EventsScreen />
    </QueryClientProvider>
  );
}

const fetchMock = jest.fn<Promise<Response>, Parameters<typeof fetch>>();
beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  // The hook logs parse issues in dev; the fixture has some on purpose.
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('events screen', () => {
  it('shows Upcoming Events from the feed, soonest first', async () => {
    fetchMock.mockResolvedValue(ok(feed));
    await renderScreen();

    expect(await screen.findByText('Fri 5 Jun 2099 · 08:30')).toBeOnTheScreen();
    const rows = screen.getAllByTestId('event-row');
    expect(rows).toHaveLength(2);

    expect(screen.getByText('run')).toBeOnTheScreen();
    expect(screen.getByText('Le Marais · Paris')).toBeOnTheScreen();
    expect(screen.getByText('Seats unknown')).toBeOnTheScreen();

    expect(screen.getByText('drink')).toBeOnTheScreen();
    expect(screen.getByText('11th · Paris')).toBeOnTheScreen();
    expect(screen.getByText('Sat 12 Dec 2099 · 19:00')).toBeOnTheScreen();
    expect(screen.getByText('Full')).toBeOnTheScreen();

    expect(screen.queryByText('brunch')).not.toBeOnTheScreen();
    expect(screen.queryByText('dinner')).not.toBeOnTheScreen();
  });

  it('shows an error with Retry when the first load fails, and Retry recovers', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
    fetchMock.mockResolvedValue(ok(feed));
    await renderScreen();

    const retry = await screen.findByRole('button', { name: 'Retry' });
    expect(screen.getByText("Couldn't load events")).toBeOnTheScreen();

    await fireEvent.press(retry);

    expect(await screen.findByText('Sat 12 Dec 2099 · 19:00')).toBeOnTheScreen();
    expect(screen.queryByText("Couldn't load events")).not.toBeOnTheScreen();
  });

  it('shows an empty state when nothing is Upcoming', async () => {
    fetchMock.mockResolvedValue(ok([feed[2]]));
    await renderScreen();

    expect(await screen.findByText('No upcoming events')).toBeOnTheScreen();
  });

  it('narrows the rows and the stats as a search is typed', async () => {
    fetchMock.mockResolvedValue(ok(feed));
    await renderScreen();
    await screen.findByRole('button', { name: 'Upcoming, 2' });

    await fireEvent.changeText(screen.getByLabelText('Search events'), 'MARAIS');

    expect(await screen.findByRole('button', { name: 'Upcoming, 1' })).toBeOnTheScreen();
    expect(screen.getAllByTestId('event-row')).toHaveLength(1);
    expect(screen.getByText('Le Marais · Paris')).toBeOnTheScreen();
  });

  it('switches Status when a count is tapped, keeping the other counts', async () => {
    fetchMock.mockResolvedValue(ok(feed));
    await renderScreen();

    await fireEvent.press(await screen.findByRole('button', { name: 'Past, 1' }));

    expect(await screen.findByText('brunch')).toBeOnTheScreen();
    expect(screen.getAllByTestId('event-row')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Upcoming, 2' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Cancelled, 1' }));
    expect(await screen.findByText('dinner')).toBeOnTheScreen();
    const [row] = screen.getAllByTestId('event-row');
    expect(within(row).getByText('Cancelled')).toBeOnTheScreen();
  });

  it('offers Clear when a search matches nothing, and Clear brings the rows back', async () => {
    fetchMock.mockResolvedValue(ok(feed));
    await renderScreen();
    await screen.findByRole('button', { name: 'Upcoming, 2' });

    await fireEvent.changeText(screen.getByLabelText('Search events'), 'tokyo');
    expect(await screen.findByText('No events match')).toBeOnTheScreen();

    const clears = screen.getAllByRole('button', { name: 'Clear' });
    await fireEvent.press(clears[clears.length - 1]);

    await waitFor(() => expect(screen.getAllByTestId('event-row')).toHaveLength(2));
    expect(screen.getByLabelText('Search events')).toHaveDisplayValue('');
  });
});
