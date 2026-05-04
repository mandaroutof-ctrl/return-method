import { useEffect, useMemo } from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';
import { borderRadius, spacing } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface SkeletonProps {
  /** Width of the skeleton. Defaults to '100%' */
  width?: number | `${number}%`;
  /** Height of the skeleton. Defaults to 16 */
  height?: number;
  /** Border radius. Defaults to md (12) */
  radius?: keyof typeof borderRadius | number;
  /** Container style override */
  style?: ViewStyle;
}

export function Skeleton({
  width = '100%',
  height = 16,
  radius = 'md',
  style,
}: SkeletonProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const opacity = useSharedValue(0.4);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    opacity.value = withRepeat(
      withTiming(0.8, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [reduced]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: reduced ? 0.5 : opacity.value,
  }));

  const resolvedRadius = typeof radius === 'number' ? radius : borderRadius[radius];

  return (
    <Animated.View
      style={[
        styles.base,
        { width, height, borderRadius: resolvedRadius },
        animatedStyle,
        style,
      ]}
      accessibilityRole="none"
      accessibilityLabel="Loading"
    />
  );
}

/**
 * Pre-composed skeleton for a card-like block
 */
export function SkeletonCard({ style }: { style?: ViewStyle }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={[styles.card, style]}>
      <Skeleton width="40%" height={12} radius="sm" />
      <Skeleton width="100%" height={20} style={{ marginTop: spacing.sm }} />
      <Skeleton width="75%" height={14} style={{ marginTop: spacing.sm }} />
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    base: {
      backgroundColor: colors.surfaceMuted,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.base,
    },
  });
