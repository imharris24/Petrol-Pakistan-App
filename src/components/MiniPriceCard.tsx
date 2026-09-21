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
import { formatPrice, formatUnit } from '@/utils/formatters';

type Props = {
  product: FuelProduct;
  onPress?: () => void;
};

const ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  diesel: 'speedometer',
};

const COLOR_MAP: Record<string, { bg: string; icon: string }> = {
  diesel: { bg: '#FFF9C4', icon: '#F9A825' },
};

export function MiniPriceCard({ product, onPress }: Props) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(300, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.price]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.96, { duration: 100 });
  };

  const handlePressOut = () => {
    scale.value = withSequence(
      withTiming(1.02, { duration: 100 }),
      withTiming(1, { duration: 150 })
    );
  };

  const cardAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const colors = COLOR_MAP[product.id] || { bg: '#F5F5F5', icon: '#757575' };
  const iconName = ICON_MAP[product.id] || 'ellipse';

  const changeUp = product.change != null && product.change > 0;
  const changeDown = product.change != null && product.change < 0;

  const changeColor = changeDown
    ? Colors.light.positive
    : changeUp
      ? Colors.light.destructive
      : Colors.light.textTertiary;

  const accessibilityLabel = `${product.shortName}: ${formatPrice(product.price)} ${formatUnit(product.unit)}${product.change != null ? `, change: ${product.change > 0 ? '+' : ''}${product.change.toFixed(2)} Rs` : ''}`;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
    >
      <Animated.View style={[styles.card, cardAnimStyle]}>
        <View style={[styles.iconWrap, { backgroundColor: colors.bg }]}>
          <Ionicons name={iconName} size={18} color={colors.icon} />
        </View>

        <Text style={styles.name}>{product.shortName}</Text>

        <Animated.View style={[styles.priceRow, animStyle]}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <Text style={styles.unit}>{formatUnit(product.unit)}</Text>
        </Animated.View>

        {product.change != null && product.changePercent != null && (
          <View style={styles.changeRow}>
            <Ionicons
              name={changeDown ? 'arrow-down' : changeUp ? 'arrow-up' : 'remove'}
              size={11}
              color={changeColor}
            />
            <Text style={[styles.changeText, { color: changeColor }]}>
              Rs. {Math.abs(product.change).toFixed(2)}
            </Text>
            <View style={[styles.dot, { backgroundColor: changeColor }]} />
            <Text style={[styles.changeText, { color: changeColor }]}>
              {changeDown ? '' : '+'}
              {product.changePercent.toFixed(2)}%
            </Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    minWidth: 0,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  name: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.light.textSecondary,
    letterSpacing: 0.8,
    marginBottom: Spacing.one,
  },
  priceRow: {
    marginBottom: Spacing.two,
  },
  price: {
    fontSize: 22,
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
    gap: 3,
  },
  changeText: {
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
});
