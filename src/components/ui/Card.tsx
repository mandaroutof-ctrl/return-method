import { View, StyleSheet, Pressable, Platform, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  useReducedMotion,
} from 'react-native-reanimated';
import { spacing, borderRadius, shadows, animation, gradients } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'glass' | 'brand' | 'accent' | 'outlined' | 'gradient';
  onPress?: () => void;
  style?: ViewStyle;
  padded?: boolean;
  accessibilityLabel?: string;
  testID?: string;
}

export function Card({
  children,
  variant = 'default',
  onPress,
  style,
  padded = true,
  accessibilityLabel,
  testID,
}: CardProps) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);
  const reduced = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (onPress) {
      scale.value = reduced ? animation.scale.pressed : withSpring(animation.scale.pressed, animation.spring.snappy);
    }
  };

  const handlePressOut = () => {
    scale.value = reduced ? 1 : withSpring(1, animation.spring.gentle);
  };

  const variantStyles = getVariantStyle(variant, colors);
  const needsGradient = variant === 'gradient' || variant === 'brand';
  const needsBlur = variant === 'glass' && Platform.OS === 'ios';

  const brandGradientColors: [string, string] = [colors.brandLight, 'rgba(209, 232, 226, 0.4)'];
  const content = needsGradient ? (
    <>
      <LinearGradient
        colors={
          variant === 'gradient'
            ? [...gradients.surfaceGlow]
            : brandGradientColors
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={padded ? styles.padded : undefined}>
        {children}
      </View>
    </>
  ) : (
    <View style={padded ? styles.padded : undefined}>
      {children}
    </View>
  );

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        style={[
          styles.base,
          variantStyles,
          needsGradient && styles.noPadding,
          !needsGradient && padded && styles.padded,
          animatedStyle,
          style,
        ]}
      >
        {needsBlur && (
          <BlurView
            intensity={8}
            tint="light"
            style={StyleSheet.absoluteFill}
          />
        )}
        {needsGradient ? content : children}
      </AnimatedPressable>
    );
  }

  if (needsGradient) {
    return (
      <View
        style={[styles.base, variantStyles, styles.noPadding, style]}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
      >
        {content}
      </View>
    );
  }

  return (
    <View
      style={[styles.base, padded && styles.padded, variantStyles, style]}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      {needsBlur && (
        <BlurView
          intensity={8}
          tint="light"
          style={StyleSheet.absoluteFill}
        />
      )}
      {children}
    </View>
  );
}

function getVariantStyle(variant: CardProps['variant'], colors: AppColors): ViewStyle {
  switch (variant) {
    case 'elevated':
      return {
        backgroundColor: colors.surface,
        ...shadows.md,
      };
    case 'glass':
      return {
        backgroundColor: colors.glass,
        borderWidth: 1,
        borderColor: colors.glassBorder,
        ...shadows.sm,
      };
    case 'brand':
      return {
        backgroundColor: colors.brandLight,
        borderWidth: 0,
        overflow: 'hidden',
      };
    case 'accent':
      return {
        backgroundColor: colors.accentLight,
        borderWidth: 0,
      };
    case 'gradient':
      return {
        backgroundColor: colors.surface,
        overflow: 'hidden',
        ...shadows.md,
      };
    case 'outlined':
      return {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.border,
      };
    default:
      return {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
      };
  }
}

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  padded: {
    padding: spacing.base,
  },
  noPadding: {
    padding: 0,
  },
});
