import { useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { spacing, typography, borderRadius } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { Card } from '../../src/components/ui/Card';
import { Icon } from '../../src/components/ui/Icon';
import { getRecipeById } from '../../src/services/recipe-service';
import { formatRecipeForShare } from '../../src/services/content-sharing';
import { trackScreen } from '../../src/services/analytics';

export default function RecipeDetailScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = id ? getRecipeById(id) : undefined;

  useEffect(() => {
    if (recipe) {
      trackScreen('RecipeDetail');
    }
  }, [recipe]);

  const handleShare = useCallback(async () => {
    if (!recipe) return;
    const content = formatRecipeForShare(recipe);
    await Share.share({ title: content.title, message: content.message });
  }, [recipe]);

  if (!recipe) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[colors.brandLight, colors.background]} style={styles.headerGradient}>
          <SafeAreaView edges={['top']}>
            <View style={styles.header}>
              <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Go back">
                <Icon name="chevronLeft" size={24} color={colors.textPrimary} />
              </Pressable>
              <View style={{ width: 24 }} />
            </View>
          </SafeAreaView>
        </LinearGradient>
        <View style={styles.empty}>
          <Text maxFontSizeMultiplier={1.3} style={styles.emptyText}>Recipe not found.</Text>
        </View>
      </View>
    );
  }

  const totalTime = recipe.prepTimeMin + recipe.cookTimeMin;

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={[colors.brandLight, colors.background]} style={styles.headerGradient}>
        <SafeAreaView edges={['top']}>
          <View style={styles.header}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Icon name="chevronLeft" size={24} color={colors.textPrimary} />
            </Pressable>
            <Text
              maxFontSizeMultiplier={1.3}
              style={styles.headerTitle}
              numberOfLines={1}
            >
              Recipe
            </Text>
            <Pressable
              onPress={handleShare}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Share recipe"
            >
              <Icon name="share" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title & Meta */}
        <Animated.View entering={FadeInDown.springify().damping(18)}>
          <Text maxFontSizeMultiplier={1.3} style={styles.title}>{recipe.title}</Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.region}>{recipe.region}</Text>

          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Icon name="clock" size={16} color={colors.textTertiary} />
              <Text maxFontSizeMultiplier={1.3} style={styles.metaValue}>{totalTime} min</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.metaLabel}>Total time</Text>
            </View>
            <View style={styles.metaItem}>
              <Icon name="target" size={16} color={colors.brand} />
              <Text maxFontSizeMultiplier={1.3} style={[styles.metaValue, { color: colors.brand }]}>
                {recipe.totalPoints}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.metaLabel}>Points/serving</Text>
            </View>
            <View style={styles.metaItem}>
              <Icon name="flame" size={16} color={colors.accent} />
              <Text maxFontSizeMultiplier={1.3} style={[styles.metaValue, { color: colors.accent }]}>
                {recipe.proteinG}g
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.metaLabel}>Protein/serving</Text>
            </View>
            <View style={styles.metaItem}>
              <Icon name="heart" size={16} color={colors.secondary} />
              <Text maxFontSizeMultiplier={1.3} style={[styles.metaValue, { color: colors.secondary }]}>
                {recipe.servings}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.metaLabel}>Servings</Text>
            </View>
          </View>

          {/* Tags */}
          <View style={styles.tagRow}>
            {recipe.isQuick && (
              <View style={[styles.tag, { backgroundColor: colors.brandLight }]}>
                <Text maxFontSizeMultiplier={1.3} style={[styles.tagText, { color: colors.brand }]}>Quick</Text>
              </View>
            )}
            {recipe.isBatchFriendly && (
              <View style={[styles.tag, { backgroundColor: colors.secondaryLight }]}>
                <Text maxFontSizeMultiplier={1.3} style={[styles.tagText, { color: colors.secondary }]}>
                  Batch-friendly
                </Text>
              </View>
            )}
            <View style={[styles.tag, { backgroundColor: colors.accentLight }]}>
              <Text maxFontSizeMultiplier={1.3} style={[styles.tagText, { color: colors.accent }]}>
                {recipe.satiety} satiety
              </Text>
            </View>
            {recipe.dietaryTags.map((tag) => (
              <View key={tag} style={[styles.tag, { backgroundColor: colors.surfaceElevated }]}>
                <Text maxFontSizeMultiplier={1.3} style={[styles.tagText, { color: colors.textSecondary }]}>
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Ingredients */}
        <Animated.View entering={FadeInDown.delay(80).springify().damping(18)}>
          <Card variant="elevated">
            <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Ingredients</Text>
            {recipe.ingredients.map((ing, i) => (
              <View key={`${ing.name}-${i}`} style={styles.ingredientRow}>
                <View style={styles.ingredientDot}>
                  {ing.isProtein ? (
                    <View style={[styles.dot, { backgroundColor: colors.brand }]} />
                  ) : ing.isFreeVeg ? (
                    <View style={[styles.dot, { backgroundColor: colors.success }]} />
                  ) : (
                    <View style={[styles.dot, { backgroundColor: colors.textTertiary }]} />
                  )}
                </View>
                <Text maxFontSizeMultiplier={1.3} style={styles.ingredientName}>{ing.name}</Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.ingredientAmount}>{ing.amount}</Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.ingredientPoints}>
                  {ing.isFreeVeg ? 'free' : `${ing.points}pt`}
                </Text>
              </View>
            ))}
            <View style={styles.ingredientLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: colors.brand }]} />
                <Text maxFontSizeMultiplier={1.3} style={styles.legendText}>Protein</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: colors.success }]} />
                <Text maxFontSizeMultiplier={1.3} style={styles.legendText}>Free veg</Text>
              </View>
            </View>
          </Card>
        </Animated.View>

        {/* Method */}
        <Animated.View entering={FadeInDown.delay(160).springify().damping(18)}>
          <Card variant="elevated">
            <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Method</Text>
            {recipe.method.map((step, i) => (
              <View key={i} style={styles.stepRow}>
                <View style={styles.stepCircle}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.stepNumber}>{i + 1}</Text>
                </View>
                <Text maxFontSizeMultiplier={1.3} style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </Card>
        </Animated.View>

        {/* Why This Works */}
        {recipe.whyThisWorks && (
          <Animated.View entering={FadeInDown.delay(240).springify().damping(18)}>
            <Card variant="brand">
              <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Why this works</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.whyText}>{recipe.whyThisWorks}</Text>
            </Card>
          </Animated.View>
        )}

        {/* Swaps */}
        {recipe.swaps && recipe.swaps.length > 0 && (
          <Animated.View entering={FadeInDown.delay(320).springify().damping(18)}>
            <Card variant="elevated">
              <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Easy swaps</Text>
              {recipe.swaps.map((swap, i) => (
                <View key={i} style={styles.swapRow}>
                  <Icon name="return" size={14} color={colors.brand} />
                  <Text maxFontSizeMultiplier={1.3} style={styles.swapText}>{swap}</Text>
                </View>
              ))}
            </Card>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // Header
  headerGradient: {
    paddingBottom: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  headerTitle: {
    ...typography.heading.sizes.h3,
    color: colors.textPrimary,
  },

  // Content
  scrollContent: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.xl * 2,
    gap: spacing.md,
  },

  title: {
    ...typography.heading.sizes.h1,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  region: {
    ...typography.body.sizes.sm,
    color: colors.textTertiary,
    marginBottom: spacing.md,
  },

  // Meta grid
  metaGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  metaItem: {
    alignItems: 'center',
    gap: 4,
  },
  metaValue: {
    ...typography.heading.sizes.h3,
    color: colors.textPrimary,
  },
  metaLabel: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
  },

  // Tags
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.sm,
  },
  tagText: {
    ...typography.body.sizes.xs,
    fontWeight: '600',
  },

  // Sections
  sectionTitle: {
    ...typography.heading.sizes.h3,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },

  // Ingredients
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  ingredientDot: {
    width: 20,
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  ingredientName: {
    ...typography.body.sizes.sm,
    color: colors.textPrimary,
    flex: 1,
    marginLeft: spacing.xs,
  },
  ingredientAmount: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    minWidth: 80,
    textAlign: 'right',
  },
  ingredientPoints: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    minWidth: 50,
    textAlign: 'right',
    fontWeight: '500',
  },
  ingredientLegend: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendText: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
  },

  // Method
  stepRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.brandLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
    marginTop: 2,
  },
  stepNumber: {
    ...typography.body.sizes.xs,
    color: colors.brand,
    fontWeight: '700',
  },
  stepText: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },

  // Why this works
  whyText: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    lineHeight: 22,
    fontStyle: 'italic',
  },

  // Swaps
  swapRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  swapText: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },

  // Empty
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body.sizes.md,
    color: colors.textTertiary,
  },
});
