import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import { APP_STRINGS } from '@/constants/strings';
import type { FuelHistoryRecord, FuelProduct } from '@/types/fuel';
import { formatPrice, formatUnit } from '@/utils/formatters';

import { MiniChart } from './MiniChart';

type Props = {
  product: FuelProduct;
  history: FuelHistoryRecord[];
};

const ICON_MAP: Record<string, { bg: string; icon: string; name: string }> = {
  petrol: { bg: '#FFFBEB', icon: '#F59E0B', name: 'water' },
  diesel: { bg: '#EFF6FF', icon: '#2563EB', name: 'speedometer' },
};

export function FuelSection({ product, history }: Props) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(
      product.id === 'petrol' ? 100 : 200,
      withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.price]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const meta = ICON_MAP[product.id] || { bg: '#F5F5F5', icon: '#757575', name: 'ellipse' };

  const change = product.change ?? 0;
  const isDown = change < 0;
  const isUp = change > 0;
  const isZero = change === 0 && product.previousPrice != null;
  const changeColor = isDown
    ? Colors.light.positive
    : isUp
      ? Colors.light.destructive
      : Colors.light.textTertiary;
  const arrowName = isDown ? 'arrow-down' : isUp ? 'arrow-up' : 'remove';

  const chartData = history.length > 0
    ? history.slice(0, 7).reverse()
    : [];

  const accessibilityLabel = `${product.shortName}: ${formatPrice(product.price)} ${formatUnit(product.unit)}${product.previousPrice != null ? `, change: ${change > 0 ? '+' : ''}${change.toFixed(2)} Rs from previous revision` : ''}`;

  return (
    <Animated.View
      style={[styles.card, animStyle]}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="text"
    >
      <View style={styles.left}>
        <View style={[styles.iconWrap, { backgroundColor: meta.bg }]}>
          <Ionicons name={meta.name as any} size={22} color={meta.icon} />
        </View>

        <Text style={styles.name}>{product.shortName}</Text>

        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        <Text style={styles.unit}>{formatUnit(product.unit)}</Text>

        {product.previousPrice != null && (
          <View style={styles.changeRow}>
            <Ionicons name={arrowName} size={12} color={changeColor} />
            {isZero ? (
              <Text style={[styles.changeText, { color: changeColor }]}>No change</Text>
            ) : (
              <>
                <Text style={[styles.changeText, { color: changeColor }]}>
                  Rs. {Math.abs(change).toFixed(2)}
                </Text>
                <View style={[styles.dot, { backgroundColor: changeColor }]} />
                <Text style={[styles.changeText, { color: changeColor }]}>
                  {isDown ? '-' : '+'}{Math.abs(product.changePercent ?? 0).toFixed(2)}%
                </Text>
              </>
            )}
          </View>
        )}
      </View>

      <View
        style={styles.right}
        accessibilityLabel={APP_STRINGS.accessibility.miniChart}
        accessibilityRole="image"
      >
        {chartData.length > 1 ? (
          <MiniChart data={chartData} color={meta.icon} width={140} height={90} />
        ) : (
          <View style={styles.chartEmpty}>
            <Text style={styles.chartEmptyText}>{APP_STRINGS.stats.noTrend}</Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.xl,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
    flexDirection: 'row',
    gap: Spacing.two,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  left: {
    flex: 1,
    gap: 2,
    justifyContent: 'center',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  name: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.light.textSecondary,
    letterSpacing: 0.8,
  },
  price: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.light.text,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    fontSize: 11,
    color: Colors.light.textTertiary,
    marginTop: 1,
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.one,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  right: {
    width: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartEmpty: {
    width: 140,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartEmptyText: {
    fontSize: 11,
    color: Colors.light.textTertiary,
  },
});
