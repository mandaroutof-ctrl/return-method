/**
 * BaselineProgress — Quiet note showing EMA baseline progress
 *
 * "Learning your patterns — Day X/21"
 * Not a progress bar — just a subtle text indicator.
 */

import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography } from '../theme/tokens';
import type { AppColors } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from './ui/Icon';

interface BaselineProgressProps {
  currentDay: number;
  totalDays?: number;
}

export function BaselineProgress({ currentDay, totalDays = 21 }: BaselineProgressProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container} accessibilityLabel={`Learning your patterns. Day ${currentDay} of ${totalDays}`}>
      <Icon name="search" size={14} color={colors.textTertiary} />
      <Text maxFontSizeMultiplier={1.3} style={styles.text}>
        Learning your patterns {'\u2014'} Day {currentDay}/{totalDays}
      </Text>
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      paddingVertical: spacing.sm,
    },
    text: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
    },
  });
