import { memo } from 'react';
import { StyleSheet } from 'react-native';

import { Text, View, useThemeColor } from '@/components/Themed';
import Sizes from '@/constants/Sizes';
import Spacing from '@/constants/Spacing';
import {
  fillRate,
  formatEventTime,
  formatPlace,
  formatSeats,
  hasFewSeatsLeft,
  seatsLeft,
  type Event,
} from '@/domain/events';

export const EventRow = memo(function EventRow({ event }: { event: Event }) {
  const muted = useThemeColor({}, 'textMuted');
  const separator = useThemeColor({}, 'separator');

  return (
    <View testID="event-row" style={[styles.row, { borderBottomColor: separator }]}>
      <View style={styles.main}>
        <Text style={styles.type}>{event.type}</Text>
        <Text style={[styles.secondary, { color: muted }]}>{formatPlace(event)}</Text>
        <Text style={[styles.secondary, { color: muted }]}>{formatEventTime(event.eventTime)}</Text>
      </View>
      <Seats event={event} />
    </View>
  );
});

/** Seats label over a Fill rate bar. Few seats left or Full stands out by color and weight. */
function Seats({ event }: { event: Event }) {
  const colors = {
    text: useThemeColor({}, 'text'),
    muted: useThemeColor({}, 'textMuted'),
    tint: useThemeColor({}, 'tint'),
    warning: useThemeColor({}, 'warning'),
    danger: useThemeColor({}, 'danger'),
    track: useThemeColor({}, 'separator'),
  };

  if (event.cancelled) {
    return <Text style={[styles.seats, styles.strong, { color: colors.danger }]}>Cancelled</Text>;
  }

  const fill = fillRate(event);
  const label = formatSeats(event);
  if (fill === null) return <Text style={[styles.seats, { color: colors.muted }]}>{label}</Text>;

  const percent = Math.round(fill * 100);
  const level = seatsLeft(event) === 0 ? 'full' : hasFewSeatsLeft(event) ? 'few' : 'open';
  const { color, barColor } = {
    full: { color: colors.text, barColor: colors.text },
    few: { color: colors.warning, barColor: colors.warning },
    open: { color: colors.muted, barColor: colors.tint },
  }[level];

  return (
    <View style={styles.side} accessible accessibilityLabel={`${label}, ${percent}% full`}>
      <Text style={[styles.seats, level !== 'open' && styles.strong, { color }]}>{label}</Text>
      <View style={[styles.track, { backgroundColor: colors.track }]}>
        <View style={[styles.bar, { width: `${percent}%`, backgroundColor: barColor }]} />
      </View>
    </View>
  );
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
  side: { alignItems: 'flex-end', gap: Spacing.xs },
  seats: { fontSize: 14, fontWeight: '500' },
  strong: { fontWeight: '700' },
  track: { ...Sizes.fillBar, borderRadius: Sizes.radius.bar, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: Sizes.radius.bar },
});
