import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import type { FuelProduct } from '@/types/fuel';

type Props = {
  products: FuelProduct[];
};

export function MarketSummary({ products }: Props) {
  return (
    <View
      style={styles.container}
      accessibilityLabel="Today's fuel price movement"
      accessibilityRole="text"
    >
      <Text style={styles.title}>TODAY&apos;S MOVEMENT</Text>
      <View style={styles.list}>
        {products.map((product) => {
          const isDown = product.change != null && product.change < 0;
          const isUp = product.change != null && product.change > 0;
          const color = isDown
            ? Colors.light.positive
            : isUp
              ? Colors.light.destructive
              : Colors.light.textTertiary;
          const icon = isDown ? 'arrow-down' : isUp ? 'arrow-up' : 'remove';

          return (
            <View
              key={product.id}
              style={styles.row}
              accessibilityLabel={`${product.shortName}: ${product.change != null ? `${product.change > 0 ? '+' : ''}${product.change.toFixed(2)} Rs` : 'no change'}`}
              accessibilityRole="text"
            >
              <Text style={styles.name}>{product.shortName}</Text>
              <View style={styles.valueRow}>
                {product.change != null ? (
                  <>
                    <Ionicons name={icon} size={12} color={color} />
                    <Text style={[styles.value, { color }]}>
                      Rs. {Math.abs(product.change).toFixed(2)}
                    </Text>
                  </>
                ) : (
                  <Text style={[styles.value, { color: Colors.light.textTertiary }]}>
                    —
                  </Text>
                )}
              </View>
            </View>
          );
        })}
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
