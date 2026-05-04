/**
 * food-api — Open Food Facts integration
 *
 * Provides barcode lookup via the Open Food Facts public API.
 * All lookups return null on error or not-found — never throws.
 *
 * OFF API: https://world.openfoodfacts.org/api/v2/product/{barcode}.json
 * Rate limit: ~100 req/min on the free tier. No API key needed.
 *
 * HIPAA: barcode lookups are product data (not PHI). Safe to call without auth.
 */

import type { FoodItem, FoodCategory } from '../types';

const OFF_BASE = 'https://world.openfoodfacts.org/api/v2/product';

// ─── OFF Response Shape ──────────────────────────────────

export interface OffNutriments {
  'energy-kcal_100g'?: number;
  proteins_100g?: number;
  fiber_100g?: number;
}

export interface OffProduct {
  product_name?: string;
  brands?: string;
  nutriments: OffNutriments;
  serving_size?: string;
}

interface OffApiResponse {
  status: number;    // 1 = found, 0 = not found
  product: OffProduct;
}

// ─── Serving Size Parser ─────────────────────────────────

/**
 * Extract grams from serving_size strings like:
 *   "2 biscuits (26g)", "30 g", "30g", "1 cup (240 ml)"
 * Returns 100 as default when no gram value is found.
 */
export function parseServingGrams(serving?: string): number {
  if (!serving) return 100;

  // Match "(26g)", "(26 g)", "30g", "30 g"
  const match = serving.match(/\(?\s*(\d+(?:\.\d+)?)\s*g\s*\)?/i);
  if (match) return Math.round(parseFloat(match[1]));

  return 100;
}

// ─── Mapping ─────────────────────────────────────────────

/**
 * Map an Open Food Facts product to our internal FoodItem shape.
 */
export function mapOffProductToFoodItem(product: OffProduct, barcode: string): FoodItem {
  const kcal = product.nutriments['energy-kcal_100g'] ?? 0;
  const protein = product.nutriments['proteins_100g'] ?? 0;
  const fibre = product.nutriments['fiber_100g'] ?? 0;
  const servingG = parseServingGrams(product.serving_size);

  return {
    id: `off_${barcode}`,
    name: product.product_name || 'Unknown product',
    locale: 'GB',
    category: 'composite' as FoodCategory,
    pointsPer100g: Math.round(kcal),
    proteinPer100g: Math.round(protein * 10) / 10,
    fibrePer100g: Math.round(fibre * 10) / 10,
    typicalServingG: servingG,
    typicalServingLabel: product.serving_size || '100g',
    pointsPerServing: Math.round(kcal * servingG / 100),
    isFreeVeg: false,
    dietaryTags: [],
    subcategory: product.brands || undefined,
    processingLevel: 'ultra_processed',
    source: 'open_food_facts',
    barcode,
  };
}

// ─── Barcode Lookup ──────────────────────────────────────

/**
 * Look up a product by barcode via Open Food Facts.
 *
 * Returns a FoodItem on success, null if not found or offline.
 * Never throws — all errors are caught and return null.
 */
export async function lookupBarcode(barcode: string): Promise<FoodItem | null> {
  try {
    const url = `${OFF_BASE}/${barcode}.json`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'ReturnMethod/1.1.0 (returnmethod.app)',
      },
    });

    if (!response.ok) return null;

    const data: OffApiResponse = await response.json();

    if (data.status !== 1 || !data.product) return null;

    return mapOffProductToFoodItem(data.product, barcode);
  } catch {
    // Network error, parse error, or timeout — silent fallback
    return null;
  }
}
