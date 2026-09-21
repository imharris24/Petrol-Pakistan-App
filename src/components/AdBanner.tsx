import { useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';

import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import { APP_STRINGS } from '@/constants/strings';

const AD_UNITS = {
  home: __DEV__
    ? 'ca-app-pub-3940256099942544/6300978111'
    : 'ca-app-pub-4954868264164761/9978736793',
  more: __DEV__
    ? 'ca-app-pub-3940256099942544/6300978111'
    : 'ca-app-pub-4954868264164761/8665655120',
} as const;

type Props = {
  placement: 'home' | 'more';
};

let BannerAdComponent: any = null;
let BannerAdSize: any = null;

function loadAdLib() {
  if (BannerAdComponent) return true;
  try {
    const lib = require('react-native-google-mobile-ads');
    BannerAdComponent = lib.BannerAd;
    BannerAdSize = lib.BannerAdSize;
    return true;
  } catch {
    return false;
  }
}

export function AdBanner({ placement }: Props) {
  const bannerRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  const available = loadAdLib();

  if (!available || Platform.OS !== 'android') return null;

  return (
    <View
      style={styles.container}
      accessibilityLabel={APP_STRINGS.accessibility.adBanner}
      accessibilityRole="none"
    >
      {!loaded && (
        <View style={styles.placeholder}>
          <ActivityIndicator size="small" color={Colors.light.textTertiary} />
          <Text style={styles.placeholderText}>Loading ad...</Text>
        </View>
      )}
      <BannerAdComponent
        ref={bannerRef}
        unitId={AD_UNITS[placement]}
        size={BannerAdSize?.ANCHORED_ADAPTIVE_BANNER ?? 'STANDARD_BANNER'}
        onAdLoaded={() => setLoaded(true)}
        onAdFailedToLoad={() => {}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.light.backgroundElement,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  placeholder: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  placeholderText: {
    fontSize: 12,
    color: Colors.light.textTertiary,
  },
});
