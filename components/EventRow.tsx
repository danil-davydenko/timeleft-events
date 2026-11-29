import { useRouter } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Seats } from '@/components/Seats';
import { Text, View, useThemeColor } from '@/components/Themed';
import Spacing from '@/constants/Spacing';
import {
  fillPercent,
  formatEventTime,
  formatPlace,
  formatSeats,
  type Event,
} from '@/domain/events';

/** `now` decides whether the date shows its year. Keep it stable so rows stay memoized. */
export const EventRow = memo(function EventRow({ event, now }: { event: Event; now: Date }) {
  const muted = useThemeColor({}, 'textMuted');
  const separator = useThemeColor({}, 'separator');
  const background = useThemeColor({}, 'background');
  const pressedBackground = useThemeColor({}, 'chip');
  const router = useRouter();
  const time = formatEventTime(event, now);
  const place = formatPlace(event);

  return (
    <Pressable
      testID="event-row"
      accessibilityRole="button"
      accessibilityLabel={`${event.type}, ${place}, ${time}, ${seatsLabel(event)}`}
      onPress={() => router.push({ pathname: '/events/[id]', params: { id: event.id } })}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: separator, backgroundColor: pressed ? pressedBackground : background },
      ]}>
      <View style={styles.main} lightColor="transparent" darkColor="transparent">
        <Text style={styles.type}>{event.type}</Text>
        <Text style={[styles.secondary, { color: muted }]}>{place}</Text>
        <Text style={[styles.secondary, { color: muted }]}>{time}</Text>
      </View>
      <Seats event={event} />
    </Pressable>
  );
});

/** What the row's seats column says, for screen readers. */
function seatsLabel(event: Event): string {
  if (event.cancelled) return 'Cancelled';
  const percent = fillPercent(event);
  return percent === null ? formatSeats(event) : `${formatSeats(event)}, ${percent}% full`;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + Spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: Spacing.md,
  },
  main: { flex: 1, gap: Spacing.xs / 2 },
  type: { fontSize: 17, fontWeight: '600' },
  secondary: { fontSize: 14 },
});
