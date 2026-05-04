/**
 * user-foods — Tests (TDD)
 *
 * Tests CRUD for user-created foods stored in encrypted local storage.
 */

import {
  saveUserFood,
  getUserFoods,
  deleteUserFood,
  userFoodToFoodItem,
} from '../../src/services/user-foods';
import type { UserFood } from '../../src/types';

// ─── Mocks ────────────────────────────────────────────────

const mockSecureStore: Record<string, string> = {};

jest.mock('../../src/services/secure-storage', () => ({
  secureSetItem: (key: string, value: string) => { mockSecureStore[key] = value; },
  secureGetItem: (key: string) => mockSecureStore[key] ?? null,
  secureDeleteItem: (key: string) => { delete mockSecureStore[key]; },
  secureGetAllKeys: () => Object.keys(mockSecureStore),
}));

jest.mock('../../src/services/audit-log', () => ({
  logAuditEvent: jest.fn(),
}));

// ─── Sample food ──────────────────────────────────────────

const SAMPLE_FOOD: UserFood = {
  id: 'user_abc123',
  name: 'Mum\'s Chicken Curry',
  brand: undefined,
  barcode: undefined,
  pointsPer100g: 120,
  proteinPer100g: 18,
  fibrePer100g: 2,
  typicalServingG: 300,
  typicalServingLabel: '1 bowl',
  source: 'user_created',
  createdAt: '2026-04-02T10:00:00.000Z',
};

// ─── saveUserFood ─────────────────────────────────────────

describe('saveUserFood', () => {
  beforeEach(() => {
    Object.keys(mockSecureStore).forEach((k) => delete mockSecureStore[k]);
  });

  it('saves a user food to secure storage', async () => {
    await saveUserFood(SAMPLE_FOOD);
    const foods = getUserFoods();
    expect(foods).toHaveLength(1);
    expect(foods[0].name).toBe("Mum's Chicken Curry");
  });

  it('saves multiple user foods', async () => {
    const food2: UserFood = { ...SAMPLE_FOOD, id: 'user_def456', name: 'Dad\'s Pasta' };
    await saveUserFood(SAMPLE_FOOD);
    await saveUserFood(food2);
    const foods = getUserFoods();
    expect(foods).toHaveLength(2);
  });

  it('does not duplicate a food with the same id', async () => {
    await saveUserFood(SAMPLE_FOOD);
    await saveUserFood({ ...SAMPLE_FOOD, name: 'Updated name' });
    const foods = getUserFoods();
    expect(foods).toHaveLength(1);
    expect(foods[0].name).toBe('Updated name');
  });
});

// ─── getUserFoods ─────────────────────────────────────────

describe('getUserFoods', () => {
  beforeEach(() => {
    Object.keys(mockSecureStore).forEach((k) => delete mockSecureStore[k]);
  });

  it('returns empty array when no user foods exist', () => {
    const foods = getUserFoods();
    expect(foods).toEqual([]);
  });

  it('returns previously saved user foods', async () => {
    await saveUserFood(SAMPLE_FOOD);
    const foods = getUserFoods();
    expect(foods[0].id).toBe('user_abc123');
  });
});

// ─── deleteUserFood ───────────────────────────────────────

describe('deleteUserFood', () => {
  beforeEach(() => {
    Object.keys(mockSecureStore).forEach((k) => delete mockSecureStore[k]);
  });

  it('removes a food by id', async () => {
    await saveUserFood(SAMPLE_FOOD);
    await deleteUserFood('user_abc123');
    const foods = getUserFoods();
    expect(foods).toHaveLength(0);
  });

  it('does not error when deleting a food that does not exist', async () => {
    await expect(deleteUserFood('nonexistent_id')).resolves.not.toThrow();
  });

  it('only removes the targeted food when multiple exist', async () => {
    const food2: UserFood = { ...SAMPLE_FOOD, id: 'user_def456', name: 'Second food' };
    await saveUserFood(SAMPLE_FOOD);
    await saveUserFood(food2);
    await deleteUserFood('user_abc123');
    const foods = getUserFoods();
    expect(foods).toHaveLength(1);
    expect(foods[0].id).toBe('user_def456');
  });
});

// ─── userFoodToFoodItem ───────────────────────────────────

describe('userFoodToFoodItem', () => {
  it('converts UserFood to a FoodItem with source user_created', () => {
    const item = userFoodToFoodItem(SAMPLE_FOOD);
    expect(item.source).toBe('user_created');
  });

  it('sets id, name, and nutrient values correctly', () => {
    const item = userFoodToFoodItem(SAMPLE_FOOD);
    expect(item.id).toBe('user_abc123');
    expect(item.name).toBe("Mum's Chicken Curry");
    expect(item.pointsPer100g).toBe(120);
    expect(item.proteinPer100g).toBe(18);
  });

  it('calculates pointsPerServing from pointsPer100g and typicalServingG', () => {
    const item = userFoodToFoodItem(SAMPLE_FOOD);
    // 120 * 300 / 100 = 360
    expect(item.pointsPerServing).toBe(360);
  });

  it('sets isFreeVeg to false for all user foods', () => {
    const item = userFoodToFoodItem(SAMPLE_FOOD);
    expect(item.isFreeVeg).toBe(false);
  });

  it('carries barcode through to FoodItem', () => {
    const withBarcode: UserFood = { ...SAMPLE_FOOD, barcode: '1234567890' };
    const item = userFoodToFoodItem(withBarcode);
    expect(item.barcode).toBe('1234567890');
  });
});
