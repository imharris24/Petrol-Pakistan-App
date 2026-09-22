import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { APP_STRINGS } from '@/constants/strings';
import { useAdMobInit } from '@/hooks/useAdMobInit';
import { ErrorBoundary } from '@/components/ErrorBoundary';

export default function TabLayout() {
  const colors = Colors.light;
  const insets = useSafeAreaInsets();

  useAdMobInit();

  return (
    <ErrorBoundary>
      <StatusBar style="dark" backgroundColor={Colors.light.backgroundElement} />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textTertiary,
          tabBarStyle: {
            backgroundColor: colors.backgroundElement,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            height: 65 + insets.bottom,
            paddingTop: 8,
            paddingBottom: insets.bottom + 4,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: APP_STRINGS.tabs.home,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color} />
            ),
            tabBarAccessibilityLabel: APP_STRINGS.accessibility.tabHome,
          }}
        />
        <Tabs.Screen
          name="history"
          options={{
            title: APP_STRINGS.tabs.history,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="time-outline" size={size} color={color} />
            ),
            tabBarAccessibilityLabel: APP_STRINGS.accessibility.tabHistory,
          }}
        />
        <Tabs.Screen
          name="stats"
          options={{
            title: APP_STRINGS.tabs.stats,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="bar-chart-outline" size={size} color={color} />
            ),
            tabBarAccessibilityLabel: APP_STRINGS.accessibility.tabStats,
          }}
        />
        <Tabs.Screen
          name="more"
          options={{
            title: APP_STRINGS.tabs.more,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="ellipsis-horizontal" size={size} color={color} />
            ),
            tabBarAccessibilityLabel: APP_STRINGS.accessibility.tabMore,
          }}
        />
        <Tabs.Screen
          name="privacy"
          options={{
            href: null,
          }}
        />
      </Tabs>
    </ErrorBoundary>
  );
}
