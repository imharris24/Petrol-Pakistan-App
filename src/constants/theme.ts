import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1D1D1B',
    textSecondary: '#58595B',
    textTertiary: '#929497',
    background: '#F5F5F5',
    backgroundElement: '#FFFFFF',
    backgroundElevated: '#FFFFFF',
    backgroundSelected: '#EDEDED',
    border: '#E0E0E0',
    borderLight: '#F0F0F0',
    accent: '#2563EB',
    accentMuted: '#EFF6FF',
    destructive: '#DC2626',
    destructiveMuted: '#FEF2F2',
    positive: '#16A34A',
    positiveMuted: '#F0FDF4',
    warning: '#F59E0B',
    warningMuted: '#FFFBEB',
    info: '#2563EB',
    infoMuted: '#EFF6FF',
    petrol: '#F59E0B',
    petrolMuted: '#FFFBEB',
    diesel: '#2563EB',
    dieselMuted: '#EFF6FF',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
  eight: 64,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 480;
