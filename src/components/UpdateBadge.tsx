import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import { formatDateShort, getRelativeTime, isValidDateString } from '@/utils/dateUtils';

type Props = {
  lastSynced: string | null;
  effectiveDate?: string | null;
};

export function UpdateBadge({ lastSynced, effectiveDate }: Props) {
  const hasEffectiveDate =
    effectiveDate != null && isValidDateString(effectiveDate);
  const hasLastSynced =
    lastSynced != null && Number.isFinite(new Date(lastSynced).getTime());

  if (!hasEffectiveDate && !hasLastSynced) return null;

  // Surface the price's effective date, not just when the app last fetched it.
  // Fetch time can be "Just now" even when the underlying data is days old.
  const text = hasEffectiveDate
    ? `Effective ${formatDateShort(effectiveDate)}`
    : `Updated ${getRelativeTime(lastSynced!)}`;

  const accessibilityLabel = hasEffectiveDate
    ? `Prices effective ${formatDateShort(effectiveDate)}${
        hasLastSynced ? `, last updated ${getRelativeTime(lastSynced!)}` : ''
      }`
    : `Last updated ${getRelativeTime(lastSynced!)}`;

  return (
    <View
      style={styles.badge}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="text"
    >
      <View style={styles.dot} />
      <Ionicons
        name={hasEffectiveDate ? 'calendar-outline' : 'time-outline'}
        size={12}
        color={Colors.light.textTertiary}
      />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    backgroundColor: Colors.light.backgroundSelected,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.light.positive,
  },
  text: {
    fontSize: 11,
    color: Colors.light.textTertiary,
    fontWeight: '500',
  },
});
