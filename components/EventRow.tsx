import { memo } from 'react';
import { StyleSheet } from 'react-native';

import { Text, View, useThemeColor } from '@/components/Themed';
import Spacing from '@/constants/Spacing';
import { formatEventTime, formatPlace, formatSeats, seatsLeft, type Event } from '@/domain/events';

export const EventRow = memo(function EventRow({ event }: { event: Event }) {
  const muted = useThemeColor({}, 'textMuted');
  const separator = useThemeColor({}, 'separator');
  const isFull = seatsLeft(event) === 0;

  return (
    <View testID="event-row" style={[styles.row, { borderBottomColor: separator }]}>
      <View style={styles.main}>
        <Text style={styles.type}>{event.type}</Text>
        <Text style={[styles.secondary, { color: muted }]}>{formatPlace(event)}</Text>
        <Text style={[styles.secondary, { color: muted }]}>{formatEventTime(event.eventTime)}</Text>
      </View>
      <Text style={[styles.seats, !isFull && { color: muted }]}>{formatSeats(event)}</Text>
    </View>
  );
});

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
  seats: { fontSize: 14, fontWeight: '500' },
});
