import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';

const baseFontFamily = 'Inter_400Regular';

export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#0B8F8F',
    secondary: '#1F4E79',
    accent: '#F59E0B',
    background: '#F4F7FB',
    surface: '#FFFFFF',
    surfaceVariant: '#EAF2F6',
    text: '#0F172A',
    muted: '#64748B',
    error: '#DC2626',
    success: '#16A34A',
    warning: '#F59E0B',
    disabled: '#CBD5E1'
  },
  roundness: 24,
  fonts: {
    ...MD3LightTheme.fonts,
    displayLarge: { ...MD3LightTheme.fonts.displayLarge, fontFamily: baseFontFamily },
    displayMedium: { ...MD3LightTheme.fonts.displayMedium, fontFamily: baseFontFamily },
    displaySmall: { ...MD3LightTheme.fonts.displaySmall, fontFamily: baseFontFamily },
    headlineLarge: { ...MD3LightTheme.fonts.headlineLarge, fontFamily: baseFontFamily },
    headlineMedium: { ...MD3LightTheme.fonts.headlineMedium, fontFamily: baseFontFamily },
    headlineSmall: { ...MD3LightTheme.fonts.headlineSmall, fontFamily: baseFontFamily },
    titleLarge: { ...MD3LightTheme.fonts.titleLarge, fontFamily: baseFontFamily },
    titleMedium: { ...MD3LightTheme.fonts.titleMedium, fontFamily: baseFontFamily },
    titleSmall: { ...MD3LightTheme.fonts.titleSmall, fontFamily: baseFontFamily },
    bodyLarge: { ...MD3LightTheme.fonts.bodyLarge, fontFamily: baseFontFamily },
    bodyMedium: { ...MD3LightTheme.fonts.bodyMedium, fontFamily: baseFontFamily },
    bodySmall: { ...MD3LightTheme.fonts.bodySmall, fontFamily: baseFontFamily },
    labelLarge: { ...MD3LightTheme.fonts.labelLarge, fontFamily: baseFontFamily },
    labelMedium: { ...MD3LightTheme.fonts.labelMedium, fontFamily: baseFontFamily },
    labelSmall: { ...MD3LightTheme.fonts.labelSmall, fontFamily: baseFontFamily }
  }
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#0B8F8F',
    secondary: '#7DD3FC',
    accent: '#F59E0B',
    background: '#020817',
    surface: '#0F172A',
    surfaceVariant: '#111827',
    text: '#E2E8F0',
    muted: '#94A3B8',
    error: '#F87171',
    success: '#4ADE80',
    warning: '#FBBF24',
    disabled: '#475569'
  },
  roundness: 24,
  fonts: {
    ...MD3DarkTheme.fonts,
    displayLarge: { ...MD3DarkTheme.fonts.displayLarge, fontFamily: baseFontFamily },
    displayMedium: { ...MD3DarkTheme.fonts.displayMedium, fontFamily: baseFontFamily },
    displaySmall: { ...MD3DarkTheme.fonts.displaySmall, fontFamily: baseFontFamily },
    headlineLarge: { ...MD3DarkTheme.fonts.headlineLarge, fontFamily: baseFontFamily },
    headlineMedium: { ...MD3DarkTheme.fonts.headlineMedium, fontFamily: baseFontFamily },
    headlineSmall: { ...MD3DarkTheme.fonts.headlineSmall, fontFamily: baseFontFamily },
    titleLarge: { ...MD3DarkTheme.fonts.titleLarge, fontFamily: baseFontFamily },
    titleMedium: { ...MD3DarkTheme.fonts.titleMedium, fontFamily: baseFontFamily },
    titleSmall: { ...MD3DarkTheme.fonts.titleSmall, fontFamily: baseFontFamily },
    bodyLarge: { ...MD3DarkTheme.fonts.bodyLarge, fontFamily: baseFontFamily },
    bodyMedium: { ...MD3DarkTheme.fonts.bodyMedium, fontFamily: baseFontFamily },
    bodySmall: { ...MD3DarkTheme.fonts.bodySmall, fontFamily: baseFontFamily },
    labelLarge: { ...MD3DarkTheme.fonts.labelLarge, fontFamily: baseFontFamily },
    labelMedium: { ...MD3DarkTheme.fonts.labelMedium, fontFamily: baseFontFamily },
    labelSmall: { ...MD3DarkTheme.fonts.labelSmall, fontFamily: baseFontFamily }
  }
};

export const theme = lightTheme;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28
};

export const palette = {
  primary: '#0B8F8F',
  primaryDark: '#0A6F75',
  secondary: '#1F4E79',
  accent: '#F59E0B',
  background: '#F4F7FB',
  white: '#FFFFFF',
  text: '#0F172A',
  muted: '#64748B',
  border: '#DDE7F0',
  success: '#16A34A',
  danger: '#DC2626'
};
