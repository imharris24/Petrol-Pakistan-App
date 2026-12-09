import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import type { FuelProduct } from '@/types/fuel';

type Props = {
  product: FuelProduct;
  variant?: 'badge' | 'inline';
  showPercent?: boolean;
  showZero?: boolean;
  size?: number;
};

/**
 * Single source of truth for how a price change is rendered.
 * Keeps the sign, colour, icon and the neutral ("No change") case consistent
 * across every card in the app.
 */
export function ChangeIndicator({
  product,
  variant = 'inline',
  showPercent = true,
  showZero = true,
  size = 12,
}: Props) {
  if (product.change == null) return null;

  const change = product.change;
  const isZero = Math.abs(change) < 0.005;
  const isDown = change < 0;

  if (isZero && !showZero) return null;

  const color = isZero
    ? Colors.light.textTertiary
    : isDown
      ? Colors.light.positive
      : Colors.light.destructive;
  const bgColor = isZero
    ? Colors.light.backgroundSelected
    : isDown
      ? Colors.light.positiveMuted
      : Colors.light.destructiveMuted;
  const iconName: keyof typeof Ionicons.glyphMap = isZero
    ? 'remove'
    : isDown
      ? 'arrow-down'
      : 'arrow-up';

  return (
    <View
      style={variant === 'badge' ? [styles.badge, { backgroundColor: bgColor }] : styles.inline}
    >
      <Ionicons name={iconName} size={size} color={color} />
      {isZero ? (
        <Text style={[styles.text, { color }]}>No change</Text>
      ) : (
        <>
          <Text style={[styles.text, { color }]}>
            Rs. {Math.abs(change).toFixed(2)}
          </Text>
          {showPercent && product.changePercent != null && (
            <>
              <View style={[styles.dot, { backgroundColor: color }]} />
              <Text style={[styles.text, { color }]}>
                {isDown ? '-' : '+'}
                {Math.abs(product.changePercent).toFixed(2)}%
              </Text>
            </>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: BorderRadius.sm,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
});
