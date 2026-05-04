/**
 * CrisisResourceCard — shown when crisis language is detected in coach input.
 *
 * Empathy rules:
 * - No alarm language, no "I noticed you said X"
 * - Warm, grounding tone — not clinical
 * - Dismissable via "I'm OK" button — user agency is a positive signal
 */

import { View, Text, StyleSheet, Linking, Pressable } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { spacing, typography, borderRadius } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { useMemo } from 'react';

interface CrisisResource {
  label: string;
  detail: string;
  phone?: string;
}

const UK_RESOURCES: CrisisResource[] = [
  { label: 'Samaritans', detail: '116 123 (free, 24/7)', phone: '116123' },
  { label: 'Crisis text line', detail: 'Text SHOUT to 85258' },
  { label: 'Emergency', detail: '999', phone: '999' },
];

interface CrisisResourceCardProps {
  onDismiss?: () => void;
}

export function CrisisResourceCard({ onDismiss }: CrisisResourceCardProps = {}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const handlePress = (phone?: string) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  };

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      style={styles.card}
      accessibilityRole="alert"
      accessibilityLabel="Crisis support resources"
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.opening}>
        It sounds like things are really hard right now.
      </Text>

      <Text maxFontSizeMultiplier={1.3} style={styles.prompt}>
        If you're in crisis, please reach out:
      </Text>

      <View style={styles.resources}>
        {UK_RESOURCES.map((r) => (
          <Pressable
            key={r.label}
            style={({ pressed }) => [styles.resourceRow, pressed && r.phone && styles.resourceRowPressed]}
            onPress={() => handlePress(r.phone)}
            accessibilityRole={r.phone ? 'button' : 'text'}
            accessibilityLabel={`${r.label}: ${r.detail}`}
            accessibilityHint={r.phone ? 'Tap to call' : undefined}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.bullet}>•</Text>
            <Text maxFontSizeMultiplier={1.3} style={[styles.resourceText, r.phone && styles.resourceTextTappable]}>
              <Text style={styles.resourceLabel}>{r.label}:</Text>{' '}
              {r.detail}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text maxFontSizeMultiplier={1.3} style={styles.footer}>
        ReturnMethod is here for your eating rhythms, but your safety comes first.
        {'\n'}Please talk to someone you trust or one of the lines above.
      </Text>

      {onDismiss && (
        <Pressable
          onPress={onDismiss}
          style={styles.dismissButton}
          accessibilityRole="button"
          accessibilityLabel="I am OK, dismiss crisis resources"
        >
          <Text maxFontSizeMultiplier={1.3} style={styles.dismissText}>I'm OK</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

function createStyles(colors: AppColors) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      borderLeftWidth: 3,
      borderLeftColor: colors.secondary,
      padding: spacing.md,
      marginHorizontal: spacing.md,
      marginVertical: spacing.sm,
      gap: spacing.sm,
    },
    opening: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      fontWeight: '500',
    },
    prompt: {
      ...typography.body.sizes.md,
      color: colors.textSecondary,
    },
    resources: {
      gap: spacing.xs,
      paddingVertical: spacing.xs,
    },
    resourceRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.xs,
      paddingVertical: 2,
    },
    resourceRowPressed: {
      opacity: 0.7,
    },
    bullet: {
      ...typography.body.sizes.md,
      color: colors.secondary,
      lineHeight: 22,
    },
    resourceText: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      flex: 1,
    },
    resourceTextTappable: {
      color: colors.secondary,
    },
    resourceLabel: {
      fontWeight: '600',
    },
    footer: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
      lineHeight: 18,
    },
    dismissButton: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 44,
    },
    dismissText: {
      ...typography.body.sizes.md,
      color: colors.secondary,
      fontWeight: '500',
    },
  });
}
