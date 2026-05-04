import { useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  type TextInputProps,
  type ViewStyle,
  type TextStyle,
  type FocusEvent,
  type BlurEvent,
  Animated,
} from 'react-native';
import { spacing, typography, borderRadius } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface TextInputFieldProps extends Omit<TextInputProps, 'style'> {
  /** Label shown above the input */
  label?: string;
  /** Error message shown below the input (turns border red) */
  error?: string;
  /** Helper text shown below the input */
  hint?: string;
  /** Left icon/element */
  leftElement?: React.ReactNode;
  /** Right icon/element */
  rightElement?: React.ReactNode;
  /** Container style override */
  style?: ViewStyle;
  /** Input style override */
  inputStyle?: TextStyle;
}

export function TextInputField({
  label,
  error,
  hint,
  leftElement,
  rightElement,
  style,
  inputStyle,
  onFocus,
  onBlur,
  ...rest
}: TextInputFieldProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [focused, setFocused] = useState(false);
  const borderColor = useRef(new Animated.Value(0)).current;

  const handleFocus = (e: FocusEvent) => {
    setFocused(true);
    Animated.timing(borderColor, {
      toValue: 1,
      duration: 150,
      useNativeDriver: false,
    }).start();
    onFocus?.(e);
  };

  const handleBlur = (e: BlurEvent) => {
    setFocused(false);
    Animated.timing(borderColor, {
      toValue: 0,
      duration: 150,
      useNativeDriver: false,
    }).start();
    onBlur?.(e);
  };

  const animatedBorderColor = borderColor.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? colors.error : colors.border, error ? colors.error : colors.borderFocused],
  });

  return (
    <View style={style}>
      {label && (
        <Text maxFontSizeMultiplier={1.3} style={styles.label}>
          {label}
        </Text>
      )}
      <Animated.View
        style={[
          styles.inputContainer,
          { borderColor: animatedBorderColor },
          focused && styles.inputContainerFocused,
        ]}
      >
        {leftElement && <View style={styles.leftElement}>{leftElement}</View>}
        <TextInput
          style={[styles.input, inputStyle]}
          placeholderTextColor={colors.textTertiary}
          maxFontSizeMultiplier={1.3}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...rest}
        />
        {rightElement && <View style={styles.rightElement}>{rightElement}</View>}
      </Animated.View>
      {error && (
        <Text maxFontSizeMultiplier={1.3} style={styles.error}>
          {error}
        </Text>
      )}
      {!error && hint && (
        <Text maxFontSizeMultiplier={1.3} style={styles.hint}>
          {hint}
        </Text>
      )}
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    label: {
      ...typography.label.sizes.md,
      color: colors.textSecondary,
      marginBottom: spacing.xs,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceElevated,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inputContainerFocused: {
      backgroundColor: colors.surface,
    },
    input: {
      flex: 1,
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.md,
      ...typography.body.sizes.md,
      color: colors.textPrimary,
    },
    leftElement: {
      paddingLeft: spacing.md,
    },
    rightElement: {
      paddingRight: spacing.md,
    },
    error: {
      ...typography.body.sizes.xs,
      color: colors.error,
      marginTop: spacing.xs,
    },
    hint: {
      ...typography.body.sizes.xs,
      color: colors.textTertiary,
      marginTop: spacing.xs,
    },
  });
