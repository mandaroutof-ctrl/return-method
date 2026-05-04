import { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
  ScrollView,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  useReducedMotion,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, typography, borderRadius, shadows, animation } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { getFoodById, getBetterSwaps } from '../../services/food-database';
import type { FoodItem } from '../../types';
import { hapticLight } from '../../utils/haptics';
import { Icon } from './Icon';

// ─── Types ──────────────────────────────────────────────

export interface FoodDetailSheetProps {
  /** The food item to display */
  food: FoodItem;
  /** Called when the sheet is dismissed */
  onDismiss: () => void;
  /** Called when "Log this meal" is pressed — passes the food to pre-fill meal logger */
  onLogMeal?: (food: FoodItem) => void;
  /** Called when a swap food is selected — replaces current selection */
  onSwapSelect?: (swap: FoodItem) => void;
}

// ─── Constants ──────────────────────────────────────────

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PROCESSING_LABELS: Record<string, { label: string; color: 'success' | 'warning' | 'tertiary' }> = {
  minimally_processed: { label: 'Whole food', color: 'success' },
  processed: { label: 'Lightly processed', color: 'warning' },
  ultra_processed: { label: 'Heavily processed', color: 'tertiary' },
};

const CATEGORY_LABELS: Record<string, string> = {
  protein: 'Protein',
  vegetable: 'Vegetable',
  carb: 'Carbs',
  fat: 'Fat',
  fruit: 'Fruit',
  dairy: 'Dairy',
  drink: 'Drink',
  condiment: 'Condiment',
  composite: 'Composite',
};

const DIETARY_TAG_LABELS: Record<string, string> = {
  vegan: 'Vegan',
  vegetarian: 'Vegetarian',
  pescatarian: 'Pescatarian',
  halal: 'Halal',
  kosher: 'Kosher',
  'gluten-free': 'Gluten-free',
  'dairy-free': 'Dairy-free',
};

// ─── Component ──────────────────────────────────────────

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function FoodDetailSheet({
  food,
  onDismiss,
  onLogMeal,
  onSwapSelect,
}: FoodDetailSheetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();

  // Resolve better swaps
  const swaps = useMemo(() => {
    if (!food.betterSwaps?.length) return [];
    return getBetterSwaps(food.id);
  }, [food]);

  const processingInfo = food.processingLevel
    ? PROCESSING_LABELS[food.processingLevel]
    : null;

  const getProcessingDotColor = useCallback(
    (colorKey: 'success' | 'warning' | 'tertiary') => {
      switch (colorKey) {
        case 'success': return colors.success;
        case 'warning': return colors.warning;
        case 'tertiary': return colors.textTertiary;
      }
    },
    [colors],
  );

  const handleLogMeal = useCallback(() => {
    hapticLight();
    onLogMeal?.(food);
  }, [food, onLogMeal]);

  const handleSwapSelect = useCallback(
    (swap: FoodItem) => {
      hapticLight();
      onSwapSelect?.(swap);
    },
    [onSwapSelect],
  );

  const servingLabel = `${food.typicalServingG}g · ${food.typicalServingLabel}`;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Backdrop */}
      <AnimatedPressable
        style={styles.backdrop}
        entering={reduced ? undefined : FadeIn.duration(animation.duration.normal)}
        exiting={reduced ? undefined : FadeOut.duration(animation.duration.fast)}
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel="Close food details"
      />

      {/* Sheet */}
      <Animated.View
        entering={reduced ? undefined : SlideInDown.springify().damping(20).stiffness(150)}
        exiting={reduced ? undefined : SlideOutDown.duration(animation.duration.normal)}
        style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.xl) }]}
      >
        {/* Drag handle */}
        <View style={styles.handleBar}>
          <View style={styles.handle} />
        </View>

        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header: name + category badge */}
          <View style={styles.headerRow}>
            <Text
              maxFontSizeMultiplier={1.3}
              style={styles.foodName}
              numberOfLines={2}
              accessibilityRole="header"
            >
              {food.name}
            </Text>
            <View style={styles.categoryBadge}>
              <Text maxFontSizeMultiplier={1.3} style={styles.categoryText}>
                {CATEGORY_LABELS[food.category] || food.category}
              </Text>
            </View>
          </View>

          {/* Points per serving — large, prominent */}
          <View style={styles.pointsSection}>
            <Text maxFontSizeMultiplier={1.3} style={styles.pointsValue}>
              {food.isFreeVeg ? '0' : food.pointsPerServing}
            </Text>
            <View style={styles.pointsMeta}>
              <Text maxFontSizeMultiplier={1.3} style={styles.pointsLabel}>
                {food.isFreeVeg ? 'Free food' : 'points per serving'}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.servingLabel}>
                {servingLabel}
              </Text>
            </View>
          </View>

          {/* Processing level */}
          {processingInfo && (
            <View style={styles.infoRow}>
              <View
                style={[
                  styles.processingDot,
                  { backgroundColor: getProcessingDotColor(processingInfo.color) },
                ]}
              />
              <Text maxFontSizeMultiplier={1.3} style={styles.infoLabel}>
                {processingInfo.label}
              </Text>
            </View>
          )}

          {/* Protein per serving */}
          {food.proteinPer100g > 0 && (
            <View style={styles.infoRow}>
              <Text maxFontSizeMultiplier={1.3} style={styles.infoLabel}>
                Protein per serving
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.infoValue}>
                {Math.round((food.proteinPer100g * food.typicalServingG) / 100)}g
              </Text>
            </View>
          )}

          {/* Dietary tags */}
          {food.dietaryTags.length > 0 && (
            <View style={styles.tagsRow}>
              {food.dietaryTags.map((tag) => (
                <View key={tag} style={styles.tagChip}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.tagText}>
                    {DIETARY_TAG_LABELS[tag] || tag}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Better Swaps */}
          {swaps.length > 0 && (
            <View style={styles.swapsSection}>
              <Text maxFontSizeMultiplier={1.3} style={styles.swapsHeader}>
                You could also try:
              </Text>
              {swaps.map((swap) => {
                const saved = food.pointsPerServing - swap.pointsPerServing;
                return (
                  <Pressable
                    key={swap.id}
                    style={styles.swapRow}
                    onPress={() => handleSwapSelect(swap)}
                    accessibilityRole="button"
                    accessibilityLabel={`${swap.name}, ${swap.pointsPerServing} points${saved > 0 ? `, saves ${saved} points` : ''}`}
                  >
                    <View style={styles.swapInfo}>
                      <Text
                        maxFontSizeMultiplier={1.3}
                        style={styles.swapName}
                        numberOfLines={1}
                      >
                        {swap.name}
                      </Text>
                      <Text maxFontSizeMultiplier={1.3} style={styles.swapServing}>
                        {swap.typicalServingLabel} · {swap.pointsPerServing} pts
                      </Text>
                    </View>
                    {saved > 0 && (
                      <View style={styles.savedBadge}>
                        <Text maxFontSizeMultiplier={1.3} style={styles.savedText}>
                          Saves {saved}
                        </Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>

        {/* Log this meal button */}
        {onLogMeal && (
          <View style={styles.actionBar}>
            <Pressable
              style={styles.logButton}
              onPress={handleLogMeal}
              accessibilityRole="button"
              accessibilityLabel={`Log ${food.name} as a meal`}
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.logButtonText}>
                Log this meal
              </Text>
            </Pressable>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.overlay,
    },

    sheet: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: colors.surface,
      borderTopLeftRadius: borderRadius.xl,
      borderTopRightRadius: borderRadius.xl,
      maxHeight: '80%',
      ...shadows.lg,
    },

    handleBar: {
      alignItems: 'center',
      paddingTop: spacing.sm,
      paddingBottom: spacing.xs,
    },
    handle: {
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.surfaceMuted,
    },

    scrollContent: {
      paddingHorizontal: spacing.xl,
      paddingBottom: spacing.base,
    },

    // Header
    headerRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: spacing.md,
      marginBottom: spacing.lg,
    },
    foodName: {
      ...typography.heading.sizes.h2,
      color: colors.textPrimary,
      flex: 1,
    },
    categoryBadge: {
      backgroundColor: colors.brandLight,
      borderRadius: borderRadius.full,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      marginTop: 4,
    },
    categoryText: {
      ...typography.label.sizes.md,
      color: colors.brand,
    },

    // Points section
    pointsSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.base,
      backgroundColor: colors.surfaceElevated,
      borderRadius: borderRadius.md,
      padding: spacing.base,
      marginBottom: spacing.base,
    },
    pointsValue: {
      fontSize: 40,
      lineHeight: 48,
      fontWeight: '700',
      color: colors.brand,
    },
    pointsMeta: {
      flex: 1,
      gap: 2,
    },
    pointsLabel: {
      ...typography.label.sizes.md,
      color: colors.textSecondary,
    },
    servingLabel: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
    },

    // Info rows
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    processingDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      marginRight: spacing.sm,
    },
    infoLabel: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      flex: 1,
    },
    infoValue: {
      ...typography.body.sizes.md,
      fontWeight: '600',
      color: colors.textPrimary,
    },

    // Tags
    tagsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      paddingVertical: spacing.base,
    },
    tagChip: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: borderRadius.full,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
    },
    tagText: {
      ...typography.label.sizes.md,
      color: colors.textSecondary,
    },

    // Swaps
    swapsSection: {
      marginTop: spacing.sm,
      backgroundColor: colors.accentLight,
      borderRadius: borderRadius.md,
      padding: spacing.base,
    },
    swapsHeader: {
      ...typography.label.sizes.md,
      color: colors.accent,
      marginBottom: spacing.sm,
    },
    swapRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.sm,
      gap: spacing.sm,
    },
    swapInfo: {
      flex: 1,
      gap: 2,
    },
    swapName: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      fontWeight: '500',
    },
    swapServing: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
    },
    savedBadge: {
      backgroundColor: colors.brandLight,
      borderRadius: borderRadius.full,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
    savedText: {
      ...typography.label.sizes.sm,
      color: colors.success,
    },

    // Action bar
    actionBar: {
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    logButton: {
      backgroundColor: colors.brand,
      paddingVertical: spacing.base,
      borderRadius: borderRadius.lg,
      alignItems: 'center',
    },
    logButtonText: {
      ...typography.body.sizes.md,
      color: colors.textInverse,
      fontWeight: '600',
    },
  });
