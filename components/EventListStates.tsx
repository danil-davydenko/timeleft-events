import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { Text, View, useThemeColor } from '@/components/Themed';
import Spacing from '@/constants/Spacing';
import type { Status } from '@/domain/events';

export function LoadingState() {
  return (
    <View style={styles.centered}>
      <ActivityIndicator accessibilityLabel="Loading events" size="large" />
    </View>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const tint = useThemeColor({}, 'tint');
  const muted = useThemeColor({}, 'textMuted');
  return (
    <View style={styles.centered}>
      <Text style={styles.title}>Couldn&apos;t load events</Text>
      <Text style={[styles.body, { color: muted }]}>Check your connection and try again.</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retry"
        onPress={onRetry}
        style={({ pressed }) => [styles.button, { borderColor: tint, opacity: pressed ? 0.6 : 1 }]}>
        <Text style={[styles.buttonText, { color: tint }]}>Retry</Text>
      </Pressable>
    </View>
  );
}

/** With `onClear`, nothing matched the filters; without, there is nothing in this Status. */
export function EmptyState({ status, onClear }: { status: Status; onClear?: () => void }) {
  const tint = useThemeColor({}, 'tint');
  const muted = useThemeColor({}, 'textMuted');
  if (!onClear) {
    return (
      <View style={styles.empty}>
        <Text style={styles.title}>No {status} events</Text>
        <Text style={[styles.body, { color: muted }]}>Pull down to check again.</Text>
      </View>
    );
  }
  return (
    <View style={styles.empty}>
      <Text style={styles.title}>No events match</Text>
      <Text style={[styles.body, { color: muted }]}>Try another search or filter.</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Clear"
        onPress={onClear}
        style={({ pressed }) => [styles.button, { borderColor: tint, opacity: pressed ? 0.6 : 1 }]}>
        <Text style={[styles.buttonText, { color: tint }]}>Clear</Text>
      </Pressable>
    </View>
  );
}

export function RefreshFailedBanner() {
  const danger = useThemeColor({}, 'danger');
  const backgroundColor = useThemeColor({}, 'dangerBackground');
  return (
    <View style={[styles.banner, { backgroundColor }]} accessibilityRole="alert">
      <Text style={[styles.bannerText, { color: danger }]}>
        Couldn&apos;t refresh. Showing the last loaded events.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  empty: { alignItems: 'center', padding: Spacing.lg, gap: Spacing.sm },
  title: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  body: { fontSize: 15, textAlign: 'center' },
  button: {
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Spacing.sm,
    borderWidth: 1,
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
  banner: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  bannerText: { fontSize: 14, textAlign: 'center' },
});
