import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdBanner } from '@/components/AdBanner';
import { BorderRadius, Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { APP_STRINGS } from '@/constants/strings';

const appIcon = require('../../assets/images/icon.png');
const peachxIcon = require('../../assets/images/PeachX.png');

export default function MoreScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.three }]}>
        <Text style={styles.headerTitle}>{APP_STRINGS.screens.more}</Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Spacing.eight },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Animated.View entering={FadeInDown.delay(100).duration(400)}>
            <View style={styles.card}>
              <View style={styles.appInfo}>
                <Image source={appIcon} style={styles.appIcon} contentFit="contain" />
                <View style={styles.appTextWrap}>
                  <Text style={styles.appName}>{APP_STRINGS.appName}</Text>
                  <Text style={styles.appSubtitle}>{APP_STRINGS.appSubtitle}</Text>
                </View>
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(150).duration(400)}>
            <Pressable
              style={styles.card}
              onPress={() => router.push('/privacy')}
              accessibilityLabel={APP_STRINGS.buttons.viewPrivacy}
              accessibilityRole="button"
            >
              <View style={styles.privacyRow}>
                <View style={styles.privacyIconWrap}>
                  <Ionicons name="shield-checkmark-outline" size={24} color={Colors.light.accent} />
                </View>
                <View style={styles.privacyTextWrap}>
                  <Text style={styles.privacyTitle}>{APP_STRINGS.screens.privacy}</Text>
                  <Text style={styles.privacySubtitle}>{APP_STRINGS.buttons.viewPrivacy}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.light.textTertiary} />
              </View>
            </Pressable>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(400)}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{APP_STRINGS.sections.dataAttribution}</Text>
              <View style={styles.attrCard}>
                <Text style={styles.attrText}>{APP_STRINGS.attribution.line1}</Text>
                <View style={styles.divider} />
                <Text style={styles.attrText}>{APP_STRINGS.attribution.line2}</Text>
                <View style={styles.divider} />
                <Text style={styles.attrText}>{APP_STRINGS.attribution.line3}</Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(250).duration(400)}>
            <AdBanner placement="more" />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).duration(400)}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{APP_STRINGS.sections.developedBy}</Text>
              <View style={styles.devRow}>
                <Image source={peachxIcon} style={styles.devIcon} contentFit="cover" />
                <View style={styles.devTextWrap}>
                  <Text style={styles.devName}>{APP_STRINGS.developer}</Text>
                  <Text style={styles.devUrl}>{APP_STRINGS.developerUrl}</Text>
                </View>
                <Ionicons name="open-outline" size={16} color={Colors.light.textTertiary} />
              </View>
            </View>
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.light.text,
    letterSpacing: -0.5,
  },
  scrollContent: {
    alignItems: 'center',
  },
  content: {
    flex: 1,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  card: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  appInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  appIcon: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  appTextWrap: {
    flex: 1,
  },
  appName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.light.text,
  },
  appSubtitle: {
    fontSize: 13,
    color: Colors.light.textTertiary,
    marginTop: 2,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  privacyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.light.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privacyTextWrap: {
    flex: 1,
  },
  privacyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
  },
  privacySubtitle: {
    fontSize: 12,
    color: Colors.light.textTertiary,
    marginTop: 2,
  },
  section: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.light.textTertiary,
    letterSpacing: 1.2,
    marginBottom: Spacing.two,
  },
  attrCard: {
    gap: Spacing.two,
  },
  attrText: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.borderLight,
  },
  devRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  devIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  devTextWrap: {
    flex: 1,
  },
  devName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.light.text,
  },
  devUrl: {
    fontSize: 12,
    color: Colors.light.textTertiary,
    marginTop: 1,
  },
});
