import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography, borderRadius } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { Icon, type IconName } from './Icon';
import { Button } from './Button';

interface EmptyStateProps {
  /** Icon displayed in the circle */
  icon: IconName;
  /** Primary message */
  title: string;
  /** Secondary description */
  description?: string;
  /** Optional action button */
  actionLabel?: string;
  /** Action callback */
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container} accessibilityRole="text">
      <View style={styles.iconCircle}>
        <Icon name={icon} size={28} color={colors.brand} />
      </View>
      <Text maxFontSizeMultiplier={1.3} style={styles.title}>
        {title}
      </Text>
      {description && (
        <Text maxFontSizeMultiplier={1.3} style={styles.description}>
          {description}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="secondary"
          size="sm"
          style={{ marginTop: spacing.base }}
        />
      )}
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      paddingVertical: spacing['3xl'],
      paddingHorizontal: spacing.xl,
    },
    iconCircle: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.brandLight,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.base,
    },
    title: {
      ...typography.heading.sizes.h3,
      color: colors.textPrimary,
      textAlign: 'center',
    },
    description: {
      ...typography.body.sizes.md,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: spacing.sm,
      lineHeight: 22,
    },
  });
