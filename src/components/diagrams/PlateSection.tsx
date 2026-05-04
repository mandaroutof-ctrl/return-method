import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography, borderRadius } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

export function PlateSection({
  number,
  label,
  detail,
  size,
}: {
  number: string;
  label: string;
  detail: string;
  size: 'large' | 'medium' | 'small';
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const opacity = size === 'large' ? 1 : size === 'medium' ? 0.8 : 0.6;

  return (
    <View style={[styles.plateItem, { opacity }]}>
      <View style={styles.plateNumber}>
        <Text maxFontSizeMultiplier={1.3} style={styles.plateNumberText}>{number}</Text>
      </View>
      <Text maxFontSizeMultiplier={1.3} style={styles.plateLabel}>{label}</Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.plateDetail}>{detail}</Text>
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  plateItem: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  plateNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  plateNumberText: {
    ...typography.body.sizes.xs,
    color: colors.textInverse,
    fontWeight: '700',
  },
  plateLabel: {
    ...typography.body.sizes.sm,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  plateDetail: {
    ...typography.body.sizes.xs,
    color: colors.textSecondary,
  },
});
