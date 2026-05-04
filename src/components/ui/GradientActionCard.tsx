import { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withTiming,
  withDelay,
  withSequence,
  useReducedMotion,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { spacing, borderRadius, typography, animation } from '../../theme/tokens';
import { Icon, type IconName } from './Icon';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface GradientActionCardProps {
  label: string;
  icon: IconName;
  gradientColors: readonly [string, string, string];
  /** Shadow color for glow effect */
  glowColor: string;
  onPress: () => void;
  /** Stagger delay in ms for entrance animation */
  enterDelay?: number;
  accessibilityLabel?: string;
}

export function GradientActionCard({
  label,
  icon,
  gradientColors,
  glowColor,
  onPress,
  enterDelay = 0,
  accessibilityLabel,
}: GradientActionCardProps) {
  const scale = useSharedValue(1);
  const entryScale = useSharedValue(0.82);
  const entryOpacity = useSharedValue(0);
  const shimmerX = useSharedValue(-1);
  const iconBounce = useSharedValue(0.6);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      entryScale.value = 1;
      entryOpacity.value = 1;
      iconBounce.value = 1;
      return;
    }

    // Staggered entrance: scale + fade
    entryScale.value = withDelay(
      enterDelay,
      withSpring(1, { damping: 14, stiffness: 120, mass: 0.8 })
    );
    entryOpacity.value = withDelay(
      enterDelay,
      withTiming(1, { duration: 400 })
    );

    // Icon bounce on entry
    iconBounce.value = withDelay(
      enterDelay + 200,
      withSequence(
        withSpring(1.2, { damping: 8, stiffness: 200 }),
        withSpring(1, { damping: 12, stiffness: 150 })
      )
    );

    // Shimmer loop: slow sweep across card
    shimmerX.value = withDelay(
      enterDelay + 600,
      withRepeat(
        withTiming(2, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
        -1,
        false
      )
    );
  }, [reduced]);

  const entryStyle = useAnimatedStyle(() => ({
    transform: [{ scale: entryScale.value }],
    opacity: entryOpacity.value,
  }));

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconBounce.value }],
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(shimmerX.value, [-1, 0, 1, 2], [-120, -120, 120, 120]) }],
    opacity: interpolate(shimmerX.value, [-1, 0, 0.5, 1, 2], [0, 0, 0.25, 0, 0]),
  }));

  const handlePressIn = () => {
    scale.value = reduced
      ? animation.scale.pressed
      : withSpring(0.93, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = reduced
      ? 1
      : withSpring(1, animation.spring.gentle);
  };

  return (
    <Animated.View style={[styles.outer, entryStyle]}>
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || label}
        style={[styles.container, pressStyle, { shadowColor: glowColor }]}
      >
        <LinearGradient
          colors={[...gradientColors]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          {/* Top-left radial highlight */}
          <LinearGradient
            colors={['rgba(255,255,255,0.18)', 'rgba(255,255,255,0.0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.innerHighlight}
          />

          {/* Bottom glow overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.15)']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Shimmer sweep */}
          {!reduced && (
            <Animated.View style={[styles.shimmer, shimmerStyle]}>
              <LinearGradient
                colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0)']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          )}

          <View style={styles.content}>
            <Animated.View style={[styles.iconContainer, iconStyle]}>
              <Icon name={icon} size={24} color="#FFFFFF" />
            </Animated.View>
            <Text
              maxFontSizeMultiplier={1.3}
              style={styles.label}
              numberOfLines={1}
            >
              {label}
            </Text>
          </View>
        </LinearGradient>
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
  },
  container: {
    flex: 1,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    // Prominent glow shadow
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  gradient: {
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 116,
  },
  innerHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '70%',
    height: '60%',
    borderTopLeftRadius: borderRadius.lg,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 60,
    left: 0,
  },
  content: {
    alignItems: 'center',
    gap: spacing.md,
    zIndex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    ...typography.label.sizes.md,
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.15)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
