import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect } from 'react';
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
import { formatPrice, formatUnit } from '@/utils/formatters';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PriceCardProps = {
  product: FuelProduct;
  onPress?: () => void;
};

export function PriceCard({ product, onPress }: PriceCardProps) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    opacity.value = withDelay(
      product.id === 'petrol' ? 0 : 100,
      withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.price]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withTiming(0.96, { duration: 100 }); // eslint-disable-line react-hooks/immutability
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSequence( // eslint-disable-line react-hooks/immutability
      withTiming(1.02, { duration: 100 }),
      withTiming(1, { duration: 100 }),
    );
  }, [scale]);

  const isDiesel = product.id === 'diesel';
  const isDecrease = (product.change ?? 0) < 0;

  const iconBg = isDiesel ? '#FFF9C4' : '#FDE8E8';
  const iconColor = isDiesel ? '#F9A825' : '#D1232A';
  const iconName = 'speedometer' as const;

  const changeColor = isDecrease
    ? Colors.light.positive
    : Colors.light.destructive;
  const arrowName = isDecrease
    ? ('arrow-down' as const)
    : ('arrow-up' as const);

  const accessibilityLabel = `${product.shortName}: ${formatPrice(product.price)} ${formatUnit(product.unit)}${product.change != null ? `, change: ${product.change > 0 ? '+' : ''}${product.change.toFixed(2)} Rs` : ''}`;

  return (
    <AnimatedPressable
      style={[styles.card, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
    >
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={iconName} size={20} color={iconColor} />
      </View>

      <Text style={styles.name}>{product.shortName}</Text>
      <Text style={styles.unit}>{formatUnit(product.unit)}</Text>

      <Text style={styles.price}>{formatPrice(product.price)}</Text>

      {product.change != null && product.changePercent != null && (
        <View style={styles.changeRow}>
          <Ionicons name={arrowName} size={14} color={changeColor} />
          <Text style={[styles.changeText, { color: changeColor }]}>
            Rs. {Math.abs(product.change).toFixed(2)}
          </Text>
          <View style={styles.dot} />
          <Text style={[styles.changeText, { color: changeColor }]}>
            {isDecrease ? '-' : '+'}
            {Math.abs(product.changePercent).toFixed(2)}%
          </Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    minWidth: 0,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  name: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.light.text,
    letterSpacing: 0.5,
  },
  unit: {
    fontSize: 11,
    color: Colors.light.textTertiary,
    marginTop: 2,
  },
  price: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.light.text,
    letterSpacing: -0.5,
    marginTop: Spacing.two,
    fontVariant: ['tabular-nums'],
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.two,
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
    backgroundColor: Colors.light.textTertiary,
  },
});
