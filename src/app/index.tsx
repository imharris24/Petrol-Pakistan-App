import { Image } from 'expo-image';
import { useCallback, useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdBanner } from '@/components/AdBanner';
import { ErrorState } from '@/components/ErrorState';
import { FuelSection } from '@/components/FuelSection';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { MarketSummary } from '@/components/MarketSummary';
import { OfflineBanner } from '@/components/OfflineBanner';
import { UpdateBadge } from '@/components/UpdateBadge';
import { BorderRadius, Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { APP_STRINGS } from '@/constants/strings';
import { useFuelPrices } from '@/hooks/useFuelPrices';
import { useOffline } from '@/hooks/useOffline';
import { getTodayString } from '@/utils/dateUtils';

const appIcon = require('../../assets/images/icon.png');

export default function HomeScreen() {
  const { products, histories, lastSynced, isLoading, isRefreshing, error, refresh } =
    useFuelPrices();
  const isOffline = useOffline();
  const insets = useSafeAreaInsets();

  const petrol = useMemo(() => products.find((p) => p.id === 'petrol'), [products]);
  const diesel = useMemo(() => products.find((p) => p.id === 'diesel'), [products]);

  const effectiveDate = useMemo(() => {
    if (products.length === 0) return null;
    return products.reduce(
      (latest, product) =>
        product.effectiveDate > latest ? product.effectiveDate : latest,
      products[0].effectiveDate
    );
  }, [products]);

  const handleRefresh = useCallback(() => {
    void refresh();
  }, [refresh]);

  if (isLoading && products.length === 0) {
    return (
      <View style={styles.container}>
        <LoadingSkeleton />
      </View>
    );
  }

  if (error && products.length === 0) {
    return (
      <View style={styles.container}>
        <ErrorState message={error} onRetry={handleRefresh} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isOffline && <OfflineBanner />}
      <View style={[styles.stickyHeader, { paddingTop: insets.top + Spacing.two }]}>
        <View style={styles.headerInner}>
          <View style={styles.headerLeft}>
            <Image
              source={appIcon}
              style={styles.logoMark}
              contentFit="contain"
              accessibilityLabel={APP_STRINGS.appName}
            />
            <View>
              <Text style={styles.appName}>{APP_STRINGS.appName}</Text>
              <Text style={styles.appSubtitle}>{APP_STRINGS.appSubtitle}</Text>
            </View>
          </View>
          <UpdateBadge lastSynced={lastSynced} effectiveDate={effectiveDate} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Spacing.eight },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.light.accent}
            colors={[Colors.light.accent]}
          />
        }
      >
        <Animated.View style={styles.content} entering={FadeIn.duration(400)}>
          <Animated.View style={styles.section} entering={FadeInDown.delay(100).duration(500)}>
            <Text style={styles.sectionTitle}>{APP_STRINGS.sections.todayPrices}</Text>
            <Text style={styles.dateText}>{getTodayString()}</Text>
          </Animated.View>

          {petrol && (
            <Animated.View entering={FadeInDown.delay(200).duration(500)}>
              <FuelSection product={petrol} history={histories.petrol ?? []} />
            </Animated.View>
          )}

          {diesel && (
            <Animated.View entering={FadeInDown.delay(300).duration(500)}>
              <FuelSection product={diesel} history={histories.diesel ?? []} />
            </Animated.View>
          )}

          <Animated.View entering={FadeInDown.delay(400).duration(500)}>
            <AdBanner placement="home" />
          </Animated.View>

          {products.length > 0 && (
            <Animated.View entering={FadeInDown.delay(500).duration(500)}>
              <MarketSummary products={products} />
            </Animated.View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  stickyHeader: {
    backgroundColor: Colors.light.backgroundElement,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
  },
  headerInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  appName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.light.text,
  },
  appSubtitle: {
    fontSize: 12,
    color: Colors.light.textTertiary,
  },
  scrollContent: {
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
    paddingTop: Spacing.three,
  },
  section: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.light.text,
    letterSpacing: -0.3,
  },
  dateText: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
});
