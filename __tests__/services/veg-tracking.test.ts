import { initSecureStorage } from '@services/secure-storage';
import { saveDailyLog, getDailyLog } from '@services/storage';
import { getVegEMATag } from '@services/ema';
import type { DailyLog } from '../../src/types';

beforeAll(async () => {
  await initSecureStorage();
});

const makeLog = (overrides: Partial<DailyLog> = {}): DailyLog => ({
  date: '2026-03-22',
  pointsConsumed: 0,
  proteinPalms: 0,
  vegetableFists: 0,
  waterGlasses: 0,
  meals: [],
  returnedToStructure: false,
  ateOut: false,
  slipped: false,
  ...overrides,
});

const meal = {
  id: 'meal-1',
  type: 'lunch' as const,
  time: '12:00',
  proteinSource: 'Chicken',
  vegetables: true,
  estimatedPoints: 400,
  proteinPalms: 2,
};

// ─── DailyLog defaults ────────────────────────────────────

describe('DailyLog.vegetableFists default', () => {
  it('defaults to 0 in a new log', () => {
    const log = makeLog();
    expect(log.vegetableFists).toBe(0);
  });
});

// ─── Storage persistence ──────────────────────────────────

describe('vegetable fists persistence', () => {
  it('saves and retrieves vegetableFists = 3', async () => {
    const log = makeLog({ vegetableFists: 3 });
    await saveDailyLog(log);
    const retrieved = await getDailyLog('2026-03-22');
    expect(retrieved?.vegetableFists).toBe(3);
  });
});

// ─── EMA tag: veg_rich ────────────────────────────────────

describe('getVegEMATag', () => {
  it('returns [veg_rich] when vegetableFists >= 2 AND hasMeals is true', () => {
    expect(getVegEMATag(2, true)).toEqual(['veg_rich']);
    expect(getVegEMATag(6, true)).toEqual(['veg_rich']);
  });

  it('returns [] when vegetableFists >= 2 but no meals logged', () => {
    expect(getVegEMATag(2, false)).toEqual([]);
    expect(getVegEMATag(4, false)).toEqual([]);
  });

  it('returns [] when vegetableFists < 2 even with meals', () => {
    expect(getVegEMATag(0, true)).toEqual([]);
    expect(getVegEMATag(1, true)).toEqual([]);
  });

  it('returns [] when both conditions unmet', () => {
    expect(getVegEMATag(0, false)).toEqual([]);
  });
});
