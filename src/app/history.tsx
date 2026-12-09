import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/ErrorState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { BorderRadius, Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { APP_STRINGS } from '@/constants/strings';
import { useFuelHistory } from '@/hooks/useFuelHistory';
import { getRevisionDates } from '@/services/fuelApi';
import type { FuelHistoryRecord } from '@/types/fuel';
import { formatDate } from '@/utils/dateUtils';
import { formatPrice } from '@/utils/formatters';

const FUELS = [
  { slug: 'petrol', label: 'Petrol' },
  { slug: 'diesel', label: 'Diesel' },
] as const;

const DATE_RANGES = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: '1Y', days: 365 },
  { label: 'ALL', days: 400 },
] as const;

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const [selectedFuel, setSelectedFuel] = useState<string>('petrol');
  const [selectedRange, setSelectedRange] = useState(30);

  const { history: rawHistory, isLoading, error, refresh } = useFuelHistory(selectedFuel, selectedRange);

  // Filter to only revision dates (skip duplicate-price days)
  const history = useMemo(() => getRevisionDates(rawHistory), [rawHistory]);

  const renderHistoryItem = useCallback(({ item, index }: { item: FuelHistoryRecord; index: number }) => {
    const prev = index < history.length - 1 ? history[index + 1] : null;
    const change = prev ? item.price - prev.price : null;

    return (
      <Animated.View entering={FadeInDown.delay(index * 30).duration(300)}>
        <View style={styles.historyRow}>
          <View style={styles.historyLeft}>
            <Text style={styles.historyDate}>{formatDate(item.date)}</Text>
            {change != null && (
              <View style={styles.historyChange}>
                <Ionicons
                  name={change < 0 ? 'arrow-down' : change > 0 ? 'arrow-up' : 'remove'}
                  size={10}
                  color={
                    change < 0
                      ? Colors.light.positive
                      : change > 0
                        ? Colors.light.destructive
                        : Colors.light.textTertiary
                  }
                />
                <Text
                  style={[
                    styles.historyChangeText,
                    {
                      color:
                        change < 0
                          ? Colors.light.positive
                          : change > 0
                            ? Colors.light.destructive
                            : Colors.light.textTertiary,
                    },
                  ]}
                >
                  Rs. {Math.abs(change).toFixed(2)}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.historyPrice}>{formatPrice(item.price)}</Text>
        </View>
      </Animated.View>
    );
  }, [history]);

  if (isLoading && history.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <LoadingSkeleton />
      </View>
    );
  }

  if (error && history.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ErrorState message={error} onRetry={refresh} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.three }]}>
        <Text style={styles.headerTitle}>{APP_STRINGS.screens.history}</Text>
      </View>

      <View style={styles.content}>
        <View
          style={styles.fuelSelector}
          accessibilityLabel={APP_STRINGS.accessibility.fuelSelector}
          accessibilityRole="radiogroup"
        >
          {FUELS.map((fuel) => (
            <Pressable
              key={fuel.slug}
              style={[styles.fuelTab, selectedFuel === fuel.slug && styles.fuelTabActive]}
              onPress={() => setSelectedFuel(fuel.slug)}
              accessibilityLabel={`Select ${fuel.label}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: selectedFuel === fuel.slug }}
            >
              <Text
                style={[styles.fuelTabText, selectedFuel === fuel.slug && styles.fuelTabTextActive]}
              >
                {fuel.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View
          style={styles.dateRange}
          accessibilityLabel={APP_STRINGS.accessibility.dateRange}
          accessibilityRole="radiogroup"
        >
          {DATE_RANGES.map((range) => (
            <Pressable
              key={range.label}
              style={[styles.dateTab, selectedRange === range.days && styles.dateTabActive]}
              onPress={() => setSelectedRange(range.days)}
              accessibilityLabel={`Select ${range.label} range`}
              accessibilityRole="radio"
              accessibilityState={{ checked: selectedRange === range.days }}
            >
              <Text
                style={[styles.dateTabText, selectedRange === range.days && styles.dateTabTextActive]}
              >
                {range.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <FlatList
          data={history}
          keyExtractor={(item) => item.date}
          renderItem={renderHistoryItem}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + Spacing.eight },
          ]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={styles.listHeader}>
              {APP_STRINGS.history.priceHistory} · {history.length} {APP_STRINGS.history.revisions}
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="document-text-outline" size={40} color={Colors.light.textTertiary} />
              <Text style={styles.emptyText}>{APP_STRINGS.stats.noHistoryData}</Text>
            </View>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.light.text,
    letterSpacing: -0.5,
  },
  content: {
    flex: 1,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: Spacing.four,
  },
  fuelSelector: {
    flexDirection: 'row',
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.md,
    padding: Spacing.half,
    borderWidth: 1,
    borderColor: Colors.light.border,
    marginBottom: Spacing.three,
  },
  fuelTab: {
    flex: 1,
    paddingVertical: Spacing.two,
    alignItems: 'center',
    borderRadius: BorderRadius.sm,
  },
  fuelTabActive: {
    backgroundColor: Colors.light.accent,
  },
  fuelTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  fuelTabTextActive: {
    color: '#FFFFFF',
  },
  dateRange: {
    flexDirection: 'row',
    gap: Spacing.one,
    marginBottom: Spacing.three,
  },
  dateTab: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.light.backgroundElement,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  dateTabActive: {
    backgroundColor: Colors.light.accent,
    borderColor: Colors.light.accent,
  },
  dateTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  dateTabTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    gap: 1,
  },
  listHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.light.textTertiary,
    letterSpacing: 1,
    marginBottom: Spacing.two,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.light.backgroundElement,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.borderLight,
  },
  historyLeft: {
    gap: 4,
  },
  historyDate: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  historyChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  historyChangeText: {
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  historyPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.light.text,
    fontVariant: ['tabular-nums'],
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing.eight,
    gap: Spacing.two,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.light.textTertiary,
  },
});
