import { useMemo } from 'react';
import { View, Text, StyleSheet, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { spacing, typography } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';

interface ScreenLayoutProps {
  /** Screen title displayed in the gradient header */
  title: string;
  /** Optional subtitle below the title */
  subtitle?: string;
  /** Gradient colors for the header background. Defaults to brandLight → background */
  headerColors?: readonly [string, ...string[]];
  /** Content rendered inside the header, below title/subtitle (e.g. progress bar) */
  headerExtra?: React.ReactNode;
  /** Actions rendered to the right of the title row */
  headerRight?: React.ReactNode;
  /** Main scrollable content */
  children: React.ReactNode;
  /** Extra style for the content body wrapper */
  contentStyle?: ViewStyle;
  /** Whether to use ScrollView (default true). Set false for FlatList screens */
  scrollable?: boolean;
}

export function ScreenLayout({
  title,
  subtitle,
  headerColors,
  headerExtra,
  headerRight,
  children,
  contentStyle,
  scrollable = true,
}: ScreenLayoutProps) {
  const { enter } = useEntranceAnimation();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const gradientColors = headerColors ?? ([colors.brandLight, colors.background] as const);

  const header = (
    <LinearGradient
      colors={gradientColors as [string, string, ...string[]]}
      style={styles.headerGradient}
    >
      <SafeAreaView edges={['top']}>
        <Animated.View entering={enter(0)} style={styles.headerContent}>
          <View style={styles.headerTitleRow}>
            <Text
              maxFontSizeMultiplier={1.3}
              style={styles.title}
              accessibilityRole="header"
            >
              {title}
            </Text>
            {headerRight}
          </View>
          {subtitle && (
            <Text maxFontSizeMultiplier={1.3} style={styles.subtitle}>
              {subtitle}
            </Text>
          )}
          {headerExtra}
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );

  if (!scrollable) {
    return (
      <View style={styles.container}>
        {header}
        {children}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {header}
        <View style={[styles.contentBody, contentStyle]}>
          {children}
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingBottom: spacing['5xl'] + 84 },
    headerGradient: { paddingBottom: spacing.lg },
    headerContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
    headerTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: { ...typography.heading.sizes.h1, color: colors.textPrimary },
    subtitle: {
      ...typography.body.sizes.md,
      color: colors.textSecondary,
      marginTop: spacing.xs,
    },
    contentBody: { paddingHorizontal: spacing.lg, gap: spacing.md },
  });
