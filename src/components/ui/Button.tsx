import { Text, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import { Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  useReducedMotion,
} from 'react-native-reanimated';
import { spacing, borderRadius, typography, animation, shadows } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  icon?: string;
  fullWidth?: boolean;
  style?: ViewStyle;
  label?: string;
  testID?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  icon,
  fullWidth = false,
  style,
  label,
  testID,
}: ButtonProps) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);
  const reduced = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled) {
      scale.value = reduced ? animation.scale.pressed : withSpring(animation.scale.pressed, animation.spring.snappy);
    }
  };

  const handlePressOut = () => {
    scale.value = reduced ? 1 : withSpring(1, animation.spring.gentle);
  };

  const [buttonStyle, textStyle] = getVariantStyles(variant, disabled, colors);
  const sizeStyle = getSizeStyle(size);

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      accessibilityState={{ disabled: !!disabled }}
      testID={testID}
      style={[
        styles.base,
        buttonStyle,
        sizeStyle.button,
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        animatedStyle,
        style,
      ]}
    >
      {icon && <Text maxFontSizeMultiplier={1.3} style={[textStyle, { marginRight: spacing.sm }]}>{icon}</Text>}
      <Text maxFontSizeMultiplier={1.3} style={[textStyle, sizeStyle.text]}>{title}</Text>
    </AnimatedPressable>
  );
}

function getVariantStyles(
  variant: ButtonProps['variant'],
  disabled: boolean,
  colors: AppColors
): [ViewStyle, TextStyle] {
  switch (variant) {
    case 'secondary':
      return [
        { backgroundColor: colors.brandLight },
        { color: colors.brand },
      ];
    case 'outline':
      return [
        { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.border },
        { color: colors.textPrimary },
      ];
    case 'ghost':
      return [
        { backgroundColor: 'transparent' },
        { color: colors.brand },
      ];
    case 'accent':
      return [
        { backgroundColor: colors.accent, ...shadows.md },
        { color: colors.textInverse },
      ];
    default:
      return [
        { backgroundColor: colors.brand, ...shadows.glow },
        { color: colors.textInverse },
      ];
  }
}

function getSizeStyle(size: ButtonProps['size']): { button: ViewStyle; text: TextStyle } {
  switch (size) {
    case 'sm':
      return {
        button: { paddingHorizontal: spacing.base, paddingVertical: spacing.sm, borderRadius: borderRadius.sm },
        text: { ...typography.label.sizes.md },
      };
    case 'lg':
      return {
        button: { paddingHorizontal: spacing.xl, paddingVertical: spacing.base, borderRadius: borderRadius.lg },
        text: { ...typography.label.sizes.lg },
      };
    default:
      return {
        button: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: borderRadius.md },
        text: { ...typography.label.sizes.md },
      };
  }
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.4,
  },
});
