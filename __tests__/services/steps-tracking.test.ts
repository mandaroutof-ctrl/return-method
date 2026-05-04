import { initSecureStorage } from '@services/secure-storage';
import { getStepsToday } from '@services/health-data';
import { getStepsEMATag } from '@services/ema';

beforeAll(async () => {
  await initSecureStorage();
});

// ─── getStepsToday ────────────────────────────────────────

describe('getStepsToday', () => {
  it('returns a number or null', async () => {
    // Returns a number on iOS (mocked HealthKit) or null on web stub
    const result = await getStepsToday();
    expect(result === null || typeof result === 'number').toBe(true);
  });
});

// ─── EMA tags from step count ─────────────────────────────

describe('getStepsEMATag', () => {
  it('returns [active] when steps > 7500', () => {
    expect(getStepsEMATag(7501)).toEqual(['active']);
    expect(getStepsEMATag(10000)).toEqual(['active']);
  });

  it('returns [sedentary] when steps < 2000', () => {
    expect(getStepsEMATag(0)).toEqual(['sedentary']);
    expect(getStepsEMATag(1999)).toEqual(['sedentary']);
  });

  it('returns [] when steps between 2000 and 7500 inclusive', () => {
    expect(getStepsEMATag(2000)).toEqual([]);
    expect(getStepsEMATag(5000)).toEqual([]);
    expect(getStepsEMATag(7500)).toEqual([]);
  });

  it('returns [] when steps is null', () => {
    expect(getStepsEMATag(null)).toEqual([]);
  });
});
