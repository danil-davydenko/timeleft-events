import { FlashList } from '@shopify/flash-list';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

import { EventListHeader } from '@/components/EventListHeader';
import { EmptyState, ErrorState, LoadingState, RefreshFailedBanner } from '@/components/EventListStates';
import { EventRow } from '@/components/EventRow';
import Spacing from '@/constants/Spacing';
import {
  DEFAULT_QUERY,
  clearQuery,
  eventFacets,
  isFiltered,
  queryEvents,
  type Event,
  type EventQuery,
} from '@/domain/events';
import { useEvents } from '@/hooks/useEvents';

const keyExtractor = (item: Event) => item.id;
const MAINTAIN_POSITION_OFF = { disabled: true };

export default function EventsScreen() {
  const { data, isError, isFetching, isRefetchError, refetch, dataUpdatedAt } = useEvents();
  // Our own flag, so only a pull (not a background refetch) shows the spinner.
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState<EventQuery>(DEFAULT_QUERY);
  // Bumped by Clear to remount the header, which empties the search field.
  const [clearCount, setClearCount] = useState(0);

  const facets = useMemo(() => eventFacets(data?.events ?? []), [data]);
  // "Now" is when the feed was fetched, so Statuses are stable between refreshes.
  const now = useMemo(() => new Date(dataUpdatedAt), [dataUpdatedAt]);
  const { items, stats } = useMemo(() => queryEvents(data?.events ?? [], query, now), [data, query, now]);
  const renderItem = useCallback(({ item }: { item: Event }) => <EventRow event={item} now={now} />, [now]);

  const onSearch = useCallback(
    (search: string) => setQuery((q) => (q.search === search ? q : { ...q, search })),
    []
  );
  const onChange = useCallback((patch: Partial<EventQuery>) => setQuery((q) => ({ ...q, ...patch })), []);
  const onClear = useCallback(() => {
    setQuery(clearQuery);
    setClearCount((n) => n + 1);
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // With nothing to show yet, a fetch in flight (including a Retry) shows loading.
  if (!data) {
    return isError && !isFetching ? <ErrorState onRetry={() => refetch()} /> : <LoadingState />;
  }

  const filtered = isFiltered(query);
  const clearable = filtered || query.status !== DEFAULT_QUERY.status;

  return (
    <FlashList
      data={items}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      refreshing={refreshing}
      onRefresh={onRefresh}
      ListHeaderComponent={
        <>
          {isRefetchError ? <RefreshFailedBanner /> : null}
          <EventListHeader
            key={clearCount}
            query={query}
            stats={stats}
            cities={facets.cities}
            types={facets.types}
            onSearch={onSearch}
            onChange={onChange}
            onClear={clearable ? onClear : undefined}
          />
        </>
      }
      ListEmptyComponent={<EmptyState status={query.status} onClear={filtered ? onClear : undefined} />}
      // On by default in v2; it pins the visible row, so widening a filter jumps the
      // list far down to keep that row in view.
      maintainVisibleContentPosition={MAINTAIN_POSITION_OFF}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      // The list is the route's first child so the native header insets it.
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.listContent}
    />
  );
}

const styles = StyleSheet.create({
  listContent: { paddingBottom: Spacing.lg },
});
