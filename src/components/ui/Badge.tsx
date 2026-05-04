import { View, Text, StyleSheet } from 'react-native';
import { spacing, borderRadius, typography } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'brand' | 'accent' | 'success' | 'muted' | 'info';
  size?: 'sm' | 'md';
  testID?: string;
}

export function Badge({ label, variant = 'default', size = 'sm', testID }: BadgeProps) {
  const { colors } = useTheme();
  const variantStyle = getVariantStyle(variant, colors);

  return (
    <View
      style={[styles.base, size === 'md' && styles.md, variantStyle.container]}
      accessibilityRole="text"
      accessibilityLabel={`${variant !== 'default' ? variant.charAt(0).toUpperCase() + variant.slice(1) + ': ' : ''}${label}`}
      testID={testID}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.text, size === 'md' && styles.textMd, variantStyle.text]}>{label}</Text>
    </View>
  );
}

function getVariantStyle(variant: BadgeProps['variant'], colors: AppColors) {
  switch (variant) {
    case 'brand':
      return {
        container: { backgroundColor: colors.brandLight },
        text: { color: colors.brand },
      };
    case 'accent':
      return {
        container: { backgroundColor: colors.accentLight },
        text: { color: colors.accent },
      };
    case 'success':
      return {
        container: { backgroundColor: colors.brandLight },
        text: { color: colors.success },
      };
    case 'info':
      return {
        container: { backgroundColor: colors.secondaryLight },
        text: { color: colors.secondary },
      };
    case 'muted':
      return {
        container: { backgroundColor: colors.surfaceElevated },
        text: { color: colors.textTertiary },
      };
    default:
      return {
        container: { backgroundColor: colors.surfaceMuted },
        text: { color: colors.textSecondary },
      };
  }
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
  },
  md: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  text: {
    ...typography.label.sizes.sm,
    fontSize: 10,
  },
  textMd: {
    ...typography.label.sizes.md,
  },
});
