export const colors = {
  // Primary palette — Purple & Cyan (Turbo.ai-inspired dark theme)
  primary: '#7C5CFC',
  primaryLight: '#A78BFA',
  primaryDark: '#6344E0',

  secondary: '#22D3EE',
  secondaryLight: '#67E8F9',
  secondaryDark: '#06B6D4',

  // Backgrounds
  background: '#0A0A0F',
  surface: '#14141F',
  surfaceLight: '#1E1E2E',

  // Text colors
  text: '#F9FAFB',
  textSecondary: '#9CA3AF',
  textLight: '#6B7280',
  textOnPrimary: '#FFFFFF',

  // Accent colors
  accent: '#F472B6',
  accentLight: '#F9A8D4',

  // Semantic colors
  success: '#4ADE80',
  successLight: '#86EFAC',
  error: '#FF5A5A',
  errorLight: '#FCA5A5',
  warning: '#FBBF24',
  warningLight: '#FDE68A',
  info: '#22D3EE',

  // Gamification colors
  gold: '#F59E0B',
  silver: '#9CA3AF',
  bronze: '#F97316',
  gems: '#A855F7',

  // UI elements
  border: 'rgba(255, 255, 255, 0.08)',
  borderDark: 'rgba(255, 255, 255, 0.15)',
  shadow: 'rgba(124, 92, 252, 0.15)',
  overlay: 'rgba(0, 0, 0, 0.7)',

  // Gradients (as arrays for LinearGradient)
  gradientPrimary: ['#7C5CFC', '#22D3EE'],
  gradientSuccess: ['#4ADE80', '#22D3EE'],
  gradientAccent: ['#7C5CFC', '#F472B6'],
};

export type ColorKeys = keyof typeof colors;
