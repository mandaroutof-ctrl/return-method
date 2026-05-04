/**
 * user-foods — User-created food storage
 *
 * Users can create custom foods (from barcode scans or manually).
 * These are stored in encrypted MMKV storage (same as PHI) because
 * they represent personal eating data.
 *
 * All read operations are synchronous (MMKV is synchronous).
 * All write operations are async (fire-and-forget MMKV writes are sync
 * but we return Promise for consistent API with the rest of storage.ts).
 */

import { secureSetItem, secureGetItem } from './secure-storage';
import { logAuditEvent } from './audit-log';
import type { FoodItem, UserFood } from '../types';

const USER_FOODS_KEY = 'rm_user_foods';

// ─── Read ─────────────────────────────────────────────────

/** Return all user-created foods. Synchronous (MMKV). */
export function getUserFoods(): UserFood[] {
  const data = secureGetItem(USER_FOODS_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data) as UserFood[];
  } catch {
    return [];
  }
}

// ─── Write ────────────────────────────────────────────────

/** Save or update a user food (upsert by id). */
export async function saveUserFood(food: UserFood): Promise<void> {
  const existing = getUserFoods();
  const idx = existing.findIndex((f) => f.id === food.id);
  if (idx >= 0) {
    existing[idx] = food; // update
  } else {
    existing.unshift(food); // prepend — newest first
  }
  secureSetItem(USER_FOODS_KEY, JSON.stringify(existing));
  logAuditEvent('PHI_WRITE', USER_FOODS_KEY);
}

/** Delete a user food by id. */
export async function deleteUserFood(id: string): Promise<void> {
  const existing = getUserFoods();
  const filtered = existing.filter((f) => f.id !== id);
  secureSetItem(USER_FOODS_KEY, JSON.stringify(filtered));
  logAuditEvent('PHI_DELETE', USER_FOODS_KEY);
}

// ─── Conversion ───────────────────────────────────────────

/** Convert a UserFood to the shared FoodItem shape for search results. */
export function userFoodToFoodItem(food: UserFood): FoodItem {
  return {
    id: food.id,
    name: food.name,
    locale: 'GB',
    category: 'composite',
    pointsPer100g: food.pointsPer100g,
    proteinPer100g: food.proteinPer100g,
    fibrePer100g: food.fibrePer100g,
    typicalServingG: food.typicalServingG,
    typicalServingLabel: food.typicalServingLabel,
    pointsPerServing: Math.round(food.pointsPer100g * food.typicalServingG / 100),
    isFreeVeg: false,
    dietaryTags: [],
    subcategory: food.brand,
    source: 'user_created',
    barcode: food.barcode,
  };
}
