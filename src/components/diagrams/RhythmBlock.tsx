import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography, borderRadius } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

export function RhythmBlock({
  label,
  detail,
  time,
  variant,
}: {
  label: string;
  detail: string;
  time: string;
  variant: 'light' | 'brand' | 'accent';
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const bgColor = variant === 'brand' ? colors.brandLight : variant === 'accent' ? colors.accentLight : colors.surfaceElevated;
  const borderColor = variant === 'brand' ? colors.brand : variant === 'accent' ? colors.accent : colors.border;

  return (
    <View style={[styles.rhythmBlock, { backgroundColor: bgColor, borderColor }]}>
      <Text maxFontSizeMultiplier={1.3} style={styles.rhythmTime}>{time}</Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.rhythmLabel}>{label}</Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.rhythmDetail}>{detail}</Text>
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  rhythmBlock: {
    flex: 1,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  rhythmTime: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    fontWeight: '600',
    marginBottom: 2,
  },
  rhythmLabel: {
    ...typography.body.sizes.xs,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  rhythmDetail: {
    ...typography.body.sizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
