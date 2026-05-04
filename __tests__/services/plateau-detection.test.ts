import {
  detectPlateau,
  getPlateauRecommendations,
  calculateWeightVariance,
  buildDiagnostics,
} from '../../src/services/plateau-detection';
import type {
  DailyLog,
  UserProfile,
  EMAResponse,
  PlateauDetection,
} from '../../src/types';

// ─── Helpers ──────────────────────────────────────────────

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
    meals: [{ id: 'm1', type: 'lunch', time: '12:00', proteinSource: 'chicken', vegetables: true, estimatedPoints: 500, proteinPalms: 2 }],
    returnedToStructure: false,
    ateOut: false,
    slipped: false,
    ...overrides,
  };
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

function makeLogsForDays(
  startDate: string,
  count: number,
  overrides: Partial<DailyLog> = {}
): DailyLog[] {
  const start = new Date(startDate + 'T12:00:00Z');
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return makeDailyLog({ date: `${y}-${m}-${day}`, ...overrides });
  });
}

// ─── Plateau Detection Tests ────────────────────────────

describe('Plateau Detection', () => {
  describe('detectPlateau', () => {
    it('returns status "none" when fewer than 5 weight entries', () => {
      const entries = makeWeightEntries('2026-03-01', [80, 79.8, 79.5]);
      const logs = makeLogsForDays('2026-03-01', 3);
      const profile = makeProfile();

      const result = detectPlateau(entries, logs, profile);
      expect(result.status).toBe('none');
    });

    it('returns status "none" when weight is consistently dropping', () => {
      // Losing 0.1kg per day = clearly not a plateau
      const weights = Array.from({ length: 21 }, (_, i) => 80 - i * 0.1);
      const entries = makeWeightEntries('2026-03-01', weights);
      const logs = makeLogsForDays('2026-03-01', 21);
      const profile = makeProfile();

      const result = detectPlateau(entries, logs, profile);
      expect(result.status).toBe('none');
    });

    it('detects "possible" plateau at 10+ days with ≤0.3kg variance', () => {
      // Weight hovering around 75kg for 12 days
      const weights = [75.0, 75.1, 74.9, 75.0, 75.2, 74.9, 75.1, 75.0, 74.9, 75.1, 75.0, 75.1];
      const entries = makeWeightEntries('2026-03-01', weights);
      const logs = makeLogsForDays('2026-03-01', 12);
      const profile = makeProfile();

      const result = detectPlateau(entries, logs, profile);
      expect(result.status).toBe('possible');
      expect(result.durationDays).toBeGreaterThanOrEqual(10);
    });

    it('detects "confirmed" plateau at 14+ days with ≤0.2kg variance and good logging', () => {
      // Weight flat at ~75kg for 16 days
      const weights = [75.0, 75.1, 75.0, 74.9, 75.0, 75.1, 75.0, 75.0,
                       74.9, 75.1, 75.0, 75.0, 74.9, 75.0, 75.1, 75.0];
      const entries = makeWeightEntries('2026-03-01', weights);
      const logs = makeLogsForDays('2026-03-01', 16);
      const profile = makeProfile();

      const result = detectPlateau(entries, logs, profile);
      expect(result.status).toBe('confirmed');
      expect(result.durationDays).toBeGreaterThanOrEqual(14);
      expect(result.weightRange.change).toBeLessThanOrEqual(0.2);
    });

    it('returns "none" when logging consistency is below 70%', () => {
      // Weight flat but only 3 days logged out of 16
      const weights = [75.0, 75.1, 75.0, 74.9, 75.0, 75.1, 75.0, 75.0,
                       74.9, 75.1, 75.0, 75.0, 74.9, 75.0, 75.1, 75.0];
      const entries = makeWeightEntries('2026-03-01', weights);
      // Only 3 logs for 16 days of weight data
      const logs = makeLogsForDays('2026-03-01', 3);
      const profile = makeProfile();

      const result = detectPlateau(entries, logs, profile);
      // With poor logging, we can't confirm a plateau
      expect(result.status).toBe('none');
    });

    it('includes correct diagnostics in detection result', () => {
      const weights = [75.0, 75.1, 75.0, 74.9, 75.0, 75.1, 75.0, 75.0,
                       74.9, 75.1, 75.0, 75.0, 74.9, 75.0, 75.1, 75.0];
      const entries = makeWeightEntries('2026-03-01', weights);
      // Logs with good adherence
      const logs = makeLogsForDays('2026-03-01', 16, {
        pointsConsumed: 1500,
        proteinPalms: 4,
      });
      const profile = makeProfile({ pointsBudget: 1604, proteinTargetG: 112 });

      const result = detectPlateau(entries, logs, profile);
      expect(result.diagnostics).toBeDefined();
      expect(result.diagnostics.loggingConsistency).toBeGreaterThan(0);
      expect(result.diagnostics.pointsAdherence).toBeGreaterThan(0);
      expect(result.diagnostics.proteinAdequacy).toBeGreaterThan(0);
    });

    it('handles all weight entries on the same day', () => {
      const entries = [
        { date: '2026-03-01', weight: 75.0 },
        { date: '2026-03-01', weight: 75.1 },
        { date: '2026-03-01', weight: 74.9 },
        { date: '2026-03-01', weight: 75.0 },
        { date: '2026-03-01', weight: 75.0 },
      ];
      const logs = makeLogsForDays('2026-03-01', 1);
      const profile = makeProfile();

      const result = detectPlateau(entries, logs, profile);
      expect(result.status).toBe('none');
      expect(result.durationDays).toBe(0);
    });
  });

  describe('calculateWeightVariance', () => {
    it('calculates correct min, max, change for flat weights', () => {
      const entries = makeWeightEntries('2026-03-01', [75.0, 75.1, 74.9, 75.0]);
      const result = calculateWeightVariance(entries, 7);
      expect(result.min).toBe(74.9);
      expect(result.max).toBe(75.1);
      expect(result.change).toBeCloseTo(0.2, 1);
    });

    it('calculates correct variance for dropping weights', () => {
      const entries = makeWeightEntries('2026-03-01', [80, 79, 78, 77, 76]);
      const result = calculateWeightVariance(entries, 7);
      expect(result.min).toBe(76);
      expect(result.max).toBe(80);
      expect(result.change).toBe(4);
    });

    it('respects window size', () => {
      // 10 entries, but window of 5 should only look at last 5
      const entries = makeWeightEntries('2026-03-01', [80, 79, 78, 77, 76, 75.0, 75.1, 74.9, 75.0, 75.1]);
      const result = calculateWeightVariance(entries, 5);
      // Last 5: 75.0, 75.1, 74.9, 75.0, 75.1
      expect(result.min).toBe(74.9);
      expect(result.max).toBe(75.1);
      expect(result.change).toBeCloseTo(0.2, 1);
    });

    it('returns zeros for empty entries', () => {
      const result = calculateWeightVariance([], 7);
      expect(result.min).toBe(0);
      expect(result.max).toBe(0);
      expect(result.change).toBe(0);
    });
  });

  describe('buildDiagnostics', () => {
    it('calculates points adherence as fraction of days within budget', () => {
      const logs = [
        makeDailyLog({ date: '2026-03-01', pointsConsumed: 1500 }), // within
        makeDailyLog({ date: '2026-03-02', pointsConsumed: 1600 }), // within
        makeDailyLog({ date: '2026-03-03', pointsConsumed: 2000 }), // over
      ];
      const profile = makeProfile({ pointsBudget: 1604 });

      const result = buildDiagnostics(logs, profile);
      // 2 out of 3 days within budget (allowing 10% margin)
      expect(result.pointsAdherence).toBeCloseTo(2 / 3, 1);
    });

    it('calculates protein adequacy from palm portions', () => {
      const logs = [
        makeDailyLog({ date: '2026-03-01', proteinPalms: 4 }), // good (≥3)
        makeDailyLog({ date: '2026-03-02', proteinPalms: 1 }), // low
        makeDailyLog({ date: '2026-03-03', proteinPalms: 3 }), // good
        makeDailyLog({ date: '2026-03-04', proteinPalms: 5 }), // good
      ];
      const profile = makeProfile();

      const result = buildDiagnostics(logs, profile);
      expect(result.proteinAdequacy).toBeCloseTo(3 / 4, 1);
    });

    it('calculates logging consistency', () => {
      // 5 logs spanning 10 days
      const logs = makeLogsForDays('2026-03-01', 5);
      const profile = makeProfile();

      const result = buildDiagnostics(logs, profile);
      expect(result.loggingConsistency).toBeGreaterThan(0);
    });

    it('flags sleep/stress from EMA when stress is high', () => {
      const logs = makeLogsForDays('2026-03-01', 5);
      const profile = makeProfile();
      const emaResponses: EMAResponse[] = [
        { id: 'e1', timestamp: '2026-03-01T10:00:00Z', mood: 4, hunger: 5, energy: 3, stress: 8, contextTags: ['stressed'], cravingPresent: false, dismissed: false },
        { id: 'e2', timestamp: '2026-03-02T10:00:00Z', mood: 3, hunger: 5, energy: 3, stress: 9, contextTags: ['stressed'], cravingPresent: false, dismissed: false },
        { id: 'e3', timestamp: '2026-03-03T10:00:00Z', mood: 5, hunger: 5, energy: 4, stress: 7, contextTags: ['stressed'], cravingPresent: false, dismissed: false },
      ];

      const result = buildDiagnostics(logs, profile, emaResponses);
      expect(result.sleepStress).toBe('flagged');
    });

    it('marks sleep/stress as ok when stress is low', () => {
      const logs = makeLogsForDays('2026-03-01', 5);
      const profile = makeProfile();
      const emaResponses: EMAResponse[] = [
        { id: 'e1', timestamp: '2026-03-01T10:00:00Z', mood: 7, hunger: 4, energy: 7, stress: 2, contextTags: [], cravingPresent: false, dismissed: false },
        { id: 'e2', timestamp: '2026-03-02T10:00:00Z', mood: 8, hunger: 3, energy: 8, stress: 3, contextTags: [], cravingPresent: false, dismissed: false },
      ];

      const result = buildDiagnostics(logs, profile, emaResponses);
      expect(result.sleepStress).toBe('ok');
    });
  });

  describe('getPlateauRecommendations', () => {
    const baseDetection: PlateauDetection = {
      status: 'confirmed',
      startDate: '2026-03-01',
      durationDays: 16,
      weightRange: { min: 74.9, max: 75.1, change: 0.2 },
      diagnostics: {
        pointsAdherence: 0.85,
        proteinAdequacy: 0.8,
        loggingConsistency: 0.9,
      },
      detectedAt: '2026-03-17T10:00:00Z',
    };

    it('recommends diet break when adherence and protein are both good', () => {
      const profile = makeProfile();
      const recs = getPlateauRecommendations(baseDetection, profile);
      expect(recs.length).toBeGreaterThan(0);
      expect(recs[0].protocol).toBe('diet_break');
    });

    it('recommends protein increase when protein is low', () => {
      const detection: PlateauDetection = {
        ...baseDetection,
        diagnostics: { ...baseDetection.diagnostics, proteinAdequacy: 0.4 },
      };
      const profile = makeProfile();
      const recs = getPlateauRecommendations(detection, profile);
      expect(recs[0].protocol).toBe('protein_increase');
    });

    it('recommends timing shift when points adherence is low', () => {
      const detection: PlateauDetection = {
        ...baseDetection,
        diagnostics: { ...baseDetection.diagnostics, pointsAdherence: 0.5 },
      };
      const profile = makeProfile();
      const recs = getPlateauRecommendations(detection, profile);
      expect(recs[0].protocol).toBe('timing_shift');
    });

    it('recommends celebrate maintenance when near target weight', () => {
      const profile = makeProfile({ targetWeight: 75.5 });
      const recs = getPlateauRecommendations(baseDetection, profile);
      expect(recs[0].protocol).toBe('celebrate_maintenance');
    });

    it('returns empty array for non-confirmed plateau', () => {
      const detection: PlateauDetection = { ...baseDetection, status: 'none' };
      const profile = makeProfile();
      const recs = getPlateauRecommendations(detection, profile);
      expect(recs).toEqual([]);
    });
  });
});
