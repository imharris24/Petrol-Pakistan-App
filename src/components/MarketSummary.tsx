import { StyleSheet, Text, View } from 'react-native';

import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import type { FuelProduct } from '@/types/fuel';

import { ChangeIndicator } from './ChangeIndicator';

type Props = {
  products: FuelProduct[];
};

export function MarketSummary({ products }: Props) {
  return (
    <View
      style={styles.container}
      accessibilityLabel="Price movement since the last revision"
      accessibilityRole="text"
    >
      <Text style={styles.title}>PRICE MOVEMENT</Text>
      <Text style={styles.subtitle}>Change since last revision</Text>
      <View style={styles.list}>
        {products.map((product) => (
          <View
            key={product.id}
            style={styles.row}
            accessibilityLabel={`${product.shortName}: ${
              product.change != null
                ? `${product.change > 0 ? '+' : ''}${product.change.toFixed(2)} Rs`
                : 'no change'
            }`}
            accessibilityRole="text"
          >
            <Text style={styles.name}>{product.shortName}</Text>
            <View style={styles.valueRow}>
              {product.change != null ? (
                <ChangeIndicator
                  product={product}
                  variant="inline"
                  showPercent={false}
                  size={12}
                />
              ) : (
                <Text style={[styles.value, { color: Colors.light.textTertiary }]}>
                  —
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  title: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.light.textTertiary,
    letterSpacing: 1.2,
  },
  subtitle: {
    fontSize: 10,
    color: Colors.light.textTertiary,
    marginTop: 2,
    marginBottom: Spacing.two,
  },
  list: {
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
