/**
 * food-api — Tests (TDD)
 *
 * Tests Open Food Facts barcode lookup + response mapping.
 * All network calls are mocked — no real HTTP in tests.
 */

import { lookupBarcode, mapOffProductToFoodItem } from '../../src/services/food-api';
import type { OffProduct } from '../../src/services/food-api';

// ─── Mock fetch ───────────────────────────────────────────

global.fetch = jest.fn();

function mockFetchResponse(data: unknown, ok = true) {
  (global.fetch as jest.Mock).mockResolvedValueOnce({
    ok,
    json: async () => data,
  });
}

function mockFetchNetworkError() {
  (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network request failed'));
}

// ─── Sample OFF product ───────────────────────────────────

const SAMPLE_PRODUCT: OffProduct = {
  product_name: 'Oat Biscuits',
  brands: 'HobNobs',
  nutriments: {
    'energy-kcal_100g': 467,
    proteins_100g: 7.2,
    fiber_100g: 3.5,
  },
  serving_size: '2 biscuits (26g)',
};

// ─── lookupBarcode ────────────────────────────────────────

describe('lookupBarcode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns a FoodItem when OFF finds the product (status: 1)', async () => {
    mockFetchResponse({ status: 1, product: SAMPLE_PRODUCT });
    const result = await lookupBarcode('5000168014018');
    expect(result).not.toBeNull();
    expect(result?.name).toBe('Oat Biscuits');
    expect(result?.id).toBe('off_5000168014018');
    expect(result?.barcode).toBe('5000168014018');
    expect(result?.source).toBe('open_food_facts');
  });

  it('returns null when product not found (status: 0)', async () => {
    mockFetchResponse({ status: 0, product: {} });
    const result = await lookupBarcode('0000000000000');
    expect(result).toBeNull();
  });

  it('returns null on network error (offline fallback)', async () => {
    mockFetchNetworkError();
    const result = await lookupBarcode('5000168014018');
    expect(result).toBeNull();
  });

  it('returns null on non-OK HTTP response', async () => {
    mockFetchResponse({}, false);
    const result = await lookupBarcode('5000168014018');
    expect(result).toBeNull();
  });

  it('calls the Open Food Facts API with the correct URL', async () => {
    mockFetchResponse({ status: 1, product: SAMPLE_PRODUCT });
    await lookupBarcode('1234567890123');
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('1234567890123'),
      expect.any(Object)
    );
  });
});

// ─── mapOffProductToFoodItem ──────────────────────────────

describe('mapOffProductToFoodItem', () => {
  it('maps energy-kcal_100g to pointsPer100g', () => {
    const result = mapOffProductToFoodItem(SAMPLE_PRODUCT, '5000168014018');
    expect(result.pointsPer100g).toBe(467);
  });

  it('maps proteins_100g to proteinPer100g', () => {
    const result = mapOffProductToFoodItem(SAMPLE_PRODUCT, '5000168014018');
    expect(result.proteinPer100g).toBe(7.2);
  });

  it('maps fiber_100g to fibrePer100g', () => {
    const result = mapOffProductToFoodItem(SAMPLE_PRODUCT, '5000168014018');
    expect(result.fibrePer100g).toBe(3.5);
  });

  it('parses serving size grams from serving_size string', () => {
    const result = mapOffProductToFoodItem(SAMPLE_PRODUCT, '5000168014018');
    expect(result.typicalServingG).toBe(26);
  });

  it('defaults typicalServingG to 100 when serving_size is missing', () => {
    const noServing = { ...SAMPLE_PRODUCT, serving_size: undefined };
    const result = mapOffProductToFoodItem(noServing, '0000000000000');
    expect(result.typicalServingG).toBe(100);
  });

  it('calculates pointsPerServing from pointsPer100g × servingG', () => {
    const result = mapOffProductToFoodItem(SAMPLE_PRODUCT, '5000168014018');
    // 467 * 26 / 100 = 121.42 → round to nearest integer
    expect(result.pointsPerServing).toBe(Math.round(467 * 26 / 100));
  });

  it('handles missing nutrients gracefully (defaults to 0)', () => {
    const sparse: OffProduct = {
      product_name: 'Mystery Food',
      nutriments: {},
    };
    const result = mapOffProductToFoodItem(sparse, '9999999999999');
    expect(result.pointsPer100g).toBe(0);
    expect(result.proteinPer100g).toBe(0);
    expect(result.fibrePer100g).toBe(0);
  });

  it('sets source to open_food_facts', () => {
    const result = mapOffProductToFoodItem(SAMPLE_PRODUCT, '5000168014018');
    expect(result.source).toBe('open_food_facts');
  });

  it('sets isFreeVeg to false for all scanned products', () => {
    const result = mapOffProductToFoodItem(SAMPLE_PRODUCT, '5000168014018');
    expect(result.isFreeVeg).toBe(false);
  });

  it('uses brand as subcategory when available', () => {
    const result = mapOffProductToFoodItem(SAMPLE_PRODUCT, '5000168014018');
    expect(result.subcategory).toBe('HobNobs');
  });
});
