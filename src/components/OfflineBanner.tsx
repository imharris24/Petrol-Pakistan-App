import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors, Spacing } from '@/constants/theme';
import { APP_STRINGS } from '@/constants/strings';

export function OfflineBanner() {
  return (
    <View style={styles.container} accessibilityLabel={APP_STRINGS.errors.offline} accessibilityRole="alert">
      <Ionicons name="cloud-offline-outline" size={16} color={Colors.light.warning} />
      <Text style={styles.text}>{APP_STRINGS.errors.offline}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    backgroundColor: Colors.light.warningMuted,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.warning,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.light.warning,
  },
});
