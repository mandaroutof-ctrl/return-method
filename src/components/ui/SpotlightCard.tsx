import { useRef, useCallback, useEffect } from 'react';
import { View, StyleSheet, Pressable, type LayoutChangeEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withRepeat,
  useReducedMotion,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { spacing, borderRadius, animation } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface SpotlightCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  glowColor?: string;
  accessibilityLabel?: string;
}

export function SpotlightCard({
  children,
  onPress,
  glowColor,
  accessibilityLabel,
}: SpotlightCardProps) {
  const { colors } = useTheme();
  const resolvedGlowColor = glowColor ?? colors.brand;
  const scale = useSharedValue(1);
  const pressGlow = useSharedValue(0);
  const ambientPulse = useSharedValue(0);
  const borderGlow = useSharedValue(0);
  const reduced = useReducedMotion();
  const layout = useRef({ width: 0, height: 0 });

  // Ambient pulse — always-visible glow that breathes
  useEffect(() => {
    if (reduced) return;
    ambientPulse.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [reduced]);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    layout.current = {
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
    };
  }, []);

  const handlePressIn = useCallback(() => {
    scale.value = reduced
      ? animation.scale.pressed
      : withSpring(0.97, { damping: 15, stiffness: 200 });
    pressGlow.value = reduced ? 0 : withTiming(1, { duration: 200 });
    borderGlow.value = reduced ? 0 : withTiming(1, { duration: 200 });
  }, [reduced]);

  const handlePressOut = useCallback(() => {
    scale.value = reduced ? 1 : withSpring(1, animation.spring.gentle);
    pressGlow.value = reduced ? 0 : withTiming(0, { duration: 400 });
    borderGlow.value = reduced ? 0 : withTiming(0, { duration: 400 });
  }, [reduced]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // Ambient glow: subtle pulsing overlay
  const ambientStyle = useAnimatedStyle(() => ({
    opacity: interpolate(ambientPulse.value, [0, 1], [0.06, 0.16]),
  }));

  // Press glow: brighter overlay on touch
  const pressGlowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pressGlow.value, [0, 1], [0, 0.35]),
  }));

  // Animated border glow
  const borderStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(26, 107, 90, ${interpolate(borderGlow.value, [0, 1], [0.15, 0.4])})`,
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onLayout={onLayout}
      accessibilityRole={onPress ? 'button' : 'none'}
      accessibilityLabel={accessibilityLabel}
      style={[styles.container, { shadowColor: colors.brand }, containerStyle]}
    >
      {/* Base gradient background */}
      <LinearGradient
        colors={[colors.brandLight, '#D1E8E2', 'rgba(226, 240, 236, 0.6)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* SVG radial spotlight — ambient pulse */}
      {!reduced && (
        <Animated.View style={[StyleSheet.absoluteFill, ambientStyle]}>
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
            <Defs>
              <RadialGradient id="ambientGlow" cx="30%" cy="20%" rx="70%" ry="80%">
                <Stop offset="0" stopColor={resolvedGlowColor} stopOpacity="0.6" />
                <Stop offset="0.5" stopColor={resolvedGlowColor} stopOpacity="0.15" />
                <Stop offset="1" stopColor={resolvedGlowColor} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#ambientGlow)" />
          </Svg>
        </Animated.View>
      )}

      {/* Press-activated bright spotlight */}
      {!reduced && (
        <Animated.View style={[StyleSheet.absoluteFill, pressGlowStyle]}>
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
            <Defs>
              <RadialGradient id="pressGlow" cx="50%" cy="50%" rx="60%" ry="60%">
                <Stop offset="0" stopColor={resolvedGlowColor} stopOpacity="0.5" />
                <Stop offset="0.6" stopColor={resolvedGlowColor} stopOpacity="0.1" />
                <Stop offset="1" stopColor={resolvedGlowColor} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#pressGlow)" />
          </Svg>
        </Animated.View>
      )}

      {/* Animated border */}
      <Animated.View style={[styles.animatedBorder, borderStyle]} />

      {/* Content */}
      <View style={styles.content}>
        {children}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(26, 107, 90, 0.15)',
  },
  animatedBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
  },
  content: {
    padding: spacing.base,
    zIndex: 1,
  },
});
