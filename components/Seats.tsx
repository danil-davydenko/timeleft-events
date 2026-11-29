import { StyleSheet } from 'react-native';

import { Text, View, useThemeColor } from '@/components/Themed';
import Sizes from '@/constants/Sizes';
import Spacing from '@/constants/Spacing';
import { fillPercent, formatSeats, hasFewSeatsLeft, seatsLeft, type Event } from '@/domain/events';

/**
 * Seats label over a Fill rate bar. Few seats left or Full stands out by color and
 * weight. `large` is the detail screen's version: bigger text, a full-width bar and
 * the percentage.
 */
export function Seats({ event, large = false }: { event: Event; large?: boolean }) {
  const colors = {
    text: useThemeColor({}, 'text'),
    muted: useThemeColor({}, 'textMuted'),
    tint: useThemeColor({}, 'tint'),
    warning: useThemeColor({}, 'warning'),
    danger: useThemeColor({}, 'danger'),
    track: useThemeColor({}, 'separator'),
  };
  const textStyle = [styles.seats, large && styles.seatsLarge];

  if (event.cancelled) {
    return <Text style={[textStyle, styles.strong, { color: colors.danger }]}>Cancelled</Text>;
  }

  const percent = fillPercent(event);
  const label = formatSeats(event);
  if (percent === null) return <Text style={[textStyle, { color: colors.muted }]}>{label}</Text>;

  const level = seatsLeft(event) === 0 ? 'full' : hasFewSeatsLeft(event) ? 'few' : 'open';
  const { color, barColor } = {
    full: { color: colors.text, barColor: colors.text },
    few: { color: colors.warning, barColor: colors.warning },
    open: { color: large ? colors.text : colors.muted, barColor: colors.tint },
  }[level];

  return (
    <View style={large ? styles.sideLarge : styles.side} lightColor="transparent" darkColor="transparent">
      <View style={styles.labels} lightColor="transparent" darkColor="transparent">
        <Text style={[textStyle, level !== 'open' && styles.strong, { color }]}>{label}</Text>
        {large ? <Text style={[styles.percent, { color: colors.muted }]}>{percent}% full</Text> : null}
      </View>
      <View style={[large ? styles.trackLarge : styles.track, { backgroundColor: colors.track }]}>
        <View style={[styles.bar, { width: `${percent}%`, backgroundColor: barColor }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  side: { alignItems: 'flex-end', gap: Spacing.xs },
  sideLarge: { alignSelf: 'stretch', gap: Spacing.sm },
  labels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: Spacing.sm },
  seats: { fontSize: 14, fontWeight: '500' },
  seatsLarge: { fontSize: 17 },
  percent: { fontSize: 15 },
  strong: { fontWeight: '700' },
  track: { ...Sizes.fillBar, borderRadius: Sizes.radius.bar, overflow: 'hidden' },
  trackLarge: { height: Sizes.fillBar.height * 2, borderRadius: Sizes.radius.bar * 2, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: Sizes.radius.bar },
});
