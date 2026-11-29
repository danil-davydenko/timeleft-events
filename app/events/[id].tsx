import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { Pressable, ScrollView, Share, StyleSheet } from 'react-native';

import { ErrorState, EventNotFoundState, LoadingState } from '@/components/EventListStates';
import { Seats } from '@/components/Seats';
import { Text, View, useThemeColor } from '@/components/Themed';
import Sizes from '@/constants/Sizes';
import Spacing from '@/constants/Spacing';
import {
  eventStatus,
  formatEventTime,
  formatPlace,
  seatsLeft,
  sharedLink,
  type Event,
  type Status,
} from '@/domain/events';
import { useEvents } from '@/hooks/useEvents';

const STATUS_LABELS: Record<Status, string> = { upcoming: 'Upcoming', past: 'Past', cancelled: 'Cancelled' };

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  // Reads the list's cache. A refetch here would re-lay out the hidden list and lose its
  // scroll position. With nothing cached yet (a cold start from a link), it still fetches.
  const { data, isError, isFetching, refetch, dataUpdatedAt } = useEvents({ refetchOnMount: false });
  const event = useMemo(() => data?.events.find((e) => e.id === id), [data, id]);
  const now = useMemo(() => new Date(dataUpdatedAt), [dataUpdatedAt]);

  const onBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [router]);

  // Opened from a closed app, the screen waits for the first fetch.
  if (!data) {
    return isError && !isFetching ? (
      <ErrorState title="Couldn't load this event" onRetry={() => refetch()} />
    ) : (
      <LoadingState label="Loading event" />
    );
  }
  if (!event) {
    return <EventNotFoundState onBack={onBack} />;
  }
  return <EventDetail event={event} now={now} />;
}

function EventDetail({ event, now }: { event: Event; now: Date }) {
  const colors = {
    muted: useThemeColor({}, 'textMuted'),
    tint: useThemeColor({}, 'tint'),
    card: useThemeColor({}, 'chip'),
    separator: useThemeColor({}, 'separator'),
    danger: useThemeColor({}, 'danger'),
    dangerBackground: useThemeColor({}, 'dangerBackground'),
    background: useThemeColor({}, 'background'),
  };
  const status = eventStatus(event, now);
  const full = !event.cancelled && seatsLeft(event) === 0;

  const onShare = useCallback(() => {
    Share.share({ message: sharedLink(event.id) }).catch(() => {});
  }, [event.id]);

  return (
    <>
      <Stack.Screen
        options={{
          headerRight:
            process.env.EXPO_OS === 'ios'
              ? undefined
              : () => (
                  <Pressable accessibilityRole="button" accessibilityLabel="Share" onPress={onShare} hitSlop={Spacing.sm}>
                    <Text style={{ color: colors.tint }}>Share</Text>
                  </Pressable>
                ),
        }}
      />
      {process.env.EXPO_OS === 'ios' ? (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button icon="square.and.arrow.up" accessibilityLabel="Share" onPress={onShare} />
        </Stack.Toolbar>
      ) : null}
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.titleRow}>
            <Text style={styles.type}>{event.type}</Text>
            {event.cancelled ? (
              <Badge label="Cancelled" color={colors.danger} backgroundColor={colors.dangerBackground} />
            ) : full ? (
              <Badge label="Full" backgroundColor={colors.card} />
            ) : null}
          </View>
          <Text style={styles.when}>{formatEventTime(event, now)}</Text>
          <Text style={[styles.place, { color: colors.muted }]}>
            {formatPlace(event)}, {event.country}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Seats event={event} large />
        </View>

        <View style={[styles.card, styles.list, { backgroundColor: colors.card }]}>
          {[
            ['Status', STATUS_LABELS[status]],
            ['Zone', event.zone.name],
            ['City', event.city.name],
            ['Country', event.country],
          ].map(([label, value], index) => (
            <View
              key={label}
              lightColor="transparent"
              darkColor="transparent"
              style={[
                styles.field,
                index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
              ]}>
              <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </>
  );
}

function Badge({ label, color, backgroundColor }: { label: string; color?: string; backgroundColor: string }) {
  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text style={[styles.badgeText, color ? { color } : null]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.md, gap: Spacing.md },
  hero: { gap: Spacing.xs, paddingBottom: Spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  type: { fontSize: 28, fontWeight: '700' },
  when: { fontSize: 20, fontWeight: '600' },
  place: { fontSize: 16 },
  badge: { borderRadius: Sizes.radius.chip, paddingHorizontal: Spacing.sm + Spacing.xs, paddingVertical: Spacing.xs },
  badgeText: { fontSize: 14, fontWeight: '700' },
  card: { borderRadius: Sizes.radius.control, padding: Spacing.md },
  list: { paddingVertical: 0 },
  field: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm + Spacing.xs,
  },
  label: { fontSize: 16 },
  value: { fontSize: 16, fontWeight: '500', flexShrink: 1, textAlign: 'right' },
});
