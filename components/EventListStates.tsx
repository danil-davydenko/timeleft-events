import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { Text, View, useThemeColor } from '@/components/Themed';
import Sizes from '@/constants/Sizes';
import Spacing from '@/constants/Spacing';
import type { Status } from '@/domain/events';

export function LoadingState({ label = 'Loading events' }: { label?: string }) {
  return (
    <View style={styles.centered}>
      <ActivityIndicator accessibilityLabel={label} size="large" />
    </View>
  );
}

/** A title, a line of help and an optional button. `inline` sits in the list instead of filling the screen. */
function MessageState({
  title,
  body,
  action,
  inline = false,
}: {
  title: string;
  body: string;
  action?: { label: string; onPress: () => void };
  inline?: boolean;
}) {
  const tint = useThemeColor({}, 'tint');
  const muted = useThemeColor({}, 'textMuted');
  return (
    <View style={inline ? styles.empty : styles.centered}>
      <Text style={styles.title}>{title}</Text>
      <Text style={[styles.body, { color: muted }]}>{body}</Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          style={({ pressed }) => [styles.button, { borderColor: tint, opacity: pressed ? 0.6 : 1 }]}>
          <Text style={[styles.buttonText, { color: tint }]}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ErrorState({ title = "Couldn't load events", onRetry }: { title?: string; onRetry: () => void }) {
  return (
    <MessageState
      title={title}
      body="Check your connection and try again."
      action={{ label: 'Retry', onPress: onRetry }}
    />
  );
}

/** With `onClear`, nothing matched the filters; without, there is nothing in this Status. */
export function EmptyState({ status, onClear }: { status: Status; onClear?: () => void }) {
  return onClear ? (
    <MessageState
      inline
      title="No events match"
      body="Try another search or filter."
      action={{ label: 'Clear', onPress: onClear }}
    />
  ) : (
    <MessageState inline title={`No ${status} events`} body="Pull down to check again." />
  );
}

/** A Shared link to an Event that isn't in the feed, or was dropped by the parser. */
export function EventNotFoundState({ onBack }: { onBack: () => void }) {
  return (
    <MessageState
      title="This event isn't available anymore"
      body="It may have been removed. Other events are still on."
      action={{ label: 'Back to events', onPress: onBack }}
    />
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
    borderRadius: Sizes.radius.control,
    borderWidth: 1,
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
  banner: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  bannerText: { fontSize: 14, textAlign: 'center' },
});
