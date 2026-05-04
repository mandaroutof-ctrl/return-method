import { View, Text, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useEffect, useMemo } from 'react';
import { router } from 'expo-router';
import { spacing, typography } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { trackScreen } from '../../src/services/analytics';
import { ScreenLayout } from '../../src/components/ui/ScreenLayout';
import { Card } from '../../src/components/ui/Card';
import { Icon, type IconName } from '../../src/components/ui/Icon';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { useEntranceAnimation } from '../../src/hooks/useEntranceAnimation';

interface ToolCardData {
  icon: IconName;
  iconBg: string;
  iconColor: string;
  title: string;
  desc: string;
  route: string;
}

interface PrimaryToolData {
  icon: IconName;
  title: string;
  desc: string;
  cta: string;
  route: string;
}

function getPrimaryTool(colors: AppColors): PrimaryToolData {
  return {
    icon: 'plate',
    title: 'Build your plate',
    desc: 'Start here. Protein first, vegetables next, one carb, fats purposeful. Takes 2 minutes.',
    cta: 'Open Plate Builder',
    route: '/eat/plate-builder',
  };
}

function getTools(colors: AppColors): ToolCardData[] {
  return [
    {
      icon: 'log',
      iconBg: colors.secondaryLight,
      iconColor: colors.secondary,
      title: 'Log a Meal',
      desc: 'Quick log: points, protein palms, vegetables. Takes 30 seconds.',
      route: '/eat/meal-logger',
    },
    {
      icon: 'craving',
      iconBg: colors.accentLight,
      iconColor: colors.accent,
      title: 'Craving Redirector',
      desc: 'Find what your body actually needs and what to eat instead.',
      route: '/eat/craving-redirector',
    },
    {
      icon: 'book',
      iconBg: colors.brandLight,
      iconColor: colors.brandMuted,
      title: 'Recipes',
      desc: '25 UK recipes with points, protein, and plate formula built in.',
      route: '/eat/recipes',
    },
    {
      icon: 'restaurant',
      iconBg: colors.accentLight,
      iconColor: colors.accentMuted,
      title: 'Restaurant Mode',
      desc: 'UK chain menus with points + cuisine guides. Find protein, add veg, choose one carb.',
      route: '/eat/restaurant-mode',
    },
  ];
}

const FORMULA_STEPS = [
  { number: '1', label: 'Protein first', detail: '1-2 palm portions' },
  { number: '2', label: 'Vegetables next', detail: '2 fists, zero points' },
  { number: '3', label: 'Carbs last', detail: 'One source per meal' },
  { number: '4', label: 'Fats purposeful', detail: 'Intentional, not accidental' },
];

export default function EatScreen() {
  const { enter } = useEntranceAnimation();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const tools = useMemo(() => getTools(colors), [colors]);
  const primary = useMemo(() => getPrimaryTool(colors), [colors]);

  useEffect(() => {
    trackScreen('Eat');
  }, []);

  return (
    <ScreenLayout
      title="Eat"
      subtitle="Structure tools for building meals."
      headerColors={[colors.accentLight, colors.background]}
    >
      {/* Primary Action — Plate Builder */}
      <Animated.View entering={enter(60)}>
        <Card variant="brand" onPress={() => router.push(primary.route as any)} accessibilityLabel={primary.title}>
          <View style={styles.primaryRow}>
            <View style={[styles.primaryIcon, { backgroundColor: colors.brand }]}>
              <Icon name={primary.icon} size={26} color={colors.textInverse} />
            </View>
            <View style={styles.primaryContent}>
              <Text maxFontSizeMultiplier={1.3} style={styles.primaryTitle}>{primary.title}</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.primaryDesc}>{primary.desc}</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.primaryCta}>{primary.cta} →</Text>
            </View>
          </View>
        </Card>
      </Animated.View>

      {/* Secondary Tools */}
      <Animated.View entering={enter(120)} style={styles.cardGrid}>
        {tools.map((tool) => (
          <Card
            key={tool.route}
            variant="elevated"
            onPress={() => router.push(tool.route as any)}
            accessibilityLabel={tool.title}
          >
            <View style={styles.toolRow}>
              <View style={[styles.iconCircle, { backgroundColor: tool.iconBg }]}>
                <Icon name={tool.icon} size={22} color={tool.iconColor} />
              </View>
              <View style={styles.toolContent}>
                <Text maxFontSizeMultiplier={1.3} style={styles.cardTitle}>{tool.title}</Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.cardDesc}>{tool.desc}</Text>
              </View>
              <Icon name="chevronRight" size={18} color={colors.textTertiary} />
            </View>
          </Card>
        ))}
      </Animated.View>

      {/* The Plate Formula Reference */}
      <Animated.View entering={enter(160)}>
        <Card variant="brand">
          <SectionHeader icon="target" label="THE PLATE FORMULA" iconColor={colors.brand} />
          <View style={styles.formulaSteps}>
            {FORMULA_STEPS.map((step) => (
              <View key={step.number} style={styles.formulaStep}>
                <View style={styles.stepCircle}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.stepNumber}>{step.number}</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.stepLabel}>{step.label}</Text>
                  <Text maxFontSizeMultiplier={1.3} style={styles.stepDetail}>{step.detail}</Text>
                </View>
              </View>
            ))}
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.formulaNote}>
            This is your selection order — what goes on the plate — not the order you chew.
          </Text>
        </Card>
      </Animated.View>
    </ScreenLayout>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    cardGrid: { gap: spacing.sm },

    // Primary action card
    primaryRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
    primaryIcon: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center' },
    primaryContent: { flex: 1 },
    primaryTitle: { ...typography.heading.sizes.h2, color: colors.brand, marginBottom: spacing.xs },
    primaryDesc: { ...typography.body.sizes.sm, color: colors.textSecondary, lineHeight: 20, marginBottom: spacing.sm },
    primaryCta: { ...typography.label.sizes.md, color: colors.brand, fontWeight: '600' },

    // Tool cards
    toolRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    iconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      justifyContent: 'center',
      alignItems: 'center',
    },
    toolContent: { flex: 1 },
    cardTitle: {
      ...typography.heading.sizes.h3,
      color: colors.textPrimary,
      marginBottom: spacing.xs,
    },
    cardDesc: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
      lineHeight: 20,
    },

    // Formula
    formulaSteps: { gap: spacing.md },
    formulaStep: { flexDirection: 'row', alignItems: 'center' },
    stepCircle: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.brand,
      justifyContent: 'center',
      alignItems: 'center',
    },
    stepNumber: {
      ...typography.body.sizes.sm,
      color: colors.textInverse,
      fontWeight: '700',
    },
    stepContent: { marginLeft: spacing.md },
    stepLabel: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      fontWeight: '600',
    },
    stepDetail: { ...typography.body.sizes.sm, color: colors.textSecondary },
    formulaNote: {
      ...typography.body.sizes.xs,
      color: colors.brandMuted,
      marginTop: spacing.base,
      fontStyle: 'italic',
    },
  });
