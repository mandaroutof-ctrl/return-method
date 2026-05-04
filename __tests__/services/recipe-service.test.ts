import {
  searchRecipes,
  getRecipeById,
  getRecipesByMealType,
  getQuickRecipes,
  getBatchRecipes,
  getTotalTime,
  getRecipeCount,
} from '../../src/services/recipe-service';
import { ukRecipes } from '../../src/data/recipes/uk-recipes';

describe('Recipe Service', () => {
  describe('data integrity', () => {
    it('has at least 25 UK recipes', () => {
      expect(ukRecipes.length).toBeGreaterThanOrEqual(25);
    });

    it('every recipe has required fields', () => {
      for (const recipe of ukRecipes) {
        expect(recipe.id).toBeTruthy();
        expect(recipe.title).toBeTruthy();
        expect(recipe.locale).toBe('GB');
        expect(recipe.region).toBeTruthy();
        expect(recipe.category).toBeTruthy();
        expect(recipe.mealType).toBeTruthy();
        expect(typeof recipe.proteinG).toBe('number');
        expect(recipe.proteinG).toBeGreaterThan(0);
        expect(typeof recipe.totalPoints).toBe('number');
        expect(recipe.totalPoints).toBeGreaterThan(0);
        expect(typeof recipe.servings).toBe('number');
        expect(recipe.servings).toBeGreaterThan(0);
        expect(typeof recipe.prepTimeMin).toBe('number');
        expect(typeof recipe.cookTimeMin).toBe('number');
        expect(recipe.satiety).toBeTruthy();
        expect(typeof recipe.isQuick).toBe('boolean');
        expect(typeof recipe.isBatchFriendly).toBe('boolean');
        expect(Array.isArray(recipe.dietaryTags)).toBe(true);
        expect(recipe.ingredients.length).toBeGreaterThan(0);
        expect(recipe.method.length).toBeGreaterThan(0);
      }
    });

    it('all recipe IDs are unique', () => {
      const ids = ukRecipes.map((r) => r.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('all IDs follow gb-rec- prefix convention', () => {
      for (const recipe of ukRecipes) {
        expect(recipe.id).toMatch(/^gb-rec-/);
      }
    });

    it('covers all meal types', () => {
      const mealTypes = new Set(ukRecipes.map((r) => r.mealType));
      expect(mealTypes.has('breakfast')).toBe(true);
      expect(mealTypes.has('lunch')).toBe(true);
      expect(mealTypes.has('dinner')).toBe(true);
      expect(mealTypes.has('snack')).toBe(true);
    });

    it('every recipe has whyThisWorks explanation', () => {
      for (const recipe of ukRecipes) {
        expect(recipe.whyThisWorks).toBeTruthy();
      }
    });

    it('every ingredient has required fields', () => {
      for (const recipe of ukRecipes) {
        for (const ing of recipe.ingredients) {
          expect(ing.name).toBeTruthy();
          expect(ing.amount).toBeTruthy();
          expect(typeof ing.points).toBe('number');
          expect(typeof ing.isProtein).toBe('boolean');
          expect(typeof ing.isFreeVeg).toBe('boolean');
        }
      }
    });

    it('quick recipes are actually under 20 min total', () => {
      const quickRecipes = ukRecipes.filter((r) => r.isQuick);
      expect(quickRecipes.length).toBeGreaterThan(0);
      for (const recipe of quickRecipes) {
        expect(recipe.prepTimeMin + recipe.cookTimeMin).toBeLessThanOrEqual(20);
      }
    });
  });

  describe('searchRecipes', () => {
    it('returns all recipes when no filter given', () => {
      const results = searchRecipes({ limit: 50 });
      expect(results.length).toBe(ukRecipes.length);
    });

    it('filters by query (title match)', () => {
      const results = searchRecipes({ query: 'chicken' });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        const hasMatch =
          r.title.toLowerCase().includes('chicken') ||
          r.ingredients.some((i) => i.name.toLowerCase().includes('chicken'));
        expect(hasMatch).toBe(true);
      }
    });

    it('filters by query (ingredient match)', () => {
      const results = searchRecipes({ query: 'salmon' });
      expect(results.length).toBeGreaterThan(0);
    });

    it('filters by meal type', () => {
      const results = searchRecipes({ mealType: 'breakfast' });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.mealType).toBe('breakfast');
      }
    });

    it('filters by category', () => {
      const results = searchRecipes({ category: 'batch' });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.category).toBe('batch');
      }
    });

    it('filters by dietary tag', () => {
      const results = searchRecipes({ dietaryTag: 'vegetarian' });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.dietaryTags).toContain('vegetarian');
      }
    });

    it('filters by max points', () => {
      const results = searchRecipes({ maxPoints: 300 });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.totalPoints).toBeLessThanOrEqual(300);
      }
    });

    it('filters by max total time', () => {
      const results = searchRecipes({ maxPrepTimeMin: 15 });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.prepTimeMin + r.cookTimeMin).toBeLessThanOrEqual(15);
      }
    });

    it('filters quick only', () => {
      const results = searchRecipes({ quickOnly: true });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.isQuick).toBe(true);
      }
    });

    it('filters batch friendly only', () => {
      const results = searchRecipes({ batchFriendlyOnly: true });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.isBatchFriendly).toBe(true);
      }
    });

    it('combines filters', () => {
      const results = searchRecipes({
        mealType: 'dinner',
        quickOnly: true,
        locale: 'GB',
      });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.mealType).toBe('dinner');
        expect(r.isQuick).toBe(true);
      }
    });

    it('returns empty for no match', () => {
      const results = searchRecipes({ query: 'xyznonexistent' });
      expect(results).toHaveLength(0);
    });
  });

  describe('getRecipeById', () => {
    it('returns the correct recipe', () => {
      const recipe = getRecipeById('gb-rec-one-pan-fish');
      expect(recipe).toBeDefined();
      expect(recipe?.title).toContain('Cod');
    });

    it('returns undefined for unknown ID', () => {
      expect(getRecipeById('unknown-id')).toBeUndefined();
    });
  });

  describe('getRecipesByMealType', () => {
    it('groups recipes by meal type', () => {
      const grouped = getRecipesByMealType();
      expect(grouped.breakfast.length).toBeGreaterThan(0);
      expect(grouped.lunch.length).toBeGreaterThan(0);
      expect(grouped.dinner.length).toBeGreaterThan(0);
      expect(grouped.snack.length).toBeGreaterThan(0);
    });

    it('filters by locale', () => {
      const grouped = getRecipesByMealType('GB');
      const total =
        grouped.breakfast.length +
        grouped.lunch.length +
        grouped.dinner.length +
        grouped.snack.length;
      expect(total).toBe(ukRecipes.length);
    });
  });

  describe('getQuickRecipes', () => {
    it('returns only quick recipes', () => {
      const quick = getQuickRecipes();
      expect(quick.length).toBeGreaterThan(0);
      for (const r of quick) {
        expect(r.isQuick).toBe(true);
      }
    });
  });

  describe('getBatchRecipes', () => {
    it('returns only batch-friendly recipes', () => {
      const batch = getBatchRecipes();
      expect(batch.length).toBeGreaterThan(0);
      for (const r of batch) {
        expect(r.isBatchFriendly).toBe(true);
      }
    });
  });

  describe('getTotalTime', () => {
    it('calculates total time correctly', () => {
      const recipe = getRecipeById('gb-rec-one-pan-fish');
      expect(recipe).toBeDefined();
      if (recipe) {
        expect(getTotalTime(recipe)).toBe(
          recipe.prepTimeMin + recipe.cookTimeMin,
        );
      }
    });
  });

  describe('getRecipeCount', () => {
    it('returns total count without locale', () => {
      expect(getRecipeCount()).toBe(ukRecipes.length);
    });

    it('returns GB count with locale', () => {
      expect(getRecipeCount('GB')).toBe(ukRecipes.length);
    });
  });
});
