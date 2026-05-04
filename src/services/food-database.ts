import { FoodItem, FoodCategory, FoodLocale, DietaryTag, ProcessingLevel, UserProfile } from '../types';
import { ukFoods } from '../data/foods/uk-foods';
import { getUserFoods, userFoodToFoodItem } from './user-foods';

export interface FoodSearchOptions {
  query?: string;
  category?: FoodCategory;
  locale?: FoodLocale;
  dietaryTag?: DietaryTag;
  dietaryPreference?: UserProfile['dietaryPreference'];
  freeVegOnly?: boolean;
  processingLevel?: ProcessingLevel;
  limit?: number;
  /** Include user-created foods in results (default: true) */
  includeUserFoods?: boolean;
}

/**
 * Map UserProfile.dietaryPreference to a DietaryTag filter.
 * Omnivore means no restriction. Returns undefined for omnivore.
 */
function preferenceToTag(
  pref: UserProfile['dietaryPreference'],
): DietaryTag | undefined {
  if (pref === 'omnivore') return undefined;
  return pref as DietaryTag;
}

const localFoods: FoodItem[] = [...ukFoods];

/**
 * Search the food database by name, alias, or category.
 * Includes local UK foods and user-created foods (newest first).
 */
export const searchFoods = (options: FoodSearchOptions = {}): FoodItem[] => {
  const {
    query,
    category,
    locale,
    dietaryTag,
    dietaryPreference,
    freeVegOnly,
    processingLevel,
    limit = 20,
    includeUserFoods = true,
  } = options;

  // Merge local + user foods — user foods appear first (personalised)
  const userItems: FoodItem[] = includeUserFoods
    ? getUserFoods().map(userFoodToFoodItem)
    : [];

  let results = [...userItems, ...localFoods];

  if (locale) {
    results = results.filter((f) => f.locale === locale);
  }

  if (category) {
    results = results.filter((f) => f.category === category);
  }

  // dietaryTag takes precedence; dietaryPreference is the auto-derived version
  const effectiveTag = dietaryTag ?? preferenceToTag(dietaryPreference ?? 'omnivore');
  if (effectiveTag) {
    results = results.filter((f) => f.dietaryTags.includes(effectiveTag));
  }

  if (freeVegOnly) {
    results = results.filter((f) => f.isFreeVeg);
  }

  if (processingLevel) {
    results = results.filter((f) => f.processingLevel === processingLevel);
  }

  if (query) {
    const q = query.toLowerCase().trim();
    results = results.filter((f) => {
      const nameMatch = f.name.toLowerCase().includes(q);
      const subcategoryMatch = f.subcategory?.toLowerCase().includes(q);
      const aliasMatch = f.aliases?.some((a) => a.toLowerCase().includes(q));
      return nameMatch || subcategoryMatch || aliasMatch;
    });
  }

  return results.slice(0, limit);
};

/**
 * Get a single food item by ID.
 */
export const getFoodById = (id: string): FoodItem | undefined => {
  return localFoods.find((f) => f.id === id);
};

/**
 * Get all foods in a given category.
 */
export const getFoodsByCategory = (
  category: FoodCategory,
  locale?: FoodLocale,
): FoodItem[] => {
  return localFoods.filter(
    (f) => f.category === category && (!locale || f.locale === locale),
  );
};

/**
 * Get all free (non-starchy) vegetables.
 */
export const getFreeVegetables = (locale?: FoodLocale): FoodItem[] => {
  return localFoods.filter(
    (f) => f.isFreeVeg && (!locale || f.locale === locale),
  );
};

/**
 * Get all protein sources, sorted by protein density.
 */
export const getProteinSources = (locale?: FoodLocale): FoodItem[] => {
  return localFoods
    .filter(
      (f) =>
        (f.category === 'protein' || f.category === 'dairy') &&
        f.proteinPer100g >= 6 &&
        (!locale || f.locale === locale),
    )
    .sort((a, b) => b.proteinPer100g - a.proteinPer100g);
};

/**
 * Calculate points for a given weight of a food item.
 */
export const calculatePoints = (food: FoodItem, weightG: number): number => {
  if (food.isFreeVeg) return 0;
  return Math.round((food.pointsPer100g * weightG) / 100);
};

/**
 * Get total food count by locale.
 */
export const getFoodCount = (locale?: FoodLocale): number => {
  if (!locale) return localFoods.length;
  return localFoods.filter((f) => f.locale === locale).length;
};

/**
 * Resolve betterSwaps IDs to FoodItem objects.
 */
export const getBetterSwaps = (foodId: string): FoodItem[] => {
  const food = getFoodById(foodId);
  if (!food?.betterSwaps?.length) return [];
  return food.betterSwaps
    .map((id) => getFoodById(id))
    .filter((f): f is FoodItem => f !== undefined);
};

/**
 * Get all foods by processing level, optionally filtered by locale.
 */
export const getFoodsByProcessingLevel = (
  level: ProcessingLevel,
  locale?: FoodLocale,
): FoodItem[] => {
  return localFoods.filter(
    (f) => f.processingLevel === level && (!locale || f.locale === locale),
  );
};
