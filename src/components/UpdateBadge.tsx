import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import { getRelativeTime } from '@/utils/dateUtils';

type Props = {
  lastSynced: string | null;
};

export function UpdateBadge({ lastSynced }: Props) {
  if (!lastSynced) return null;

  const text = getRelativeTime(lastSynced);
  if (text === 'Just now') return null;

  return (
    <View
      style={styles.badge}
      accessibilityLabel={`Last updated ${text}`}
      accessibilityRole="text"
    >
      <View style={styles.dot} />
      <Ionicons name="time-outline" size={12} color={Colors.light.textTertiary} />
      <Text style={styles.text}>Updated {text}</Text>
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
