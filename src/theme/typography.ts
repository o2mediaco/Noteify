import { StyleSheet } from 'react-native';
import { colors } from './colors';

export const fontSizes = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  '2xl': 20,
  '3xl': 24,
  '4xl': 30,
  '5xl': 36,
  '6xl': 48,
};

export const fontWeights = {
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const lineHeights = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
};

export const typography = StyleSheet.create({
  // Headings
  h1: {
    fontSize: fontSizes['5xl'],
    fontWeight: fontWeights.extrabold,
    color: colors.text,
    lineHeight: fontSizes['5xl'] * lineHeights.tight,
  },
  h2: {
    fontSize: fontSizes['4xl'],
    fontWeight: fontWeights.extrabold,
    color: colors.text,
    lineHeight: fontSizes['4xl'] * lineHeights.tight,
  },
  h3: {
    fontSize: fontSizes['3xl'],
    fontWeight: fontWeights.bold,
    color: colors.text,
    lineHeight: fontSizes['3xl'] * lineHeights.tight,
  },
  h4: {
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.semibold,
    color: colors.text,
    lineHeight: fontSizes['2xl'] * lineHeights.tight,
  },
  h5: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    lineHeight: fontSizes.xl * lineHeights.tight,
  },

  // Body text
  body: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.normal,
    color: colors.textSecondary,
    lineHeight: fontSizes.lg * lineHeights.normal,
  },
  bodySmall: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.normal,
    color: colors.textSecondary,
    lineHeight: fontSizes.md * lineHeights.normal,
  },
  bodyLarge: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.normal,
    color: colors.textSecondary,
    lineHeight: fontSizes.xl * lineHeights.normal,
  },

  // Labels and captions
  label: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
    lineHeight: fontSizes.md * lineHeights.normal,
  },
  caption: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.normal,
    color: colors.textLight,
    lineHeight: fontSizes.sm * lineHeights.normal,
  },

  // Special text styles
  button: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semibold,
    color: colors.textOnPrimary,
    lineHeight: fontSizes.lg * lineHeights.tight,
  },
  buttonSmall: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
    color: colors.textOnPrimary,
    lineHeight: fontSizes.md * lineHeights.tight,
  },
  link: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.medium,
    color: colors.primary,
    lineHeight: fontSizes.lg * lineHeights.normal,
  },
});
