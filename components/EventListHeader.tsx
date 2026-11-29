import { memo, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput } from 'react-native';

import { Text, View, useThemeColor } from '@/components/Themed';
import Sizes from '@/constants/Sizes';
import Spacing from '@/constants/Spacing';
import type { EventQuery, EventStats, EventType, Sort, Status } from '@/domain/events';

const SEARCH_DELAY_MS = 250;

const STATUSES: { status: Status; label: string }[] = [
  { status: 'upcoming', label: 'Upcoming' },
  { status: 'past', label: 'Past' },
  { status: 'cancelled', label: 'Cancelled' },
];

const SORTS: { sort: Sort; label: string }[] = [
  { sort: 'date', label: 'Date' },
  { sort: 'fillRate', label: 'Fill rate' },
  { sort: 'seatsLeft', label: 'Seats left' },
];

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

type Props = {
  query: EventQuery;
  stats: EventStats;
  cities: { id: number; name: string }[];
  types: EventType[];
  onSearch: (search: string) => void;
  onChange: (patch: Partial<EventQuery>) => void;
  /** Shown only when there is something to clear. */
  onClear?: () => void;
};

/**
 * Search, stats bar, City and type chips, sort menu and Clear. Remount it (new `key`)
 * to empty the search field.
 */
export const EventListHeader = memo(function EventListHeader({
  query,
  stats,
  cities,
  types,
  onSearch,
  onChange,
  onClear,
}: Props) {
  const tint = useThemeColor({}, 'tint');
  const [sortOpen, setSortOpen] = useState(false);
  const sortLabel = SORTS.find((s) => s.sort === query.sort)?.label;

  const toggleType = (type: EventType) =>
    onChange({
      types: query.types.includes(type) ? query.types.filter((t) => t !== type) : [...query.types, type],
    });

  return (
    <View style={styles.header}>
      <SearchField onSearch={onSearch} />

      <View style={styles.stats}>
        {STATUSES.map(({ status, label }) => (
          <StatButton
            key={status}
            label={label}
            count={stats[status]}
            selected={query.status === status}
            onPress={() => onChange({ status })}
          />
        ))}
      </View>

      <ChipRow>
        {cities.map((city) => (
          <Chip
            key={city.id}
            label={city.name}
            selected={query.cityId === city.id}
            onPress={() => onChange({ cityId: query.cityId === city.id ? null : city.id })}
          />
        ))}
      </ChipRow>

      <ChipRow>
        {types.map((type) => (
          <Chip
            key={type}
            label={capitalize(type)}
            selected={query.types.includes(type)}
            onPress={() => toggleType(type)}
          />
        ))}
      </ChipRow>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sort: ${sortLabel}`}
          accessibilityState={{ expanded: sortOpen }}
          hitSlop={Spacing.sm}
          onPress={() => setSortOpen((open) => !open)}>
          <Text style={[styles.action, { color: tint }]}>
            Sort: {sortLabel} {sortOpen ? '▴' : '▾'}
          </Text>
        </Pressable>
        {onClear ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear" hitSlop={Spacing.sm} onPress={onClear}>
            <Text style={[styles.action, { color: tint }]}>Clear</Text>
          </Pressable>
        ) : null}
      </View>

      {sortOpen ? (
        <View style={styles.sortMenu} accessibilityRole="menu">
          {SORTS.map(({ sort, label }) => (
            <Chip
              key={sort}
              label={label}
              selected={query.sort === sort}
              onPress={() => {
                onChange({ sort });
                setSortOpen(false);
              }}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
});

/**
 * Uncontrolled, so a busy JS thread can't overwrite keystrokes on iOS. Typing
 * re-renders only the field; the text is reported after a pause.
 */
function SearchField({ onSearch }: { onSearch: (search: string) => void }) {
  const [text, setText] = useState('');

  const color = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'textMuted');
  const backgroundColor = useThemeColor({}, 'chip');

  useEffect(() => {
    const timer = setTimeout(() => onSearch(text), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text, onSearch]);

  return (
    <TextInput
      accessibilityLabel="Search events"
      placeholder="Search type, zone, city or country"
      placeholderTextColor={muted}
      onChangeText={setText}
      autoCorrect={false}
      autoCapitalize="none"
      clearButtonMode="while-editing"
      returnKeyType="search"
      style={[styles.search, { color, backgroundColor }]}
    />
  );
}

function StatButton({
  label,
  count,
  selected,
  onPress,
}: {
  label: string;
  count: number;
  selected: boolean;
  onPress: () => void;
}) {
  const tint = useThemeColor({}, 'tint');
  const chip = useThemeColor({}, 'chip');
  const background = useThemeColor({}, 'background');
  const muted = useThemeColor({}, 'textMuted');
  const textColor = selected ? background : undefined;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${count}`}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.stat, { backgroundColor: selected ? tint : chip }]}>
      <Text style={[styles.statCount, textColor && { color: textColor }]}>{count}</Text>
      <Text style={[styles.statLabel, { color: textColor ?? muted }]}>{label}</Text>
    </Pressable>
  );
}

function ChipRow({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.chipRow}>
      {children}
    </ScrollView>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const tint = useThemeColor({}, 'tint');
  const chip = useThemeColor({}, 'chip');
  const background = useThemeColor({}, 'background');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: selected ? tint : chip }]}>
      <Text style={[styles.chipText, selected && { color: background }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: Spacing.sm, paddingBottom: Spacing.xs, gap: Spacing.sm },
  search: {
    marginHorizontal: Spacing.md,
    paddingHorizontal: Spacing.sm + Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: Sizes.radius.control,
    fontSize: 16,
  },
  stats: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.md },
  stat: { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm, borderRadius: Sizes.radius.control },
  statCount: { fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] },
  statLabel: { fontSize: 13, fontWeight: '500' },
  chipRow: { gap: Spacing.sm, paddingHorizontal: Spacing.md },
  chip: { paddingHorizontal: Spacing.sm + Spacing.xs, paddingVertical: Spacing.sm, borderRadius: Sizes.radius.chip },
  chipText: { fontSize: 14, fontWeight: '500' },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  action: { fontSize: 15, fontWeight: '600' },
  sortMenu: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, paddingHorizontal: Spacing.md },
});
