import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import { APP_STRINGS } from '@/constants/strings';

function SkeletonBlock({ style }: { style?: object }) {
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.8, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return <Animated.View style={[styles.skeleton, style, animStyle]} />;
}

export function LoadingSkeleton() {
  return (
    <View
      style={styles.container}
      accessibilityLabel={APP_STRINGS.errors.title}
      accessibilityRole="none"
    >
      <SkeletonBlock style={styles.titleSkeleton} />
      <SkeletonBlock style={styles.dateSkeleton} />

      <View style={styles.heroCard}>
        <SkeletonBlock style={styles.heroIcon} />
        <SkeletonBlock style={styles.heroTitle} />
        <SkeletonBlock style={styles.heroPrice} />
        <SkeletonBlock style={styles.heroChange} />
      </View>

      <View style={styles.miniRow}>
        <SkeletonBlock style={styles.miniCard} />
      </View>

      <SkeletonBlock style={styles.summarySkeleton} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
    padding: Spacing.four,
  },
  skeleton: {
    backgroundColor: Colors.light.backgroundSelected,
    borderRadius: BorderRadius.sm,
  },
  titleSkeleton: {
    width: 180,
    height: 24,
    borderRadius: BorderRadius.sm,
  },
  dateSkeleton: {
    width: 140,
    height: 16,
    borderRadius: BorderRadius.sm,
  },
  heroCard: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
  },
  heroTitle: {
    width: 80,
    height: 14,
  },
  heroPrice: {
    width: 160,
    height: 42,
    borderRadius: BorderRadius.sm,
  },
  heroChange: {
    width: 120,
    height: 28,
    borderRadius: BorderRadius.sm,
  },
  miniRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  miniCard: {
    flex: 1,
    height: 160,
    borderRadius: BorderRadius.lg,
  },
  summarySkeleton: {
    width: '100%',
    height: 100,
    borderRadius: BorderRadius.lg,
  },
});
