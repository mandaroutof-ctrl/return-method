import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  useReducedMotion,
  interpolate,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { spacing, borderRadius } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { Icon, type IconName } from './Icon';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TAB_ICONS: Record<string, IconName> = {
  index: 'today',
  learn: 'learn',
  eat: 'eat',
  coach: 'coach',
  progress: 'progress',
};

const TAB_LABELS: Record<string, string> = {
  index: 'Home',
  learn: 'Learn',
  eat: 'Eat',
  coach: 'Coach',
  progress: 'Progress',
};

function ExpandableTab({
  routeName,
  isFocused,
  onPress,
  onLongPress,
}: {
  routeName: string;
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const { colors } = useTheme();
  const expanded = useSharedValue(isFocused ? 1 : 0);
  const pressScale = useSharedValue(1);
  const reduced = useReducedMotion();

  useEffect(() => {
    expanded.value = reduced
      ? (isFocused ? 1 : 0)
      : withSpring(isFocused ? 1 : 0, {
          damping: 16,
          stiffness: 160,
          mass: 0.7,
        });
  }, [isFocused]);

  const containerStyle = useAnimatedStyle(() => ({
    paddingHorizontal: interpolate(expanded.value, [0, 1], [14, 18]),
    backgroundColor: `rgba(26, 107, 90, ${interpolate(expanded.value, [0, 1], [0, 0.12])})`,
    transform: [{ scale: pressScale.value }],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    width: interpolate(expanded.value, [0, 1], [0, 60]),
    opacity: expanded.value,
    marginLeft: interpolate(expanded.value, [0, 1], [0, 8]),
  }));

  // Active icon glow
  const iconGlowStyle = useAnimatedStyle(() => ({
    shadowColor: colors.brand,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: interpolate(expanded.value, [0, 1], [0, 0.3]),
    shadowRadius: interpolate(expanded.value, [0, 1], [0, 8]),
    elevation: interpolate(expanded.value, [0, 1], [0, 2]),
  }));

  const handlePressIn = () => {
    if (!reduced) {
      pressScale.value = withSpring(0.9, { damping: 15, stiffness: 200 });
    }
  };

  const handlePressOut = () => {
    pressScale.value = reduced ? 1 : withSpring(1, { damping: 12, stiffness: 150 });
  };

  const iconName = TAB_ICONS[routeName] || 'today';
  const label = TAB_LABELS[routeName] || routeName;

  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={label}
      hitSlop={6}
      style={[styles.tab, containerStyle]}
    >
      <Animated.View style={iconGlowStyle}>
        <Icon
          name={iconName}
          size={21}
          color={isFocused ? colors.brand : colors.textTertiary}
        />
      </Animated.View>
      <Animated.View style={[styles.labelWrapper, labelStyle]}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[
            styles.tabLabel,
            { color: isFocused ? colors.brand : colors.textTertiary },
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </Animated.View>
    </AnimatedPressable>
  );
}

export function ExpandableTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      {/* Background blur/fill */}
      {Platform.OS === 'ios' ? (
        <BlurView
          intensity={90}
          tint={isDark ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'}
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: isDark ? 'rgba(26, 26, 24, 0.98)' : 'rgba(247, 246, 242, 0.98)' },
          ]}
        />
      )}
      {/* Tab pill container */}
      <View style={styles.pillContainer}>
        <View style={[styles.pill, { backgroundColor: colors.surface }]}>
          {state.routes.map((route, index) => {
            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name, route.params);
              }
            };

            const onLongPress = () => {
              navigation.emit({
                type: 'tabLongPress',
                target: route.key,
              });
            };

            return (
              <ExpandableTab
                key={route.key}
                routeName={route.name}
                isFocused={isFocused}
                onPress={onPress}
                onLongPress={onLongPress}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 0,
  },
  pillContainer: {
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.full,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
    // Prominent shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.full,
  },
  labelWrapper: {
    overflow: 'hidden',
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
