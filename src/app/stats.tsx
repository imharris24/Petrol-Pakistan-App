import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/ErrorState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { PriceChart } from '@/components/PriceChart';
import { BorderRadius, Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { APP_STRINGS } from '@/constants/strings';
import { useFuelHistory } from '@/hooks/useFuelHistory';
import { getRevisionDates } from '@/services/fuelApi';
import { formatDate } from '@/utils/dateUtils';
import { formatPrice } from '@/utils/formatters';

const FUELS = [
  { slug: 'petrol', label: 'Petrol', color: '#F59E0B' },
  { slug: 'diesel', label: 'Diesel', color: '#2563EB' },
] as const;

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const [selectedFuel, setSelectedFuel] = useState<string>('petrol');
  const { history, isLoading, error, refresh } = useFuelHistory(selectedFuel, 30);

  const selectedFuelMeta = FUELS.find((f) => f.slug === selectedFuel);

  const stats = useMemo(() => {
    if (history.length === 0) return null;

    // Get actual revision dates (skip duplicate-price days)
    const revisions = getRevisionDates(history);
    if (revisions.length === 0) return null;

    const prices = revisions.map((r) => r.price);
    const current = prices[0];
    const average = prices.reduce((a, b) => a + b, 0) / prices.length;
    const highest = Math.max(...prices);
    const lowest = Math.min(...prices);
    const firstRecorded = revisions[revisions.length - 1];
    const latestRecorded = revisions[0];
    const totalChange = latestRecorded.price - firstRecorded.price;
    const totalChangePercent =
      firstRecorded.price > 0 ? (totalChange / firstRecorded.price) * 100 : 0;

    const variance = prices.reduce((sum, p) => sum + Math.pow(p - average, 2), 0) / prices.length;
    const stdDev = Math.sqrt(variance);

    // Revision-to-revision absolute movements (revisions only contain actual
    // price changes, so there are no zero-change entries here).
    const revisionChanges: number[] = [];
    for (let i = 0; i < prices.length - 1; i++) {
      const diff = Math.abs(prices[i] - prices[i + 1]);
      if (diff > 0) {
        revisionChanges.push(diff);
      }
    }

    const firstDate = new Date(`${firstRecorded.date}T00:00:00Z`);
    const lastDate = new Date(`${latestRecorded.date}T00:00:00Z`);
    const daysDiff = Math.max(
      1,
      Math.ceil(
        (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24)
      )
    );

    // True average movement per calendar day over the covered period.
    const totalAbsoluteMovement = revisionChanges.reduce((a, b) => a + b, 0);
    const avgDailyChange = totalAbsoluteMovement / daysDiff;

    const rangePosition = highest !== lowest
      ? ((current - lowest) / (highest - lowest)) * 100
      : 50;

    return {
      current,
      average,
      highest,
      lowest,
      revisionCount: revisions.length,
      periodStart: firstRecorded.date,
      periodEnd: latestRecorded.date,
      firstPrice: firstRecorded.price,
      latestPrice: latestRecorded.price,
      totalChange,
      totalChangePercent,
      stdDev,
      avgDailyChange,
      daysDiff,
      rangePosition,
    };
  }, [history]);

  const totalChange = stats?.totalChange ?? 0;
  const totalChangePercent = stats?.totalChangePercent ?? 0;
  const isDown = totalChange < 0;
  const isUp = totalChange > 0;
  const changeColor = isDown
    ? Colors.light.positive
    : isUp
      ? Colors.light.destructive
      : Colors.light.textTertiary;
  const changeIcon: keyof typeof Ionicons.glyphMap = isDown
    ? 'arrow-down'
    : isUp
      ? 'arrow-up'
      : 'remove';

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
        <Text style={styles.headerTitle}>{APP_STRINGS.screens.stats}</Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Spacing.eight },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View
            style={styles.fuelSelector}
            accessibilityLabel={APP_STRINGS.accessibility.fuelSelector}
            accessibilityRole="radiogroup"
          >
            {FUELS.map((fuel) => (
              <Pressable
                key={fuel.slug}
                style={[
                  styles.fuelTab,
                  selectedFuel === fuel.slug && { backgroundColor: fuel.color },
                ]}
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

          {stats && (
            <>
              <Animated.View entering={FadeInDown.delay(100).duration(400)}>
                <PriceChart
                  data={history}
                  title={`${selectedFuelMeta?.label.toUpperCase()} · 30 DAY TREND`}
                />
              </Animated.View>

              <Animated.View
                style={styles.bigStatCard}
                entering={FadeInDown.delay(150).duration(400)}
                accessibilityLabel={`${APP_STRINGS.stats.currentPrice}: ${formatPrice(stats.current)}`}
                accessibilityRole="text"
              >
                <Text style={styles.bigStatLabel}>{APP_STRINGS.stats.currentPrice}</Text>
                <Text style={[styles.bigStatValue, { color: selectedFuelMeta?.color || Colors.light.text }]}>
                  {formatPrice(stats.current)}
                </Text>
                <View style={styles.bigStatChange}>
                  <Ionicons name={changeIcon} size={14} color={changeColor} />
                  <Text style={[styles.bigStatChangeText, { color: changeColor }]}>
                    {formatPrice(Math.abs(totalChange))} ({totalChangePercent > 0 ? '+' : ''}{totalChangePercent.toFixed(2)}%) overall
                  </Text>
                </View>
              </Animated.View>

              <View
                style={styles.statsGrid}
                accessibilityLabel="Statistics cards"
                accessibilityRole="none"
              >
                <Animated.View style={styles.statCard} entering={FadeInDown.delay(200).duration(400)}>
                  <View style={[styles.statIconBg, { backgroundColor: Colors.light.infoMuted }]}>
                    <Ionicons name="analytics-outline" size={18} color={Colors.light.info} />
                  </View>
                  <Text style={styles.statLabel}>{APP_STRINGS.stats.average}</Text>
                  <Text style={styles.statValue}>{formatPrice(stats.average)}</Text>
                </Animated.View>

                <Animated.View style={styles.statCard} entering={FadeInDown.delay(250).duration(400)}>
                  <View style={[styles.statIconBg, { backgroundColor: Colors.light.destructiveMuted }]}>
                    <Ionicons name="trending-up" size={18} color={Colors.light.destructive} />
                  </View>
                  <Text style={styles.statLabel}>{APP_STRINGS.stats.highest}</Text>
                  <Text style={[styles.statValue, { color: Colors.light.destructive }]}>{formatPrice(stats.highest)}</Text>
                </Animated.View>

                <Animated.View style={styles.statCard} entering={FadeInDown.delay(300).duration(400)}>
                  <View style={[styles.statIconBg, { backgroundColor: Colors.light.positiveMuted }]}>
                    <Ionicons name="trending-down" size={18} color={Colors.light.positive} />
                  </View>
                  <Text style={styles.statLabel}>{APP_STRINGS.stats.lowest}</Text>
                  <Text style={[styles.statValue, { color: Colors.light.positive }]}>{formatPrice(stats.lowest)}</Text>
                </Animated.View>

                <Animated.View style={styles.statCard} entering={FadeInDown.delay(350).duration(400)}>
                  <View style={[styles.statIconBg, { backgroundColor: Colors.light.warningMuted }]}>
                    <Ionicons name="pulse-outline" size={18} color={Colors.light.warning} />
                  </View>
                  <Text style={styles.statLabel}>{APP_STRINGS.stats.volatility}</Text>
                  <Text style={styles.statValue}>Rs. {stats.stdDev.toFixed(2)}</Text>
                </Animated.View>
              </View>

              <Animated.View
                style={styles.rangeCard}
                entering={FadeInDown.delay(400).duration(400)}
                accessibilityLabel={`${APP_STRINGS.stats.priceRange}: ${stats.rangePosition.toFixed(0)}%`}
                accessibilityRole="text"
              >
                <Text style={styles.rangeTitle}>{APP_STRINGS.stats.priceRange}</Text>
                <View style={styles.rangeBar}>
                  <View style={styles.rangeTrack}>
                    <View style={[
                      styles.rangeFill,
                      {
                        width: `${stats.rangePosition}%`,
                        backgroundColor: selectedFuelMeta?.color || Colors.light.accent,
                      }
                    ]} />
                  </View>
                  <View style={styles.rangeLabels}>
                    <Text style={[styles.rangeLabel, { color: Colors.light.positive }]}>
                      Low {formatPrice(stats.lowest)}
                    </Text>
                    <Text style={[styles.rangeLabel, { color: Colors.light.destructive }]}>
                      High {formatPrice(stats.highest)}
                    </Text>
                  </View>
                </View>
              </Animated.View>

              <Animated.View style={styles.infoCard} entering={FadeInDown.delay(450).duration(400)}>
                <Text style={styles.infoTitle}>{APP_STRINGS.stats.summary}</Text>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>{APP_STRINGS.stats.totalRevisions}</Text>
                  <Text style={styles.infoValue}>{stats.revisionCount}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>{APP_STRINGS.stats.periodCovered}</Text>
                  <Text style={styles.infoValue}>{stats.daysDiff} {APP_STRINGS.stats.days}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>{APP_STRINGS.stats.dateRange}</Text>
                  <Text style={styles.infoValue}>
                    {formatDate(stats.periodStart)} – {formatDate(stats.periodEnd)}
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>{APP_STRINGS.stats.avgDailyMovement}</Text>
                  <Text style={styles.infoValue}>Rs. {stats.avgDailyChange.toFixed(2)}</Text>
                </View>
              </Animated.View>
            </>
          )}
        </View>
      </ScrollView>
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
  scrollContent: {
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  fuelSelector: {
    flexDirection: 'row',
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.md,
    padding: Spacing.half,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  fuelTab: {
    flex: 1,
    paddingVertical: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.sm,
  },
  fuelTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  fuelTabTextActive: {
    color: '#FFFFFF',
  },
  bigStatCard: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.lg,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
  },
  bigStatLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.light.textTertiary,
    letterSpacing: 1.2,
  },
  bigStatValue: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.light.text,
    fontVariant: ['tabular-nums'],
    marginVertical: Spacing.one,
  },
  bigStatChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bigStatChangeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.one,
  },
  statIconBg: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.light.textTertiary,
    letterSpacing: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.light.text,
    fontVariant: ['tabular-nums'],
  },
  rangeCard: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  rangeTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.light.textTertiary,
    letterSpacing: 1.2,
    marginBottom: Spacing.two,
  },
  rangeBar: {
    gap: Spacing.two,
  },
  rangeTrack: {
    height: 8,
    backgroundColor: Colors.light.backgroundSelected,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  rangeFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rangeLabel: {
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  infoCard: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  infoTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.light.textTertiary,
    letterSpacing: 1.2,
    marginBottom: Spacing.two,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  infoLabel: {
    fontSize: 13,
    color: Colors.light.textSecondary,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.light.text,
    fontVariant: ['tabular-nums'],
    maxWidth: '50%',
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.borderLight,
  },
});
