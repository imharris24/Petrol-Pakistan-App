import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import type { FuelProduct } from '@/types/fuel';
import { formatDate } from '@/utils/dateUtils';
import { formatPrice, formatUnit } from '@/utils/formatters';

type Props = {
  product: FuelProduct;
  onPress?: () => void;
};

function ChangeIndicator({ product }: { product: FuelProduct }) {
  if (product.change == null || product.changePercent == null) {
    return (
      <View style={styles.changeNeutral}>
        <Ionicons name="remove" size={14} color={Colors.light.textTertiary} />
        <Text style={[styles.changeText, { color: Colors.light.textTertiary }]}>
          No change
        </Text>
      </View>
    );
  }

  const isDown = product.change < 0;
  const color = isDown ? Colors.light.positive : Colors.light.destructive;
  const bgColor = isDown ? Colors.light.positiveMuted : Colors.light.destructiveMuted;
  const icon = isDown ? 'arrow-down' : 'arrow-up';

  return (
    <View style={[styles.changeBadge, { backgroundColor: bgColor }]}>
      <Ionicons name={icon} size={12} color={color} />
      <Text style={[styles.changeText, { color }]}>
        Rs. {Math.abs(product.change).toFixed(2)}
      </Text>
      <View style={[styles.changeDot, { backgroundColor: color }]} />
      <Text style={[styles.changePercent, { color }]}>
        {isDown ? '' : '+'}
        {product.changePercent.toFixed(2)}%
      </Text>
    </View>
  );
}

export function FuelCard({ product, onPress }: Props) {
  const scale = useSharedValue(1);
  const priceOpacity = useSharedValue(0);
  const priceY = useSharedValue(12);

  useEffect(() => {
    priceOpacity.value = withDelay(200, withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }));
    priceY.value = withDelay(200, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.price]);

  const priceAnimStyle = useAnimatedStyle(() => ({
    opacity: priceOpacity.value,
    transform: [{ translateY: priceY.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.97, { duration: 100 });
  };

  const handlePressOut = () => {
    scale.value = withSequence(
      withTiming(1.02, { duration: 100 }),
      withTiming(1, { duration: 150 })
    );
  };

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const accessibilityLabel = `${product.shortName}: ${formatPrice(product.price)} ${formatUnit(product.unit)}${product.previousPrice ? `, previous: ${formatPrice(product.previousPrice)}` : ''}`;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
    >
      <Animated.View style={[styles.card, cardStyle]}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="water" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.productName}>{product.shortName}</Text>
            <Text style={styles.productSubtitle}>{product.name}</Text>
          </View>
        </View>

        <Animated.View style={[styles.priceSection, priceAnimStyle]}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <Text style={styles.unit}>{formatUnit(product.unit)}</Text>
        </Animated.View>

        <View style={styles.footer}>
          <ChangeIndicator product={product} />
          <View style={styles.previousPrice}>
            <Text style={styles.previousLabel}>Previous</Text>
            <Text style={styles.previousValue}>
              {product.previousPrice ? formatPrice(product.previousPrice) : '—'}
            </Text>
          </View>
        </View>

        <Text style={styles.date}>{formatDate(product.effectiveDate)}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.light.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.four,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.light.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    marginLeft: Spacing.three,
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.light.text,
    letterSpacing: 1,
  },
  productSubtitle: {
    fontSize: 12,
    color: Colors.light.textTertiary,
    marginTop: 2,
  },
  priceSection: {
    marginBottom: Spacing.four,
  },
  price: {
    fontSize: 42,
    fontWeight: '800',
    color: Colors.light.text,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  changeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: BorderRadius.sm,
    gap: 4,
  },
  changeText: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  changeDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  changePercent: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  changeNeutral: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  previousPrice: {
    alignItems: 'flex-end',
  },
  previousLabel: {
    fontSize: 11,
    color: Colors.light.textTertiary,
  },
  previousValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  date: {
    fontSize: 11,
    color: Colors.light.textTertiary,
  },
});
