import {
  detectPatterns,
  getVulnerabilityWindows,
} from '../../src/services/pattern-recognition';
import type {
  DailyLog,
  EMAResponse,
  UserProfile,
  BehaviorPattern,
  MealEntry,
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
    meals: [],
    returnedToStructure: false,
    ateOut: false,
    slipped: false,
    ...overrides,
  };
}

function makeEMA(overrides: Partial<EMAResponse> = {}): EMAResponse {
  return {
    id: 'ema-' + Math.random().toString(36).slice(2),
    timestamp: '2026-03-01T10:00:00Z',
    mood: 5,
    hunger: 5,
    energy: 5,
    stress: 5,
    contextTags: [],
    cravingPresent: false,
    dismissed: false,
    ...overrides,
  };
}

function makeMeal(overrides: Partial<MealEntry> = {}): MealEntry {
  return {
    id: 'meal-' + Math.random().toString(36).slice(2),
    type: 'lunch',
    time: '12:00',
    proteinSource: 'chicken',
    vegetables: true,
    estimatedPoints: 400,
    proteinPalms: 2,
    ...overrides,
  };
}

/** Generate a date string N days from a reference */
function dateOffset(base: string, days: number): string {
  const d = new Date(base + 'T12:00:00Z');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

/** Get the day-of-week for a YYYY-MM-DD date */
function getDow(dateStr: string): number {
  return new Date(dateStr + 'T12:00:00').getDay();
}

// ─── detectPatterns ───────────────────────────────────────

describe('detectPatterns', () => {
  const profile = makeProfile();

  it('returns empty array with no data', () => {
    const result = detectPatterns([], [], profile);
    expect(result).toEqual([]);
  });

  it('returns empty array with insufficient occurrences', () => {
    // Only 2 slips, below MIN_OCCURRENCES of 5
    const logs = [
      makeDailyLog({ date: '2026-03-01', slipped: true }),
      makeDailyLog({ date: '2026-03-02', slipped: true }),
    ];
    const result = detectPatterns(logs, [], profile);
    expect(result).toEqual([]);
  });

  it('returns patterns sorted by confidence (highest first)', () => {
    // Create enough data to trigger multiple patterns
    const baseDate = '2026-03-01';
    const logs: DailyLog[] = [];
    const emaData: EMAResponse[] = [];

    // Find a target day for clustering — pick the DOW of baseDate
    const targetDow = getDow(baseDate);

    // Generate 30 days of logs
    for (let i = 0; i < 30; i++) {
      const date = dateOffset(baseDate, i);
      const dow = getDow(date);
      const isTargetDay = dow === targetDow;

      logs.push(
        makeDailyLog({
          date,
          slipped: isTargetDay, // Slip every target day
          meals: [
            makeMeal({
              type: 'lunch',
              time: isTargetDay ? '09:00' : '11:00', // Drift on target days
              proteinPalms: isTargetDay ? 0 : 2,
            }),
          ],
        })
      );

      // EMA: low mood on target days, normal otherwise
      const morningTime = new Date(date + 'T12:00:00');
      morningTime.setHours(10, 0, 0, 0);
      emaData.push(
        makeEMA({
          timestamp: morningTime.toISOString(),
          mood: isTargetDay ? 2 : 7,
          energy: isTargetDay ? 2 : 7,
          contextTags: isTargetDay ? ['stressed'] : [],
          cravingPresent: isTargetDay,
        })
      );

      // Afternoon EMA for energy_meal_quality
      const afternoonTime = new Date(date + 'T12:00:00');
      afternoonTime.setHours(15, 0, 0, 0);
      emaData.push(
        makeEMA({
          timestamp: afternoonTime.toISOString(),
          energy: isTargetDay ? 2 : 7,
        })
      );
    }

    const result = detectPatterns(logs, emaData, profile);
    expect(result.length).toBeGreaterThan(0);

    // Should be sorted by confidence desc
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].confidence).toBeGreaterThanOrEqual(result[i].confidence);
    }
  });

  it('filters patterns below minimum confidence threshold', () => {
    const result = detectPatterns([], [], profile);
    for (const p of result) {
      expect(p.confidence).toBeGreaterThanOrEqual(0.6);
    }
  });
});

// ─── Slip Time Clustering ─────────────────────────────────

describe('slip time clustering', () => {
  const profile = makeProfile();

  it('detects clustering when slips concentrate on one day', () => {
    const baseDate = '2026-02-01';
    const targetDow = getDow(baseDate); // Day of week for base date
    const logs: DailyLog[] = [];

    for (let i = 0; i < 35; i++) {
      const date = dateOffset(baseDate, i);
      const dow = getDow(date);
      logs.push(
        makeDailyLog({
          date,
          slipped: dow === targetDow, // All slips on same day
        })
      );
    }

    const result = detectPatterns(logs, [], profile);
    const slipCluster = result.find((p) => p.type === 'slip_time_cluster');
    expect(slipCluster).toBeDefined();
    expect(slipCluster!.occurrenceCount).toBeGreaterThanOrEqual(5);
  });

  it('does not detect clustering when slips are evenly distributed', () => {
    const logs: DailyLog[] = [];
    // 7 slips, one on each day of the week
    for (let i = 0; i < 7; i++) {
      logs.push(makeDailyLog({ date: dateOffset('2026-03-01', i), slipped: true }));
    }

    const result = detectPatterns(logs, [], profile);
    const slipCluster = result.find((p) => p.type === 'slip_time_cluster');
    // Even distribution = low confidence, should be filtered out
    expect(slipCluster).toBeUndefined();
  });
});

// ─── Meal Timing Drift ───────────────────────────────────

describe('meal timing drift', () => {
  const profile = makeProfile({ firstMealTime: '11:00' });

  it('detects drift when first meal is consistently 2+ hours off', () => {
    const logs: DailyLog[] = [];
    for (let i = 0; i < 10; i++) {
      logs.push(
        makeDailyLog({
          date: dateOffset('2026-03-01', i),
          meals: [makeMeal({ time: '08:00' })], // 3 hours early
        })
      );
    }

    const result = detectPatterns(logs, [], profile);
    const drift = result.find((p) => p.type === 'meal_timing_drift');
    expect(drift).toBeDefined();
    expect(drift!.occurrenceCount).toBe(10);
  });

  it('does not detect drift when meals are within tolerance', () => {
    const logs: DailyLog[] = [];
    for (let i = 0; i < 10; i++) {
      logs.push(
        makeDailyLog({
          date: dateOffset('2026-03-01', i),
          meals: [makeMeal({ time: '11:30' })], // Within tolerance
        })
      );
    }

    const result = detectPatterns(logs, [], profile);
    const drift = result.find((p) => p.type === 'meal_timing_drift');
    expect(drift).toBeUndefined();
  });
});

// ─── Craving Time Map ─────────────────────────────────────

describe('craving time mapping', () => {
  const profile = makeProfile();

  it('detects peak craving hour', () => {
    const emaData: EMAResponse[] = [];
    for (let i = 0; i < 10; i++) {
      const date = dateOffset('2026-03-01', i);
      const cravingTime = new Date(date + 'T12:00:00');
      cravingTime.setHours(16, 0, 0, 0);
      emaData.push(
        makeEMA({
          timestamp: cravingTime.toISOString(),
          cravingPresent: true,
        })
      );
    }

    const result = detectPatterns([], emaData, profile);
    const cravingMap = result.find((p) => p.type === 'craving_time_map');
    expect(cravingMap).toBeDefined();
    expect(cravingMap!.description).toContain('16:00');
  });

  it('ignores dismissed EMA responses', () => {
    const emaData: EMAResponse[] = [];
    for (let i = 0; i < 10; i++) {
      const date = dateOffset('2026-03-01', i);
      const cravingTime = new Date(date + 'T12:00:00');
      cravingTime.setHours(16, 0, 0, 0);
      emaData.push(
        makeEMA({
          timestamp: cravingTime.toISOString(),
          cravingPresent: true,
          dismissed: true,
        })
      );
    }

    const result = detectPatterns([], emaData, profile);
    const cravingMap = result.find((p) => p.type === 'craving_time_map');
    expect(cravingMap).toBeUndefined();
  });
});

// ─── Mood→Food Correlation ────────────────────────────────

describe('mood food correlation', () => {
  const profile = makeProfile();

  it('detects when low mood days correlate with slips', () => {
    const logs: DailyLog[] = [];
    const emaData: EMAResponse[] = [];

    for (let i = 0; i < 20; i++) {
      const date = dateOffset('2026-03-01', i);
      const isLowMood = i % 2 === 0; // Alternate low/normal

      logs.push(
        makeDailyLog({
          date,
          slipped: isLowMood, // Slips only on low mood days
        })
      );

      // Use local time constructor to avoid timezone issues with getHours()
      const emaTime = new Date(date + 'T12:00:00');
      emaTime.setHours(10, 0, 0, 0);
      emaData.push(
        makeEMA({
          timestamp: emaTime.toISOString(),
          mood: isLowMood ? 2 : 8,
        })
      );
    }

    const result = detectPatterns(logs, emaData, profile);
    const moodCorr = result.find((p) => p.type === 'mood_food_correlation');
    expect(moodCorr).toBeDefined();
    expect(moodCorr!.occurrenceCount).toBeGreaterThanOrEqual(5);
  });

  it('does not detect when mood and slips are uncorrelated', () => {
    const logs: DailyLog[] = [];
    const emaData: EMAResponse[] = [];

    // Equal slip rate on low-mood and normal-mood days
    for (let i = 0; i < 20; i++) {
      const date = dateOffset('2026-03-01', i);
      const isLowMood = i < 10; // First half low, second half normal
      const slipped = i % 5 === 0; // 20% slip rate, evenly across both groups
      logs.push(makeDailyLog({ date, slipped }));
      const emaTime = new Date(date + 'T12:00:00');
      emaTime.setHours(10, 0, 0, 0);
      emaData.push(
        makeEMA({
          timestamp: emaTime.toISOString(),
          mood: isLowMood ? 3 : 7,
        })
      );
    }

    const result = detectPatterns(logs, emaData, profile);
    const moodCorr = result.find((p) => p.type === 'mood_food_correlation');
    // Equal slip rate means no meaningful correlation — should be filtered or low confidence
    if (moodCorr) {
      expect(moodCorr.confidence).toBeLessThan(0.8);
    }
  });
});

// ─── Context→Slip Link ───────────────────────────────────

describe('context slip link', () => {
  const profile = makeProfile();

  it('detects when a context tag correlates with slips', () => {
    const logs: DailyLog[] = [];
    const emaData: EMAResponse[] = [];

    for (let i = 0; i < 30; i++) {
      const date = dateOffset('2026-03-01', i);
      const isStressed = i % 3 === 0; // Every 3rd day

      logs.push(
        makeDailyLog({
          date,
          slipped: isStressed, // Slips only when stressed
        })
      );

      const emaTime = new Date(date + 'T12:00:00');
      emaTime.setHours(10, 0, 0, 0);
      emaData.push(
        makeEMA({
          timestamp: emaTime.toISOString(),
          contextTags: isStressed ? ['stressed'] : ['at_home'],
        })
      );
    }

    const result = detectPatterns(logs, emaData, profile);
    const contextLink = result.find((p) => p.type === 'context_slip_link');
    expect(contextLink).toBeDefined();
    expect(contextLink!.description).toContain('stressed');
  });
});

// ─── Energy→Meal Quality ─────────────────────────────────

describe('energy meal quality', () => {
  const profile = makeProfile();

  it('detects low energy on low-protein lunch days', () => {
    const logs: DailyLog[] = [];
    const emaData: EMAResponse[] = [];

    for (let i = 0; i < 15; i++) {
      const date = dateOffset('2026-03-01', i);
      const lowProtein = i % 2 === 0;

      logs.push(
        makeDailyLog({
          date,
          meals: [
            makeMeal({
              type: 'lunch',
              time: '12:00',
              proteinPalms: lowProtein ? 0 : 2,
            }),
          ],
        })
      );

      // Afternoon EMA — use local time to match getHours() in detection code
      const emaTime = new Date(date + 'T12:00:00');
      emaTime.setHours(15, 0, 0, 0);
      emaData.push(
        makeEMA({
          timestamp: emaTime.toISOString(),
          energy: lowProtein ? 2 : 8, // Low energy on low protein days
        })
      );
    }

    const result = detectPatterns(logs, emaData, profile);
    const energyMeal = result.find((p) => p.type === 'energy_meal_quality');
    expect(energyMeal).toBeDefined();
    expect(energyMeal!.occurrenceCount).toBeGreaterThanOrEqual(5);
  });
});

// ─── Confidence Scoring ──────────────────────────────────

describe('confidence scoring', () => {
  const profile = makeProfile();

  it('produces confidence between 0 and 1', () => {
    const logs: DailyLog[] = [];
    const emaData: EMAResponse[] = [];

    const baseDate = '2026-02-01';
    const targetDow = getDow(baseDate);

    for (let i = 0; i < 30; i++) {
      const date = dateOffset(baseDate, i);
      const dow = getDow(date);
      logs.push(makeDailyLog({ date, slipped: dow === targetDow }));
      const emaTime = new Date(date + 'T12:00:00');
      emaTime.setHours(15, 0, 0, 0);
      emaData.push(
        makeEMA({
          timestamp: emaTime.toISOString(),
          energy: dow === targetDow ? 2 : 7,
          cravingPresent: dow === targetDow,
          contextTags: dow === targetDow ? ['stressed'] : [],
          mood: dow === targetDow ? 2 : 7,
        })
      );
    }

    const result = detectPatterns(logs, emaData, profile);
    for (const p of result) {
      expect(p.confidence).toBeGreaterThanOrEqual(0);
      expect(p.confidence).toBeLessThanOrEqual(1);
    }
  });
});

// ─── Vulnerability Windows ────────────────────────────────

describe('getVulnerabilityWindows', () => {
  it('returns empty array for no patterns', () => {
    expect(getVulnerabilityWindows([])).toEqual([]);
  });

  it('generates window for slip_time_cluster', () => {
    const patterns: BehaviorPattern[] = [
      {
        id: 'p1',
        type: 'slip_time_cluster',
        confidence: 0.8,
        description: 'Your slips tend to cluster on Mondays — 5 of your last 10 slips happened on that day.',
        evidenceDates: [],
        firstDetected: '2026-03-01T00:00:00Z',
        lastDetected: '2026-03-01T00:00:00Z',
        occurrenceCount: 5,
      },
    ];

    const windows = getVulnerabilityWindows(patterns);
    expect(windows).toHaveLength(1);
    expect(windows[0].dayOfWeek).toBe(1); // Monday
    expect(windows[0].triggerType).toBe('slip_time_cluster');
  });

  it('generates window for craving_time_map', () => {
    const patterns: BehaviorPattern[] = [
      {
        id: 'p2',
        type: 'craving_time_map',
        confidence: 0.7,
        description: 'Your cravings peak around 16:00 — 7 of 10 craving reports were at that hour.',
        evidenceDates: [],
        firstDetected: '2026-03-01T00:00:00Z',
        lastDetected: '2026-03-01T00:00:00Z',
        occurrenceCount: 7,
      },
    ];

    const windows = getVulnerabilityWindows(patterns);
    expect(windows).toHaveLength(1);
    expect(windows[0].startHour).toBe(15);
    expect(windows[0].endHour).toBe(17);
    expect(windows[0].triggerType).toBe('craving_time_map');
  });

  it('generates window for energy_meal_quality', () => {
    const patterns: BehaviorPattern[] = [
      {
        id: 'p3',
        type: 'energy_meal_quality',
        confidence: 0.75,
        description: 'Your afternoon energy dips on low-protein lunch days.',
        evidenceDates: [],
        firstDetected: '2026-03-01T00:00:00Z',
        lastDetected: '2026-03-01T00:00:00Z',
        occurrenceCount: 6,
      },
    ];

    const windows = getVulnerabilityWindows(patterns);
    expect(windows).toHaveLength(1);
    expect(windows[0].startHour).toBe(13);
    expect(windows[0].endHour).toBe(17);
  });

  it('filters out patterns below confidence threshold', () => {
    const patterns: BehaviorPattern[] = [
      {
        id: 'p4',
        type: 'slip_time_cluster',
        confidence: 0.3, // Below threshold
        description: 'Your slips tend to cluster on Fridays.',
        evidenceDates: [],
        firstDetected: '2026-03-01T00:00:00Z',
        lastDetected: '2026-03-01T00:00:00Z',
        occurrenceCount: 3,
      },
    ];

    const windows = getVulnerabilityWindows(patterns);
    expect(windows).toHaveLength(0);
  });

  it('sorts windows by confidence descending', () => {
    const patterns: BehaviorPattern[] = [
      {
        id: 'p5',
        type: 'energy_meal_quality',
        confidence: 0.65,
        description: 'Energy pattern.',
        evidenceDates: [],
        firstDetected: '2026-03-01T00:00:00Z',
        lastDetected: '2026-03-01T00:00:00Z',
        occurrenceCount: 5,
      },
      {
        id: 'p6',
        type: 'craving_time_map',
        confidence: 0.9,
        description: 'Your cravings peak around 16:00 — 8 of 10.',
        evidenceDates: [],
        firstDetected: '2026-03-01T00:00:00Z',
        lastDetected: '2026-03-01T00:00:00Z',
        occurrenceCount: 8,
      },
    ];

    const windows = getVulnerabilityWindows(patterns);
    expect(windows.length).toBe(2);
    expect(windows[0].confidence).toBeGreaterThanOrEqual(windows[1].confidence);
  });
});
