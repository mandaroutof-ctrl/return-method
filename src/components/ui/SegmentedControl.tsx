import { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  useReducedMotion,
} from 'react-native-reanimated';
import { spacing, typography, borderRadius, animation } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface SegmentedControlProps<T extends string> {
  /** Available options */
  options: readonly T[];
  /** Currently selected value */
  value: T;
  /** Called when selection changes */
  onChange: (value: T) => void;
  /** Optional display labels (defaults to option values) */
  labels?: Record<T, string>;
  /** Container style override */
  style?: ViewStyle;
  /** Accessibility label for the control group */
  accessibilityLabel?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  labels,
  style,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View
      style={[styles.container, style]}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
    >
      {options.map((option) => {
        const isSelected = option === value;
        return (
          <SegmentButton
            key={option}
            label={labels?.[option] ?? option}
            selected={isSelected}
            onPress={() => onChange(option)}
            accessibilityLabel={`${labels?.[option] ?? option}${isSelected ? ', selected' : ''}`}
          />
        );
      })}
    </View>
  );
}

function SegmentButton({
  label,
  selected,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const scale = useSharedValue(1);
  const reduced = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = reduced ? 0.97 : withSpring(0.97, animation.spring.snappy);
        }}
        onPressOut={() => {
          scale.value = reduced ? 1 : withSpring(1, animation.spring.gentle);
        }}
        style={[styles.segment, selected && styles.segmentSelected]}
        accessibilityRole="radio"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected }}
      >
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.segmentText, selected && styles.segmentTextSelected]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      backgroundColor: colors.surfaceElevated,
      borderRadius: borderRadius.full,
      padding: 3,
      gap: 2,
    },
    segment: {
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.sm,
      borderRadius: borderRadius.full,
      minHeight: 36,
      justifyContent: 'center',
      alignItems: 'center',
    },
    segmentSelected: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.brand,
    },
    segmentText: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    segmentTextSelected: {
      color: colors.brand,
      fontWeight: '600',
    },
  });
