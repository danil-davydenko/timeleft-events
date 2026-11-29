import { FlashList } from '@shopify/flash-list';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

import { EventRow } from '@/components/EventRow';
import { EmptyState, ErrorState, LoadingState, RefreshFailedBanner } from '@/components/EventListStates';
import Spacing from '@/constants/Spacing';
import { upcomingEvents, type Event } from '@/domain/events';
import { useEvents } from '@/hooks/useEvents';

const renderItem = ({ item }: { item: Event }) => <EventRow event={item} />;
const keyExtractor = (item: Event) => item.id;

export default function EventsScreen() {
  const { data, isError, isFetching, isRefetchError, refetch, dataUpdatedAt } = useEvents();
  // Our own flag, so only a pull (not a background refetch) shows the spinner.
  const [refreshing, setRefreshing] = useState(false);

  // "Now" is when the feed was fetched, so Statuses are stable between refreshes.
  const events = useMemo(
    () => (data ? upcomingEvents(data.events, new Date(dataUpdatedAt)) : []),
    [data, dataUpdatedAt]
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // With nothing to show yet, a fetch in flight (including a Retry) shows loading.
  if (!data) {
    return isError && !isFetching ? <ErrorState onRetry={() => refetch()} /> : <LoadingState />;
  }

  // The list is the route's first child so the native header insets it.
  return (
    <FlashList
      data={events}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      refreshing={refreshing}
      onRefresh={onRefresh}
      ListHeaderComponent={isRefetchError ? RefreshFailedBanner : null}
      ListEmptyComponent={EmptyState}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.listContent}
    />
  );
}

const styles = StyleSheet.create({
  listContent: { paddingBottom: Spacing.lg },
});
