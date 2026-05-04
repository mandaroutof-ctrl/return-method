import { useMemo } from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import { spacing } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface DividerProps {
  /** Vertical spacing around the divider */
  spacing?: 'none' | 'sm' | 'md' | 'lg';
  /** Color override */
  color?: string;
  style?: ViewStyle;
}

const spacingMap = {
  none: 0,
  sm: spacing.sm,
  md: spacing.md,
  lg: spacing.base,
};

export function Divider({
  spacing: spacingProp = 'md',
  color,
  style,
}: DividerProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const resolvedColor = color ?? colors.border;
  const marginVertical = spacingMap[spacingProp];

  return (
    <View
      style={[styles.line, { backgroundColor: resolvedColor, marginVertical }, style]}
      accessibilityRole="none"
    />
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    line: {
      height: StyleSheet.hairlineWidth,
      width: '100%',
    },
  });
