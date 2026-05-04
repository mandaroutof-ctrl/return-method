import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { spacing, typography, borderRadius } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { Card } from '../../src/components/ui/Card';
import { Icon } from '../../src/components/ui/Icon';
import {
  searchRecipes,
  getRecipesByMealType,
} from '../../src/services/recipe-service';
import type { Recipe } from '../../src/types';

type MealFilter = 'all' | 'breakfast' | 'lunch' | 'dinner' | 'snack';
type CategoryFilter = 'all' | 'quick' | 'batch' | 'family';

const MEAL_FILTERS: { key: MealFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snack' },
];

const CATEGORY_FILTERS: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'quick', label: 'Quick (<20min)' },
  { key: 'batch', label: 'Batch Cook' },
  { key: 'family', label: 'Family' },
];

function RecipeCard({ recipe, index }: { recipe: Recipe; index: number }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const totalTime = recipe.prepTimeMin + recipe.cookTimeMin;
  const delay = Math.min(index * 60, 300);

  return (
    <Animated.View entering={FadeInDown.delay(delay).springify().damping(18)}>
      <Card
        variant="elevated"
        onPress={() =>
          router.push({ pathname: '/eat/recipe-detail', params: { id: recipe.id } } as any)
        }
        accessibilityLabel={recipe.title}
      >
        <View style={styles.recipeRow}>
          <View style={styles.recipeContent}>
            <Text maxFontSizeMultiplier={1.3} style={styles.recipeTitle}>
              {recipe.title}
            </Text>
            <View style={styles.metaRow}>
              <View style={styles.metaBadge}>
                <Icon name="clock" size={12} color={colors.textTertiary} />
                <Text maxFontSizeMultiplier={1.3} style={styles.metaText}>
                  {totalTime} min
                </Text>
              </View>
              <View style={styles.metaBadge}>
                <Icon name="target" size={12} color={colors.brand} />
                <Text maxFontSizeMultiplier={1.3} style={styles.metaTextBrand}>
                  {recipe.totalPoints} pts
                </Text>
              </View>
              <View style={styles.metaBadge}>
                <Icon name="flame" size={12} color={colors.accent} />
                <Text maxFontSizeMultiplier={1.3} style={styles.metaTextAccent}>
                  {recipe.proteinG}g protein
                </Text>
              </View>
            </View>
            <View style={styles.tagRow}>
              {recipe.isQuick && (
                <View style={[styles.tag, styles.tagQuick]}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.tagTextQuick}>Quick</Text>
                </View>
              )}
              {recipe.isBatchFriendly && (
                <View style={[styles.tag, styles.tagBatch]}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.tagTextBatch}>Batch</Text>
                </View>
              )}
              {recipe.satiety === 'high' && (
                <View style={[styles.tag, styles.tagSatiety]}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.tagTextSatiety}>High satiety</Text>
                </View>
              )}
            </View>
          </View>
          <Icon name="chevronRight" size={18} color={colors.textTertiary} />
        </View>
      </Card>
    </Animated.View>
  );
}

export default function RecipesScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [mealFilter, setMealFilter] = useState<MealFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const recipes = useMemo(() => {
    return searchRecipes({
      mealType: mealFilter === 'all' ? undefined : mealFilter,
      category: categoryFilter === 'all' ? undefined : (categoryFilter as any),
      quickOnly: categoryFilter === 'quick' ? true : undefined,
      batchFriendlyOnly: categoryFilter === 'batch' ? true : undefined,
      locale: 'GB',
      limit: 50,
    });
  }, [mealFilter, categoryFilter]);

  const renderItem = ({ item, index }: { item: Recipe; index: number }) => (
    <RecipeCard recipe={item} index={index} />
  );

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
            <Text maxFontSizeMultiplier={1.3} style={styles.headerTitle}>Recipes</Text>
            <View style={{ width: 24 }} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Meal type filter */}
      <View style={styles.filterRow}>
        {MEAL_FILTERS.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setMealFilter(f.key)}
            style={[
              styles.filterChip,
              mealFilter === f.key && styles.filterChipActive,
            ]}
            accessibilityLabel={`Filter: ${f.label}`}
            accessibilityState={{ selected: mealFilter === f.key }}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                styles.filterText,
                mealFilter === f.key && styles.filterTextActive,
              ]}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Category filter */}
      <View style={styles.filterRow}>
        {CATEGORY_FILTERS.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setCategoryFilter(f.key)}
            style={[
              styles.filterChipSmall,
              categoryFilter === f.key && styles.filterChipSmallActive,
            ]}
            accessibilityLabel={`Category: ${f.label}`}
            accessibilityState={{ selected: categoryFilter === f.key }}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                styles.filterTextSmall,
                categoryFilter === f.key && styles.filterTextSmallActive,
              ]}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Recipe count */}
      <Text maxFontSizeMultiplier={1.3} style={styles.resultCount}>
        {recipes.length} recipe{recipes.length !== 1 ? 's' : ''}
      </Text>

      {/* Recipe list */}
      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text maxFontSizeMultiplier={1.3} style={styles.emptyText}>
              No recipes match your filters. Try adjusting them.
            </Text>
          </View>
        }
      />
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
    ...typography.heading.sizes.h2,
    color: colors.textPrimary,
  },

  // Filters
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceElevated,
  },
  filterChipActive: {
    backgroundColor: colors.brand,
  },
  filterText: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: colors.textInverse,
  },
  filterChipSmall: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipSmallActive: {
    borderColor: colors.brand,
    backgroundColor: colors.brandLight,
  },
  filterTextSmall: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
  },
  filterTextSmallActive: {
    color: colors.brand,
    fontWeight: '600',
  },

  // Results
  resultCount: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    paddingHorizontal: spacing.base,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },

  // List
  listContent: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },

  // Recipe card
  recipeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recipeContent: {
    flex: 1,
  },
  recipeTitle: {
    ...typography.heading.sizes.h3,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
  },
  metaTextBrand: {
    ...typography.body.sizes.xs,
    color: colors.brand,
    fontWeight: '600',
  },
  metaTextAccent: {
    ...typography.body.sizes.xs,
    color: colors.accent,
    fontWeight: '600',
  },
  tagRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  tagQuick: {
    backgroundColor: colors.brandLight,
  },
  tagTextQuick: {
    ...typography.body.sizes.xs,
    color: colors.brand,
    fontWeight: '600',
  },
  tagBatch: {
    backgroundColor: colors.secondaryLight,
  },
  tagTextBatch: {
    ...typography.body.sizes.xs,
    color: colors.secondary,
    fontWeight: '600',
  },
  tagSatiety: {
    backgroundColor: colors.accentLight,
  },
  tagTextSatiety: {
    ...typography.body.sizes.xs,
    color: colors.accent,
    fontWeight: '600',
  },

  // Empty
  empty: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body.sizes.md,
    color: colors.textTertiary,
    textAlign: 'center',
  },
});
