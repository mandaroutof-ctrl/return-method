import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { Icon, type IconName } from './Icon';

interface SectionHeaderProps {
  /** Icon displayed before the label */
  icon: IconName;
  /** Uppercase label text */
  label: string;
  /** Icon color override. Defaults to brand */
  iconColor?: string;
}

export function SectionHeader({
  icon,
  label,
  iconColor,
}: SectionHeaderProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <Icon name={icon} size={18} color={iconColor ?? colors.brand} />
      <Text maxFontSizeMultiplier={1.3} style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.md,
    },
    label: {
      ...typography.label.sizes.sm,
      color: colors.textTertiary,
    },
  });
