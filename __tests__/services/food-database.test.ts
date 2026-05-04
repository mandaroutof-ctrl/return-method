import {
  searchFoods,
  getFoodById,
  getFoodsByCategory,
  getFreeVegetables,
  getProteinSources,
  calculatePoints,
  getFoodCount,
  getBetterSwaps,
  getFoodsByProcessingLevel,
} from '../../src/services/food-database';
import { ukFoods } from '../../src/data/foods/uk-foods';
import type { ProcessingLevel } from '../../src/types';

// Mock user-foods so food-database tests only cover the local UK food data
jest.mock('../../src/services/user-foods', () => ({
  getUserFoods: () => [],
  userFoodToFoodItem: (f: unknown) => f,
}));

describe('Food Database Service', () => {
  describe('data integrity', () => {
    it('has at least 340 UK food items', () => {
      expect(ukFoods.length).toBeGreaterThanOrEqual(340);
    });

    it('every food has required fields', () => {
      for (const food of ukFoods) {
        expect(food.id).toBeTruthy();
        expect(food.name).toBeTruthy();
        expect(food.locale).toBe('GB');
        expect(food.category).toBeTruthy();
        expect(typeof food.pointsPer100g).toBe('number');
        expect(typeof food.proteinPer100g).toBe('number');
        expect(typeof food.typicalServingG).toBe('number');
        expect(food.typicalServingLabel).toBeTruthy();
        expect(typeof food.pointsPerServing).toBe('number');
        expect(typeof food.isFreeVeg).toBe('boolean');
        expect(Array.isArray(food.dietaryTags)).toBe(true);
      }
    });

    it('all food IDs are unique', () => {
      const ids = ukFoods.map((f) => f.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('free vegetables have 0 pointsPerServing', () => {
      const freeVeg = ukFoods.filter((f) => f.isFreeVeg);
      expect(freeVeg.length).toBeGreaterThan(0);
      for (const veg of freeVeg) {
        expect(veg.pointsPerServing).toBe(0);
      }
    });

    it('all IDs follow gb- prefix convention', () => {
      for (const food of ukFoods) {
        expect(food.id).toMatch(/^gb-/);
      }
    });

    it('covers all plate formula categories', () => {
      const categories = new Set(ukFoods.map((f) => f.category));
      expect(categories.has('protein')).toBe(true);
      expect(categories.has('vegetable')).toBe(true);
      expect(categories.has('carb')).toBe(true);
      expect(categories.has('fat')).toBe(true);
    });

    it('covers drink and condiment categories', () => {
      const categories = new Set(ukFoods.map((f) => f.category));
      expect(categories.has('drink')).toBe(true);
      expect(categories.has('condiment')).toBe(true);
    });

    it('has at least 10 drinks', () => {
      const drinks = ukFoods.filter((f) => f.category === 'drink');
      expect(drinks.length).toBeGreaterThanOrEqual(10);
    });

    it('has at least 5 condiments', () => {
      const condiments = ukFoods.filter((f) => f.category === 'condiment');
      expect(condiments.length).toBeGreaterThanOrEqual(5);
    });
  });

  describe('processingLevel', () => {
    const validLevels: ProcessingLevel[] = [
      'minimally_processed',
      'processed',
      'ultra_processed',
    ];

    it('at least 95% of foods have a processingLevel', () => {
      const withLevel = ukFoods.filter((f) => f.processingLevel);
      const coverage = withLevel.length / ukFoods.length;
      expect(coverage).toBeGreaterThanOrEqual(0.95);
    });

    it('all processingLevel values are valid enum values', () => {
      for (const food of ukFoods) {
        if (food.processingLevel) {
          expect(validLevels).toContain(food.processingLevel);
        }
      }
    });

    it('has foods in each processing level', () => {
      for (const level of validLevels) {
        const foods = ukFoods.filter((f) => f.processingLevel === level);
        expect(foods.length).toBeGreaterThan(0);
      }
    });
  });

  describe('betterSwaps', () => {
    it('at least 15 foods have betterSwaps', () => {
      const withSwaps = ukFoods.filter(
        (f) => f.betterSwaps && f.betterSwaps.length > 0,
      );
      expect(withSwaps.length).toBeGreaterThanOrEqual(15);
    });

    it('all swap IDs reference existing foods', () => {
      const allIds = new Set(ukFoods.map((f) => f.id));
      for (const food of ukFoods) {
        if (food.betterSwaps) {
          for (const swapId of food.betterSwaps) {
            expect(allIds.has(swapId)).toBe(true);
          }
        }
      }
    });

    it('no food swaps to itself', () => {
      for (const food of ukFoods) {
        if (food.betterSwaps) {
          expect(food.betterSwaps).not.toContain(food.id);
        }
      }
    });
  });

  describe('aliases', () => {
    it('at least 60% of foods have at least one alias', () => {
      const withAliases = ukFoods.filter(
        (f) => f.aliases && f.aliases.length > 0,
      );
      const coverage = withAliases.length / ukFoods.length;
      expect(coverage).toBeGreaterThanOrEqual(0.6);
    });

    it('every food has at least 2 aliases', () => {
      for (const food of ukFoods) {
        expect(food.aliases?.length).toBeGreaterThanOrEqual(2);
      }
    });
  });

  describe('category coverage (Sprint 2C)', () => {
    it('has at least 20 British-Indian foods', () => {
      const indianFoods = ukFoods.filter((f) => {
        const sub = (f.subcategory || '').toLowerCase();
        const aliases = (f.aliases || []).map((a) => a.toLowerCase());
        return (
          sub.includes('indian') ||
          sub.includes('curry') ||
          aliases.some((a) => a.includes('curry') || a.includes('indian'))
        );
      });
      expect(indianFoods.length).toBeGreaterThanOrEqual(20);
    });

    it('has at least 10 dessert/sweet items', () => {
      const desserts = ukFoods.filter((f) => {
        const sub = (f.subcategory || '').toLowerCase();
        return sub.includes('dessert') || sub.includes('sweet');
      });
      expect(desserts.length).toBeGreaterThanOrEqual(10);
    });

    it('has at least 8 ready meal items', () => {
      const readyMeals = ukFoods.filter((f) => {
        const sub = (f.subcategory || '').toLowerCase();
        const name = f.name.toLowerCase();
        return sub.includes('ready meal') || name.includes('ready meal');
      });
      expect(readyMeals.length).toBeGreaterThanOrEqual(8);
    });

    it('has at least 8 sandwich/wrap items', () => {
      const sandwiches = ukFoods.filter((f) => {
        const sub = (f.subcategory || '').toLowerCase();
        const name = f.name.toLowerCase();
        return (
          sub.includes('sandwich') ||
          name.includes('sandwich') ||
          name.includes('wrap') ||
          name.includes('toastie')
        );
      });
      expect(sandwiches.length).toBeGreaterThanOrEqual(8);
    });
  });

  describe('searchFoods', () => {
    it('returns all foods when no filter given', () => {
      const results = searchFoods({ limit: 500 });
      expect(results.length).toBe(ukFoods.length);
    });

    it('filters by query (name match)', () => {
      const results = searchFoods({ query: 'chicken' });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.name.toLowerCase()).toContain('chicken');
      }
    });

    it('filters by query (alias match)', () => {
      const results = searchFoods({ query: 'fries' });
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].name.toLowerCase()).toContain('chip');
    });

    it('filters by category', () => {
      const results = searchFoods({ category: 'protein' });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.category).toBe('protein');
      }
    });

    it('filters by dietary tag', () => {
      const results = searchFoods({ dietaryTag: 'vegan' });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.dietaryTags).toContain('vegan');
      }
    });

    it('filters free veg only', () => {
      const results = searchFoods({ freeVegOnly: true, limit: 100 });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.isFreeVeg).toBe(true);
      }
    });

    it('filters by locale', () => {
      const results = searchFoods({ locale: 'GB', limit: 500 });
      expect(results.length).toBe(ukFoods.length);
      for (const r of results) {
        expect(r.locale).toBe('GB');
      }
    });

    it('respects limit', () => {
      const results = searchFoods({ limit: 5 });
      expect(results.length).toBeLessThanOrEqual(5);
    });

    it('combines filters', () => {
      const results = searchFoods({
        category: 'protein',
        dietaryTag: 'pescatarian',
        locale: 'GB',
      });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.category).toBe('protein');
        expect(r.dietaryTags).toContain('pescatarian');
      }
    });

    it('returns empty for no match', () => {
      const results = searchFoods({ query: 'xyznonexistent' });
      expect(results).toHaveLength(0);
    });

    it('filters by processingLevel', () => {
      const results = searchFoods({
        processingLevel: 'minimally_processed',
        limit: 500,
      });
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.processingLevel).toBe('minimally_processed');
      }
    });
  });

  describe('getFoodById', () => {
    it('returns the correct food', () => {
      const food = getFoodById('gb-chicken-breast');
      expect(food).toBeDefined();
      expect(food?.name).toContain('Chicken breast');
    });

    it('returns undefined for unknown ID', () => {
      expect(getFoodById('unknown-id')).toBeUndefined();
    });
  });

  describe('getFoodsByCategory', () => {
    it('returns all proteins', () => {
      const proteins = getFoodsByCategory('protein');
      expect(proteins.length).toBeGreaterThan(5);
    });

    it('returns all vegetables', () => {
      const vegs = getFoodsByCategory('vegetable');
      expect(vegs.length).toBeGreaterThan(5);
    });
  });

  describe('getFreeVegetables', () => {
    it('returns only free veg', () => {
      const freeVeg = getFreeVegetables();
      expect(freeVeg.length).toBeGreaterThan(0);
      for (const v of freeVeg) {
        expect(v.isFreeVeg).toBe(true);
      }
    });
  });

  describe('getProteinSources', () => {
    it('returns protein-rich items sorted by density', () => {
      const proteins = getProteinSources();
      expect(proteins.length).toBeGreaterThan(0);
      for (let i = 1; i < proteins.length; i++) {
        expect(proteins[i - 1].proteinPer100g).toBeGreaterThanOrEqual(
          proteins[i].proteinPer100g,
        );
      }
    });
  });

  describe('calculatePoints', () => {
    it('calculates points for a regular food', () => {
      const chicken = getFoodById('gb-chicken-breast');
      expect(chicken).toBeDefined();
      if (chicken) {
        const points = calculatePoints(chicken, 130);
        expect(points).toBe(Math.round((148 * 130) / 100));
      }
    });

    it('returns 0 for free vegetables regardless of weight', () => {
      const broccoli = getFoodById('gb-broccoli');
      expect(broccoli).toBeDefined();
      if (broccoli) {
        expect(calculatePoints(broccoli, 500)).toBe(0);
      }
    });
  });

  describe('getFoodCount', () => {
    it('returns total count without locale', () => {
      expect(getFoodCount()).toBe(ukFoods.length);
    });

    it('returns GB count with locale', () => {
      expect(getFoodCount('GB')).toBe(ukFoods.length);
    });
  });

  describe('getBetterSwaps', () => {
    it('returns swap food items for a food with swaps', () => {
      const food = ukFoods.find(
        (f) => f.betterSwaps && f.betterSwaps.length > 0,
      );
      expect(food).toBeDefined();
      if (food) {
        const swaps = getBetterSwaps(food.id);
        expect(swaps.length).toBe(food.betterSwaps!.length);
        for (const swap of swaps) {
          expect(food.betterSwaps).toContain(swap.id);
        }
      }
    });

    it('returns empty array for food without swaps', () => {
      const food = ukFoods.find(
        (f) => !f.betterSwaps || f.betterSwaps.length === 0,
      );
      expect(food).toBeDefined();
      if (food) {
        const swaps = getBetterSwaps(food.id);
        expect(swaps).toHaveLength(0);
      }
    });

    it('returns empty array for unknown food ID', () => {
      const swaps = getBetterSwaps('unknown-id');
      expect(swaps).toHaveLength(0);
    });
  });

  describe('getFoodsByProcessingLevel', () => {
    it('returns minimally processed foods', () => {
      const results = getFoodsByProcessingLevel('minimally_processed');
      expect(results.length).toBeGreaterThan(0);
      for (const f of results) {
        expect(f.processingLevel).toBe('minimally_processed');
      }
    });

    it('returns ultra processed foods', () => {
      const results = getFoodsByProcessingLevel('ultra_processed');
      expect(results.length).toBeGreaterThan(0);
      for (const f of results) {
        expect(f.processingLevel).toBe('ultra_processed');
      }
    });

    it('filters by locale', () => {
      const results = getFoodsByProcessingLevel('processed', 'GB');
      expect(results.length).toBeGreaterThan(0);
      for (const f of results) {
        expect(f.locale).toBe('GB');
        expect(f.processingLevel).toBe('processed');
      }
    });
  });
});
