import { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { router } from 'expo-router';
import { spacing, typography, borderRadius } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { useEntranceAnimation } from '../../src/hooks/useEntranceAnimation';
import { Icon } from '../../src/components/ui/Icon';
import { cravingRedirects } from '../../src/data/cravings';
import { trackScreen, trackCravingRedirectUsed } from '../../src/services/analytics';

export default function CravingRedirectorScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { enter } = useEntranceAnimation();

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selected = selectedIndex !== null ? cravingRedirects[selectedIndex] : null;

  useEffect(() => {
    trackScreen('CravingRedirector');
  }, []);

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={[colors.brandLight, colors.background]} style={styles.headerGradient}>
        <SafeAreaView edges={['top']}>
          <Animated.View entering={enter(0)} style={styles.headerRow}>
            <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
              <Icon name="close" size={24} color={colors.textPrimary} />
            </Pressable>
            <View style={styles.headerText}>
              <Text maxFontSizeMultiplier={1.3} style={styles.title}>Craving Redirector</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.subtitle}>
                Find what your body actually needs.
              </Text>
            </View>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {selected ? (
          // Detail view
          <View>
            <Pressable
              style={styles.backRow}
              onPress={() => setSelectedIndex(null)}
              accessibilityRole="button"
              accessibilityLabel="Back to all cravings"
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.backText}>← All cravings</Text>
            </Pressable>

            <View style={styles.detailCard}>
              <Text style={styles.detailCraving}>
                Craving: {selected.craving}
              </Text>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>WHAT YOUR BODY NEEDS</Text>
                <Text style={styles.detailValue}>{selected.youNeed}</Text>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>TRY THIS INSTEAD</Text>
                <Text style={styles.detailValue}>
                  {selected.eatThisInstead}
                </Text>
              </View>

              <View style={styles.whyCard}>
                <Text style={styles.whyLabel}>WHY THIS WORKS</Text>
                <Text style={styles.whyText}>{selected.whyThisWorks}</Text>
              </View>
            </View>

            <View style={styles.reminderCard}>
              <Text style={styles.reminderText}>
                Nothing is forbidden. If you still want the original craving
                after trying the alternative, have it — within your points,
                intentionally. This is a tool, not a rule.
              </Text>
            </View>
          </View>
        ) : (
          // Grid view
          <View>
            <Text style={styles.instruction}>
              What are you craving right now?
            </Text>
            <View style={styles.grid}>
              {cravingRedirects.map((item, i) => (
                <Pressable
                  key={item.craving}
                  style={styles.cravingCard}
                  onPress={() => {
                    setSelectedIndex(i);
                    trackCravingRedirectUsed(item.craving);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Craving: ${item.craving}. You might need: ${item.youNeed}`}
                >
                  <Text maxFontSizeMultiplier={1.3} style={styles.cravingName}>{item.craving}</Text>
                  <Text maxFontSizeMultiplier={1.3} style={styles.cravingHint}>
                    You might need: {item.youNeed}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  headerGradient: {
    paddingBottom: spacing.base,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  title: {
    ...typography.heading.sizes.h2,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },

  scroll: {
    padding: spacing.xl,
    paddingBottom: spacing['5xl'],
  },

  instruction: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.base,
  },

  // Grid
  grid: { gap: spacing.sm },
  cravingCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cravingName: {
    ...typography.body.sizes.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  cravingHint: {
    ...typography.body.sizes.sm,
    color: colors.textTertiary,
    marginTop: spacing.xs,
  },

  // Back
  backRow: {
    marginBottom: spacing.base,
  },
  backText: {
    ...typography.body.sizes.md,
    color: colors.brand,
    fontWeight: '500',
  },

  // Detail
  detailCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailCraving: {
    ...typography.heading.sizes.h2,
    color: colors.textPrimary,
    marginBottom: spacing.xl,
  },
  detailSection: {
    marginBottom: spacing.xl,
  },
  detailLabel: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  detailValue: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    lineHeight: 24,
  },

  whyCard: {
    backgroundColor: colors.brandLight,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    marginTop: spacing.sm,
  },
  whyLabel: {
    ...typography.body.sizes.xs,
    color: colors.brand,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  whyText: {
    ...typography.body.sizes.sm,
    color: colors.textPrimary,
    lineHeight: 20,
  },

  reminderCard: {
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginTop: spacing.base,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  reminderText: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    fontStyle: 'italic',
  },
});
