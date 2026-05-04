import { calculatePlan, shouldUsNonFastingTrack } from '../../src/services/onboarding-algorithm';
import type { SafetyExclusion } from '../../src/types';

describe('calculatePlan', () => {
  // ─── BMR (Mifflin-St Jeor) ────────────────────────────

  it('calculates correct BMR for female defaults', () => {
    const result = calculatePlan({});
    // Female BMR: 10*80 + 6.25*165 - 5*35 - 161 = 800 + 1031.25 - 175 - 161 = 1495.25
    // TDEE (light): 1495.25 * 1.375 = 2055.97
    // Budget (22% deficit): 2055.97 * 0.78 = 1603.66 → 1604
    expect(result.pointsBudget).toBe(1604);
  });

  it('calculates correct BMR for male', () => {
    const result = calculatePlan({ gender: 'male' });
    // Male BMR: 10*80 + 6.25*165 - 5*35 + 5 = 800 + 1031.25 - 175 + 5 = 1661.25
    // TDEE (light): 1661.25 * 1.375 = 2284.22
    // Budget (22% deficit): 2284.22 * 0.78 = 1781.69 → 1782
    expect(result.pointsBudget).toBe(1782);
  });

  it('uses female formula for gender "other"', () => {
    const result = calculatePlan({ gender: 'other' });
    // Should use the else branch (same as female)
    const femaleResult = calculatePlan({ gender: 'female' });
    expect(result.pointsBudget).toBe(femaleResult.pointsBudget);
  });

  // ─── Activity multipliers ─────────────────────────────

  it.each([
    ['sedentary', 1.2],
    ['light', 1.375],
    ['moderate', 1.55],
    ['active', 1.725],
  ] as const)('applies %s activity multiplier correctly', (activityLevel, multiplier) => {
    const result = calculatePlan({ activityLevel });
    // Female defaults: BMR = 1495.25
    const expectedBudget = Math.round(1495.25 * multiplier * 0.78);
    expect(result.pointsBudget).toBe(expectedBudget);
  });

  // ─── Protein target ───────────────────────────────────

  it('calculates protein target at 1.6g per kg of target weight', () => {
    const result = calculatePlan({ targetWeight: 65 });
    expect(result.proteinTargetG).toBe(104); // 65 * 1.6 = 104
  });

  it('uses default target weight of 70 when not provided', () => {
    const result = calculatePlan({});
    expect(result.proteinTargetG).toBe(112); // 70 * 1.6 = 112
  });

  it('rounds protein target to nearest integer', () => {
    const result = calculatePlan({ targetWeight: 73 });
    expect(result.proteinTargetG).toBe(117); // 73 * 1.6 = 116.8 → 117
  });

  // ─── Timing ───────────────────────────────────────────

  it('sets first meal 4 hours after wake time', () => {
    const result = calculatePlan({ wakeTime: '06:00' });
    expect(result.firstMealTime).toBe('10:00');
  });

  it('sets dinner cutoff 3 hours before sleep', () => {
    const result = calculatePlan({ sleepTime: '22:00' });
    expect(result.dinnerCutoffTime).toBe('19:00');
  });

  it('preserves minutes in meal times', () => {
    const result = calculatePlan({ wakeTime: '06:30', sleepTime: '22:45' });
    expect(result.firstMealTime).toBe('10:30');
    expect(result.dinnerCutoffTime).toBe('19:45');
  });

  it('pads single-digit hours with leading zero', () => {
    const result = calculatePlan({ wakeTime: '05:00', sleepTime: '21:00' });
    expect(result.firstMealTime).toBe('09:00');
  });

  it('handles late wake time (first meal past noon)', () => {
    const result = calculatePlan({ wakeTime: '10:00' });
    expect(result.firstMealTime).toBe('14:00');
  });

  it('handles early sleep time with negative cutoff wrapping to previous day', () => {
    const result = calculatePlan({ sleepTime: '02:00' });
    // cutoffH = 2 - 3 = -1 → -1 + 24 = 23
    expect(result.dinnerCutoffTime).toBe('23:00');
  });

  // ─── Fasting track logic ──────────────────────────────

  it('defaults to fasting track with no exclusions', () => {
    const result = calculatePlan({ exclusions: [] });
    expect(result.track).toBe('fasting');
  });

  it('switches to non_fasting when pregnant', () => {
    const result = calculatePlan({ exclusions: ['pregnant'] });
    expect(result.track).toBe('non_fasting');
  });

  it.each<SafetyExclusion>([
    'pregnant',
    'breastfeeding',
    'type1_diabetes',
    'insulin_dependent',
    'eating_disorder_history',
    'under_18',
    'doctor_advised_no_fasting',
    'dizzy_without_breakfast',
  ])('switches to non_fasting for exclusion: %s', (exclusion) => {
    const result = calculatePlan({ exclusions: [exclusion] });
    expect(result.track).toBe('non_fasting');
  });

  it('switches to non_fasting with multiple exclusions', () => {
    const result = calculatePlan({
      exclusions: ['pregnant', 'type1_diabetes'],
    });
    expect(result.track).toBe('non_fasting');
  });

  // ─── Defaults ─────────────────────────────────────────

  it('uses sensible defaults when called with empty object', () => {
    const result = calculatePlan({});
    expect(result.track).toBe('fasting');
    expect(result.pointsBudget).toBeGreaterThan(1000);
    expect(result.pointsBudget).toBeLessThan(3000);
    expect(result.proteinTargetG).toBe(112);
    expect(result.firstMealTime).toBe('11:00'); // 07:00 + 4
    expect(result.dinnerCutoffTime).toBe('20:00'); // 23:00 - 3
  });

  // ─── Edge cases ───────────────────────────────────────

  it('handles very light person', () => {
    const result = calculatePlan({
      currentWeight: 45,
      targetWeight: 42,
      height: 150,
      age: 25,
      gender: 'female',
      activityLevel: 'sedentary',
    });
    expect(result.pointsBudget).toBeGreaterThan(800);
    expect(result.pointsBudget).toBeLessThan(1500);
    expect(result.proteinTargetG).toBe(67); // 42 * 1.6 = 67.2 → 67
  });

  it('handles very heavy active person', () => {
    const result = calculatePlan({
      currentWeight: 150,
      targetWeight: 100,
      height: 190,
      age: 30,
      gender: 'male',
      activityLevel: 'active',
    });
    expect(result.pointsBudget).toBeGreaterThan(2500);
    expect(result.proteinTargetG).toBe(160); // 100 * 1.6
  });
});

describe('shouldUsNonFastingTrack', () => {
  it('returns false for empty exclusions', () => {
    expect(shouldUsNonFastingTrack([])).toBe(false);
  });

  it('returns true for any fasting exclusion', () => {
    expect(shouldUsNonFastingTrack(['pregnant'])).toBe(true);
  });

  it('returns true when multiple exclusions present', () => {
    expect(
      shouldUsNonFastingTrack(['breastfeeding', 'type1_diabetes'])
    ).toBe(true);
  });

  it('returns false for empty array', () => {
    expect(shouldUsNonFastingTrack([])).toBe(false);
  });
});
