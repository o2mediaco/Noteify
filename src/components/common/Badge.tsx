import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, spacing, borderRadius } from '../../theme';

type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  style,
}) => {
  return (
    <View style={[styles.base, styles[variant], styles[`size_${size}`], style]}>
      {icon}
      <Text style={[styles.text, styles[`text_${variant}`], styles[`textSize_${size}`]]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: borderRadius.full,
  },

  // Sizes
  size_sm: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  size_md: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },

  // Variants — semi-transparent backgrounds for dark theme
  primary: {
    backgroundColor: 'rgba(124, 92, 252, 0.2)',
  },
  secondary: {
    backgroundColor: 'rgba(34, 211, 238, 0.2)',
  },
  success: {
    backgroundColor: 'rgba(74, 222, 128, 0.2)',
  },
  warning: {
    backgroundColor: 'rgba(251, 191, 36, 0.2)',
  },
  error: {
    backgroundColor: 'rgba(255, 90, 90, 0.2)',
  },
  info: {
    backgroundColor: 'rgba(34, 211, 238, 0.2)',
  },

  // Text
  text: {
    fontWeight: '600',
  },
  text_primary: {
    color: colors.primaryLight,
  },
  text_secondary: {
    color: colors.secondaryLight,
  },
  text_success: {
    color: colors.success,
  },
  text_warning: {
    color: colors.warning,
  },
  text_error: {
    color: colors.error,
  },
  text_info: {
    color: colors.secondary,
  },

  // Text sizes
  textSize_sm: {
    fontSize: 10,
  },
  textSize_md: {
    fontSize: 12,
  },
});

export default Badge;
