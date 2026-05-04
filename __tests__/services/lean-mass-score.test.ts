import { calculateLeanMassScore } from '../../src/services/lean-mass-score';
import type { DailyLog, UserProfile } from '../../src/types';

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'test-uuid',
    createdAt: '2026-01-01T00:00:00Z',
    country: 'GB',
    region: '',
    language: 'en',
    currentWeight: 80,
    targetWeight: 70,
    height: 170,
    age: 30,
    gender: 'female',
    activityLevel: 'light',
    socialEatingFrequency: 'weekly',
    workSchedule: 'regular',
    dietaryPreference: 'omnivore',
    wakeTime: '07:00',
    sleepTime: '23:00',
    exclusions: [],
    onboardingCompleted: true,
    track: 'fasting',
    pointsBudget: 1604,
    proteinTargetG: 112,
    firstMealTime: '11:00',
    dinnerCutoffTime: '20:00',
    profileVersion: 2,
    ...overrides,
  };
}

function makeDailyLog(overrides: Partial<DailyLog> = {}): DailyLog {
  return {
    date: '2026-03-01',
    pointsConsumed: 1500,
    proteinPalms: 3,
    vegetableFists: 3,
    waterGlasses: 6,
    meals: [
      { id: 'm1', type: 'lunch', time: '12:00', proteinSource: 'chicken', vegetables: true, estimatedPoints: 400, proteinPalms: 2 },
      { id: 'm2', type: 'dinner', time: '18:00', proteinSource: 'fish', vegetables: true, estimatedPoints: 500, proteinPalms: 1 },
      { id: 'm3', type: 'breakfast', time: '09:00', proteinSource: 'eggs', vegetables: false, estimatedPoints: 300, proteinPalms: 1 },
    ],
    returnedToStructure: false,
    ateOut: false,
    slipped: false,
    ...overrides,
  };
}

function makeLogsForDays(count: number, overrides: Partial<DailyLog> = {}): DailyLog[] {
  const start = new Date('2026-03-01T12:00:00Z');
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return makeDailyLog({ date: `${y}-${m}-${day}`, ...overrides });
  });
}

function makeWeightEntries(
  startDate: string,
  weights: number[]
): Array<{ date: string; weight: number }> {
  const start = new Date(startDate + 'T12:00:00Z');
  return weights.map((weight, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return { date: `${y}-${m}-${day}`, weight };
  });
}

describe('Lean Mass Score', () => {
  it('returns perfect score (100) with high protein, slow loss, consistent meals', () => {
    const logs = makeLogsForDays(14, { proteinPalms: 4 }); // 3+ palms every day
    const weights = makeWeightEntries('2026-03-01', Array.from({ length: 14 }, (_, i) => 80 - i * 0.05)); // ~0.35kg/week
    const profile = makeProfile();

    const result = calculateLeanMassScore(logs, profile, weights);
    expect(result.score).toBe(100);
    expect(result.rating).toBe('excellent');
    expect(result.components.proteinAdequacy).toBe(40);
    expect(result.components.mealConsistency).toBe(30);
  });

  it('returns excellent range (80+)', () => {
    const logs = makeLogsForDays(14, { proteinPalms: 3 }); // Just meeting threshold
    const weights = makeWeightEntries('2026-03-01', Array.from({ length: 14 }, (_, i) => 80 - i * 0.07)); // ~0.5kg/week
    const profile = makeProfile();

    const result = calculateLeanMassScore(logs, profile, weights);
    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.rating).toBe('excellent');
  });

  it('penalizes low protein', () => {
    const logs = makeLogsForDays(14, { proteinPalms: 1 }); // Low protein (below 3 threshold)
    const weights = makeWeightEntries('2026-03-01', Array.from({ length: 14 }, (_, i) => 80 - i * 0.05));
    const profile = makeProfile();

    const result = calculateLeanMassScore(logs, profile, weights);
    expect(result.components.proteinAdequacy).toBe(0); // 0 days hit ≥3 palms
    // Total: 0 (protein) + 30 (rate) + 30 (meals) = 60 → "good"
    expect(result.score).toBeLessThanOrEqual(60);
  });

  it('penalizes rapid loss', () => {
    const logs = makeLogsForDays(14, { proteinPalms: 4 });
    // Rapid loss: 1.5kg/week
    const weights = makeWeightEntries('2026-03-01', Array.from({ length: 14 }, (_, i) => 80 - i * 0.21));
    const profile = makeProfile();

    const result = calculateLeanMassScore(logs, profile, weights);
    expect(result.components.rateOfLoss).toBeLessThan(15);
  });

  it('returns concern range with rapid loss AND low protein', () => {
    const logs = makeLogsForDays(14, { proteinPalms: 0, meals: [] }); // No meals = no consistency
    const weights = makeWeightEntries('2026-03-01', Array.from({ length: 14 }, (_, i) => 80 - i * 0.25));
    const profile = makeProfile();

    const result = calculateLeanMassScore(logs, profile, weights);
    expect(result.score).toBeLessThan(40);
    expect(result.rating).toBe('concern');
  });

  it('gives full rate-of-loss points (30) when no weight entries', () => {
    const logs = makeLogsForDays(14, { proteinPalms: 4 });
    const profile = makeProfile();

    const result = calculateLeanMassScore(logs, profile, []);
    expect(result.components.rateOfLoss).toBe(30);
  });

  it('returns 0 score for no daily logs', () => {
    const profile = makeProfile();
    const result = calculateLeanMassScore([], profile, []);
    expect(result.score).toBe(0);
  });

  it('components add up to total score', () => {
    const logs = makeLogsForDays(14, { proteinPalms: 3 });
    const weights = makeWeightEntries('2026-03-01', Array.from({ length: 14 }, (_, i) => 80 - i * 0.08));
    const profile = makeProfile();

    const result = calculateLeanMassScore(logs, profile, weights);
    const sum = result.components.proteinAdequacy + result.components.rateOfLoss + result.components.mealConsistency;
    expect(result.score).toBe(sum);
  });
});
