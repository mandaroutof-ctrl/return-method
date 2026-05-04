import { useMemo } from 'react';
import { View, Text, Pressable, Switch, StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  useReducedMotion,
} from 'react-native-reanimated';
import { spacing, typography, borderRadius, animation } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { Icon, type IconName } from './Icon';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ListItemBaseProps {
  /** Left icon name */
  icon?: IconName;
  /** Icon color override */
  iconColor?: string;
  /** Primary label text */
  label: string;
  /** Secondary description text */
  description?: string;
  /** Label color override (e.g. for destructive actions) */
  labelColor?: string;
  /** Container style override */
  style?: ViewStyle;
}

interface ListItemNavigationProps extends ListItemBaseProps {
  /** Navigation action — shows chevron */
  onPress: () => void;
  variant?: 'navigation';
}

interface ListItemToggleProps extends ListItemBaseProps {
  /** Toggle value */
  value: boolean;
  /** Toggle callback */
  onValueChange: (value: boolean) => void;
  /** Whether the toggle is disabled */
  disabled?: boolean;
  variant: 'toggle';
}

interface ListItemCustomProps extends ListItemBaseProps {
  /** Custom right element */
  rightElement: React.ReactNode;
  variant: 'custom';
}

interface ListItemStaticProps extends ListItemBaseProps {
  /** Static right text */
  rightText?: string;
  variant: 'static';
}

export type ListItemProps =
  | ListItemNavigationProps
  | ListItemToggleProps
  | ListItemCustomProps
  | ListItemStaticProps;

export function ListItem(props: ListItemProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { icon, iconColor, label, description, labelColor, style } = props;
  const resolvedIconColor = iconColor ?? colors.brand;
  const scale = useSharedValue(1);
  const reduced = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = reduced ? 0.98 : withSpring(0.98, animation.spring.snappy);
  };

  const handlePressOut = () => {
    scale.value = reduced ? 1 : withSpring(1, animation.spring.gentle);
  };

  const leftContent = (
    <View style={styles.leftContent}>
      <View style={styles.labelRow}>
        {icon && <Icon name={icon} size={18} color={resolvedIconColor} />}
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.label, labelColor ? { color: labelColor } : undefined]}
        >
          {label}
        </Text>
      </View>
      {description && (
        <Text maxFontSizeMultiplier={1.3} style={[styles.description, icon ? { marginLeft: 26 } : undefined]}>
          {description}
        </Text>
      )}
    </View>
  );

  const rightContent = (() => {
    switch (props.variant) {
      case 'toggle':
        return (
          <Switch
            value={props.value}
            onValueChange={props.onValueChange}
            disabled={props.disabled}
            trackColor={{ false: colors.surfaceMuted, true: colors.brandLight }}
            thumbColor={props.value ? colors.brand : colors.textTertiary}
            accessibilityLabel={label}
          />
        );
      case 'custom':
        return props.rightElement;
      case 'static':
        return props.rightText ? (
          <Text maxFontSizeMultiplier={1.3} style={styles.rightText}>
            {props.rightText}
          </Text>
        ) : null;
      case 'navigation':
      default:
        return <Icon name="chevronRight" size={18} color={colors.textTertiary} />;
    }
  })();

  if (props.variant === 'navigation' || (!props.variant && 'onPress' in props)) {
    const onPress = 'onPress' in props ? props.onPress : undefined;
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.container, animatedStyle, style]}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        {leftContent}
        {rightContent}
      </AnimatedPressable>
    );
  }

  return (
    <View style={[styles.container, style]}>
      {leftContent}
      {rightContent}
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.base,
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      minHeight: 52,
    },
    leftContent: {
      flex: 1,
      marginRight: spacing.md,
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    label: {
      ...typography.body.sizes.md,
      fontWeight: '500',
      color: colors.textPrimary,
    },
    description: {
      ...typography.body.sizes.xs,
      color: colors.textTertiary,
      marginTop: 3,
    },
    rightText: {
      ...typography.body.sizes.md,
      color: colors.textSecondary,
    },
  });
