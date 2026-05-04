import { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  useAnimatedReaction,
  runOnJS,
  useReducedMotion,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { spacing, borderRadius, typography } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { ProgressRing } from './ProgressRing';
import { Icon } from './Icon';

interface AnalyticsCardProps {
  pointsRemaining: number;
  pointsUsed: number;
  pointsBudget: number;
  proteinPalms: number;
}

export function AnalyticsCard({
  pointsRemaining,
  pointsUsed,
  pointsBudget,
  proteinPalms,
}: AnalyticsCardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const progress = pointsBudget > 0 ? pointsUsed / pointsBudget : 0;
  const progressPct = Math.round(progress * 100);
  const reduced = useReducedMotion();

  // Animated count-up for hero number
  const countAnim = useSharedValue(0);
  const [displayCount, setDisplayCount] = useState(0);

  const updateDisplay = useCallback((val: number) => {
    setDisplayCount(Math.round(val));
  }, []);

  useAnimatedReaction(
    () => countAnim.value,
    (current) => {
      runOnJS(updateDisplay)(current);
    },
    [countAnim]
  );

  // Animated progress bar width
  const barWidth = useSharedValue(0);

  // Stats row staggered entry
  const stat1Opacity = useSharedValue(0);
  const stat1Y = useSharedValue(12);
  const stat2Opacity = useSharedValue(0);
  const stat2Y = useSharedValue(12);
  const stat3Opacity = useSharedValue(0);
  const stat3Y = useSharedValue(12);

  useEffect(() => {
    if (reduced) {
      countAnim.value = pointsRemaining;
      barWidth.value = progressPct;
      stat1Opacity.value = 1;
      stat1Y.value = 0;
      stat2Opacity.value = 1;
      stat2Y.value = 0;
      stat3Opacity.value = 1;
      stat3Y.value = 0;
      return;
    }

    // Count-up animation
    countAnim.value = withTiming(pointsRemaining, {
      duration: 800,
      easing: Easing.out(Easing.cubic),
    });

    // Progress bar fill animation
    barWidth.value = withDelay(
      200,
      withSpring(progressPct, { damping: 18, stiffness: 80 })
    );

    // Staggered stats entry
    stat1Opacity.value = withDelay(400, withTiming(1, { duration: 300 }));
    stat1Y.value = withDelay(400, withSpring(0, { damping: 15, stiffness: 120 }));
    stat2Opacity.value = withDelay(480, withTiming(1, { duration: 300 }));
    stat2Y.value = withDelay(480, withSpring(0, { damping: 15, stiffness: 120 }));
    stat3Opacity.value = withDelay(560, withTiming(1, { duration: 300 }));
    stat3Y.value = withDelay(560, withSpring(0, { damping: 15, stiffness: 120 }));
  }, [pointsRemaining, progressPct, reduced]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${Math.min(barWidth.value, 100)}%`,
  }));

  const stat1Style = useAnimatedStyle(() => ({
    opacity: stat1Opacity.value,
    transform: [{ translateY: stat1Y.value }],
  }));
  const stat2Style = useAnimatedStyle(() => ({
    opacity: stat2Opacity.value,
    transform: [{ translateY: stat2Y.value }],
  }));
  const stat3Style = useAnimatedStyle(() => ({
    opacity: stat3Opacity.value,
    transform: [{ translateY: stat3Y.value }],
  }));

  // Progress-based background tint
  const bgTint = progress > 0.8
    ? 'rgba(224, 138, 82, 0.06)'   // Warm when running low
    : progress > 0.5
      ? 'rgba(26, 107, 90, 0.04)'  // Subtle brand
      : 'rgba(26, 107, 90, 0.02)'; // Very subtle

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[bgTint, 'rgba(255, 255, 255, 0.95)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Hero metric row */}
      <View style={styles.heroRow}>
        <View style={[
          styles.ringWrapper,
          progress >= 0.5 && !reduced && styles.ringGlow,
        ]}>
          <ProgressRing
            progress={progress}
            size={96}
            strokeWidth={9}
            color={progress > 0.9 ? colors.accent : colors.brand}
            label={`${displayCount}`}
            sublabel="remaining"
          />
        </View>

        <View style={styles.heroDetails}>
          <Text
            maxFontSizeMultiplier={1.3}
            style={styles.heroLabel}
          >
            DAILY POINTS
          </Text>
          <Text
            maxFontSizeMultiplier={1.3}
            style={styles.heroPercentage}
          >
            {progressPct}% used
          </Text>

          {/* Animated progress bar */}
          <View style={styles.barTrack}>
            <Animated.View style={[styles.barFillContainer, barStyle]}>
              <LinearGradient
                colors={
                  progress > 0.9
                    ? [colors.accent, colors.accentMuted]
                    : [colors.brand, colors.brandMuted]
                }
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.barGradient}
              />
            </Animated.View>
          </View>
        </View>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Stats row — staggered entry */}
      <View style={styles.statsRow}>
        <Animated.View style={[styles.stat, stat1Style]}>
          <View style={styles.statIconRow}>
            <View style={[styles.statDot, { backgroundColor: colors.brand }]} />
            <Text maxFontSizeMultiplier={1.3} style={styles.statLabel}>Consumed</Text>
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.statValue}>{pointsUsed}</Text>
        </Animated.View>

        <View style={styles.statDivider} />

        <Animated.View style={[styles.stat, stat2Style]}>
          <View style={styles.statIconRow}>
            <View style={[styles.statDot, { backgroundColor: colors.surfaceMuted }]} />
            <Text maxFontSizeMultiplier={1.3} style={styles.statLabel}>Budget</Text>
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.statValue}>{pointsBudget}</Text>
        </Animated.View>

        <View style={styles.statDivider} />

        <Animated.View style={[styles.stat, stat3Style]}>
          <View style={styles.statIconRow}>
            <Icon name="target" size={12} color={colors.brandMuted} />
            <Text maxFontSizeMultiplier={1.3} style={styles.statLabel}>Protein</Text>
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.statValue}>{proteinPalms}/4</Text>
          <View style={styles.proteinDots}>
            {[1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={[
                  styles.proteinDot,
                  i <= proteinPalms && styles.proteinDotFilled,
                ]}
              />
            ))}
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: {
      borderRadius: borderRadius.xl,
      overflow: 'hidden',
      backgroundColor: colors.surface,
      padding: spacing.lg,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
      elevation: 5,
      borderWidth: 1,
      borderColor: 'rgba(26, 107, 90, 0.08)',
    },
    heroRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.lg,
    },
    ringWrapper: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    ringGlow: {
      shadowColor: colors.brand,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 4,
    },
    heroDetails: {
      flex: 1,
      gap: spacing.xs,
    },
    heroLabel: {
      fontSize: 11,
      fontWeight: '600',
      letterSpacing: 1,
      textTransform: 'uppercase',
      color: colors.textTertiary,
    },
    heroPercentage: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: '700',
      letterSpacing: -0.3,
      color: colors.textPrimary,
    },
    barTrack: {
      height: 6,
      backgroundColor: colors.surfaceElevated,
      borderRadius: 3,
      marginTop: spacing.sm,
      overflow: 'hidden',
    },
    barFillContainer: {
      height: 6,
      borderRadius: 3,
      overflow: 'hidden',
    },
    barGradient: {
      flex: 1,
      borderRadius: 3,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: spacing.base,
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    stat: {
      flex: 1,
      alignItems: 'center',
      gap: 3,
    },
    statIconRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    statDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
    },
    statLabel: {
      ...typography.body.sizes.xs,
      color: colors.textTertiary,
    },
    statValue: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    statDivider: {
      width: 1,
      height: 40,
      backgroundColor: colors.border,
      alignSelf: 'center',
    },
    proteinDots: {
      flexDirection: 'row',
      gap: 4,
      marginTop: 3,
    },
    proteinDot: {
      width: 9,
      height: 9,
      borderRadius: 4.5,
      backgroundColor: colors.surfaceMuted,
    },
    proteinDotFilled: {
      backgroundColor: colors.brand,
    },
  });
