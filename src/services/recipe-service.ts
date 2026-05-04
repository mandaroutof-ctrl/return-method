import { Recipe, FoodLocale, DietaryTag } from '../types';
import { ukRecipes } from '../data/recipes/uk-recipes';

export interface RecipeSearchOptions {
  query?: string;
  mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  category?: 'quick' | 'family' | 'batch' | 'social' | 'light';
  locale?: FoodLocale;
  dietaryTag?: DietaryTag;
  maxPoints?: number;
  maxPrepTimeMin?: number;
  quickOnly?: boolean;
  batchFriendlyOnly?: boolean;
  limit?: number;
}

const allRecipes: Recipe[] = [...ukRecipes];

/**
 * Search recipes by name, category, meal type, dietary tags, etc.
 */
export const searchRecipes = (options: RecipeSearchOptions = {}): Recipe[] => {
  const {
    query,
    mealType,
    category,
    locale,
    dietaryTag,
    maxPoints,
    maxPrepTimeMin,
    quickOnly,
    batchFriendlyOnly,
    limit = 25,
  } = options;

  let results = allRecipes;

  if (locale) {
    results = results.filter((r) => r.locale === locale);
  }

  if (mealType) {
    results = results.filter((r) => r.mealType === mealType);
  }

  if (category) {
    results = results.filter((r) => r.category === category);
  }

  if (dietaryTag) {
    results = results.filter((r) => r.dietaryTags.includes(dietaryTag));
  }

  if (maxPoints !== undefined) {
    results = results.filter((r) => r.totalPoints <= maxPoints);
  }

  if (maxPrepTimeMin !== undefined) {
    results = results.filter(
      (r) => r.prepTimeMin + r.cookTimeMin <= maxPrepTimeMin,
    );
  }

  if (quickOnly) {
    results = results.filter((r) => r.isQuick);
  }

  if (batchFriendlyOnly) {
    results = results.filter((r) => r.isBatchFriendly);
  }

  if (query) {
    const q = query.toLowerCase().trim();
    results = results.filter((r) => {
      const titleMatch = r.title.toLowerCase().includes(q);
      const ingredientMatch = r.ingredients.some((i) =>
        i.name.toLowerCase().includes(q),
      );
      const regionMatch = r.region.toLowerCase().includes(q);
      return titleMatch || ingredientMatch || regionMatch;
    });
  }

  return results.slice(0, limit);
};

/**
 * Get a single recipe by ID.
 */
export const getRecipeById = (id: string): Recipe | undefined => {
  return allRecipes.find((r) => r.id === id);
};

/**
 * Get recipes grouped by meal type.
 */
export const getRecipesByMealType = (
  locale?: FoodLocale,
): Record<string, Recipe[]> => {
  const filtered = locale
    ? allRecipes.filter((r) => r.locale === locale)
    : allRecipes;

  return {
    breakfast: filtered.filter((r) => r.mealType === 'breakfast'),
    lunch: filtered.filter((r) => r.mealType === 'lunch'),
    dinner: filtered.filter((r) => r.mealType === 'dinner'),
    snack: filtered.filter((r) => r.mealType === 'snack'),
  };
};

/**
 * Get quick recipes (total time <= 20 min).
 */
export const getQuickRecipes = (locale?: FoodLocale): Recipe[] => {
  return allRecipes.filter(
    (r) => r.isQuick && (!locale || r.locale === locale),
  );
};

/**
 * Get batch-friendly recipes for meal prep.
 */
export const getBatchRecipes = (locale?: FoodLocale): Recipe[] => {
  return allRecipes.filter(
    (r) => r.isBatchFriendly && (!locale || r.locale === locale),
  );
};

/**
 * Calculate total prep + cook time for a recipe.
 */
export const getTotalTime = (recipe: Recipe): number => {
  return recipe.prepTimeMin + recipe.cookTimeMin;
};

/**
 * Get recipe count by locale.
 */
export const getRecipeCount = (locale?: FoodLocale): number => {
  if (!locale) return allRecipes.length;
  return allRecipes.filter((r) => r.locale === locale).length;
};
