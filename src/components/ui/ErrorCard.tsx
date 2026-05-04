import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography, borderRadius } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { Icon } from './Icon';
import { Button } from './Button';

interface ErrorCardProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorCard({
  message = 'Something went wrong. Please try again.',
  onRetry,
}: ErrorCardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container} accessibilityRole="alert">
      <View style={styles.iconCircle}>
        <Icon name="info" size={24} color={colors.error} />
      </View>
      <Text maxFontSizeMultiplier={1.3} style={styles.message}>
        {message}
      </Text>
      {onRetry && (
        <Button
          title="Try again"
          onPress={onRetry}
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
      paddingVertical: spacing['2xl'],
      paddingHorizontal: spacing.xl,
      backgroundColor: colors.errorLight,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.error + '30',
      marginHorizontal: spacing.lg,
    },
    iconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.error + '20',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    message: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      textAlign: 'center',
      lineHeight: 22,
    },
  });
