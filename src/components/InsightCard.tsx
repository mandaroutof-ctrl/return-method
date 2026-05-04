/**
 * InsightCard — "Pattern spotted" card for displaying behavioral insights
 *
 * Calm presentation: no urgency, no badges with counts, no red/green.
 * Tap to expand observation text. Dismiss with X button.
 */

import { useState, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { spacing, typography, borderRadius } from '../theme/tokens';
import type { AppColors } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { Icon } from './ui/Icon';
import { hapticMedium } from '../utils/haptics';
import type { PatternInsight } from '../types';

interface InsightCardProps {
  insight: PatternInsight;
  onAcknowledge: (id: string) => void;
  onDismiss: (id: string) => void;
}

export function InsightCard({ insight, onAcknowledge, onDismiss }: InsightCardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [expanded, setExpanded] = useState(false);

  return (
    <Card
      variant="default"
      style={styles.card}
      testID="insight-card"
    >
      <View style={styles.header}>
        <Badge label="PATTERN SPOTTED" variant="accent" />
        <Pressable
          onPress={() => {
            hapticMedium();
            onDismiss(insight.id);
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Dismiss insight"
        >
          <Icon name="close" size={16} color={colors.textTertiary} />
        </Pressable>
      </View>

      <Pressable
        onPress={() => {
          setExpanded(!expanded);
          if (!expanded) {
            hapticMedium();
            onAcknowledge(insight.id);
          }
        }}
        accessibilityRole="button"
        accessibilityLabel={expanded ? 'Collapse insight' : 'Expand insight'}
      >
        <Text
          maxFontSizeMultiplier={1.3}
          style={styles.observationText}
          numberOfLines={expanded ? undefined : 2}
        >
          {insight.observationText}
        </Text>
        {!expanded && insight.observationText.length > 80 && (
          <Text maxFontSizeMultiplier={1.3} style={styles.readMore}>
            Read more
          </Text>
        )}
      </Pressable>
    </Card>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    card: {
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: spacing.sm,
    },
    observationText: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      lineHeight: 24,
    },
    readMore: {
      ...typography.body.sizes.sm,
      color: colors.brand,
      marginTop: spacing.xs,
    },
  });
