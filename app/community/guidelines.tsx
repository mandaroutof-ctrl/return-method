/**
 * Community — Guidelines
 *
 * Five rules, plain language, no lecturing tone.
 */

import { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ScrollView } from 'react-native';
import { spacing, typography, borderRadius } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { Icon } from '../../src/components/ui/Icon';

const RULES = [
  {
    number: '1',
    text: 'Use your display name — not your real name.',
  },
  {
    number: '2',
    text: 'Share observations. Advice-giving is for coaches, not communities.',
  },
  {
    number: '3',
    text: 'No food morality — no good/bad food, no labelling meals.',
  },
  {
    number: '4',
    text: 'No promotions or external links.',
  },
  {
    number: '5',
    text: "If you're in crisis, support is always here.",
    crisis: true,
  },
];

export default function GuidelinesScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Icon name="chevronLeft" size={20} color={colors.textPrimary} />
        </Pressable>
        <Text maxFontSizeMultiplier={1.3} style={styles.headerTitle} accessibilityRole="header">
          Community guidelines
        </Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text maxFontSizeMultiplier={1.3} style={styles.intro}>
          This is a space for honest observations — not advice, not judgement.
        </Text>

        <View style={styles.rules}>
          {RULES.map((rule) => (
            <View key={rule.number} style={styles.rule}>
              <View style={styles.ruleNumber}>
                <Text maxFontSizeMultiplier={1.3} style={styles.ruleNumberText}>{rule.number}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text maxFontSizeMultiplier={1.3} style={styles.ruleText}>{rule.text}</Text>
                {rule.crisis && (
                  <View style={styles.crisisLinks}>
                    <Pressable
                      onPress={() => Linking.openURL('tel:116123')}
                      accessibilityRole="button"
                      accessibilityLabel="Call Samaritans 116 123"
                    >
                      <Text maxFontSizeMultiplier={1.3} style={styles.crisisLink}>
                        Samaritans: 116 123
                      </Text>
                    </Pressable>
                    <Text maxFontSizeMultiplier={1.3} style={styles.crisisText}>
                      Text SHOUT to 85258
                    </Text>
                    <Pressable
                      onPress={() => Linking.openURL('tel:999')}
                      accessibilityRole="button"
                      accessibilityLabel="Call emergency services 999"
                    >
                      <Text maxFontSizeMultiplier={1.3} style={styles.crisisLink}>
                        Emergency: 999
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>

        <Text maxFontSizeMultiplier={1.3} style={styles.footer}>
          Posts that don't follow these guidelines may be removed by our moderation team.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: AppColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: { ...typography.heading.sizes.h3, color: colors.textPrimary },
    content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing['5xl'] },
    intro: {
      ...typography.body.sizes.md,
      color: colors.textSecondary,
      lineHeight: 22,
    },
    rules: { gap: spacing.md },
    rule: {
      flexDirection: 'row',
      gap: spacing.md,
      alignItems: 'flex-start',
      backgroundColor: colors.surface,
      borderRadius: borderRadius.md,
      padding: spacing.md,
    },
    ruleNumber: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.brandLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    ruleNumberText: {
      ...typography.body.sizes.sm,
      color: colors.brand,
      fontWeight: '700',
    },
    ruleText: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      lineHeight: 22,
    },
    crisisLinks: { marginTop: spacing.sm, gap: spacing.xs },
    crisisLink: {
      ...typography.body.sizes.sm,
      color: colors.secondary,
      fontWeight: '500',
    },
    crisisText: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
    },
    footer: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
      textAlign: 'center',
      lineHeight: 18,
    },
  });
}
