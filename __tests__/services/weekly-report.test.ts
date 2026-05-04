import {
  generateWeeklyReport,
  detectWins,
  determineFocus,
  calculateWeightTrend,
} from '../../src/services/weekly-report';
import type {
  DailyLog,
  UserProfile,
  BehaviorPattern,
  PatternInsight,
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
    date: '2026-03-24',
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

function makeLogsForWeek(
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

// ─── calculateWeightTrend ───────────────────────────────

describe('calculateWeightTrend', () => {
  it('returns "down" when losing weight', () => {
    const entries = makeWeightEntries('2026-03-24', [80, 79.8, 79.5, 79.2, 79.0]);
    expect(calculateWeightTrend(entries)).toBe('down');
  });

  it('returns "stable" when weight change is ±0.2kg', () => {
    const entries = makeWeightEntries('2026-03-24', [75.0, 75.1, 74.9, 75.0, 75.1]);
    expect(calculateWeightTrend(entries)).toBe('stable');
  });

  it('returns "up" when gaining weight', () => {
    const entries = makeWeightEntries('2026-03-24', [75.0, 75.3, 75.5, 75.8, 76.0]);
    expect(calculateWeightTrend(entries)).toBe('up');
  });

  it('returns "insufficient_data" when fewer than 2 entries', () => {
    expect(calculateWeightTrend([{ date: '2026-03-24', weight: 80 }])).toBe('insufficient_data');
    expect(calculateWeightTrend([])).toBe('insufficient_data');
  });
});

// ─── detectWins ─────────────────────────────────────────

describe('detectWins', () => {
  it('detects perfect logging week', () => {
    const logs = makeLogsForWeek('2026-03-24', 7);
    const profile = makeProfile();
    const wins = detectWins(logs, profile);
    expect(wins.some((w) => w.toLowerCase().includes('logged') || w.toLowerCase().includes('every day'))).toBe(true);
  });

  it('detects high protein consistency', () => {
    const logs = makeLogsForWeek('2026-03-24', 7, { proteinPalms: 4 });
    const profile = makeProfile();
    const wins = detectWins(logs, profile);
    expect(wins.some((w) => w.toLowerCase().includes('protein'))).toBe(true);
  });

  it('detects returned to structure', () => {
    const logs = [
      makeDailyLog({ date: '2026-03-24', returnedToStructure: true }),
      ...makeLogsForWeek('2026-03-25', 6),
    ];
    const profile = makeProfile();
    const wins = detectWins(logs, profile);
    expect(wins.some((w) => w.toLowerCase().includes('return'))).toBe(true);
  });

  it('returns max 3 wins', () => {
    const logs = makeLogsForWeek('2026-03-24', 7, {
      proteinPalms: 4,
      pointsConsumed: 1400,
      vegetableFists: 4,
      waterGlasses: 8,
      returnedToStructure: true,
    });
    const profile = makeProfile();
    const wins = detectWins(logs, profile);
    expect(wins.length).toBeLessThanOrEqual(3);
  });
});

// ─── determineFocus ─────────────────────────────────────

describe('determineFocus', () => {
  it('returns pattern insight text when available', () => {
    const patterns: BehaviorPattern[] = [{
      id: 'p1',
      type: 'slip_time_cluster',
      confidence: 0.8,
      description: 'Slips cluster on Fridays',
      evidenceDates: ['2026-03-28'],
      firstDetected: '2026-03-01T00:00:00Z',
      lastDetected: '2026-03-28T00:00:00Z',
      occurrenceCount: 5,
    }];
    const insights: PatternInsight[] = [{
      id: 'i1',
      patternId: 'p1',
      observationText: 'Your slips tend to cluster on Fridays.',
      generatedAt: '2026-03-28T00:00:00Z',
    }];

    const focus = determineFocus(patterns, insights);
    expect(focus).toBeTruthy();
  });

  it('returns null when no patterns or insights', () => {
    expect(determineFocus([], [])).toBeNull();
  });
});

// ─── generateWeeklyReport ───────────────────────────────

describe('generateWeeklyReport', () => {
  it('generates complete report from 7 days of logs', () => {
    const logs = makeLogsForWeek('2026-03-24', 7, { pointsConsumed: 1500, proteinPalms: 3 });
    const entries = makeWeightEntries('2026-03-24', [80, 79.8, 79.6, 79.4, 79.3, 79.2, 79.0]);
    const profile = makeProfile();

    const report = generateWeeklyReport(
      '2026-03-24',
      '2026-03-30',
      logs,
      entries,
      profile,
      [],
      []
    );

    expect(report.weekStartDate).toBe('2026-03-24');
    expect(report.weekEndDate).toBe('2026-03-30');
    expect(report.loggingDays).toBe(7);
    expect(report.weightTrend).toBe('down');
    expect(report.wins.length).toBeGreaterThan(0);
    expect(report.generatedAt).toBeTruthy();
  });

  it('calculates points adherence correctly', () => {
    const logs = [
      ...makeLogsForWeek('2026-03-24', 5, { pointsConsumed: 1500 }), // within budget
      ...makeLogsForWeek('2026-03-29', 2, { pointsConsumed: 2500 }), // over budget
    ];
    const profile = makeProfile({ pointsBudget: 1604 });

    const report = generateWeeklyReport('2026-03-24', '2026-03-30', logs, [], profile, [], []);
    expect(report.pointsAdherence).toBeCloseTo(5 / 7, 1);
  });

  it('handles empty week with no logs', () => {
    const profile = makeProfile();
    const report = generateWeeklyReport('2026-03-24', '2026-03-30', [], [], profile, [], []);
    expect(report.loggingDays).toBe(0);
    expect(report.pointsAdherence).toBe(0);
    expect(report.proteinConsistency).toBe(0);
    expect(report.weightTrend).toBe('insufficient_data');
  });

  it('sums vegetable servings and water glasses for the week', () => {
    const logs = makeLogsForWeek('2026-03-24', 7, { vegetableFists: 3, waterGlasses: 8 });
    const profile = makeProfile();
    const report = generateWeeklyReport('2026-03-24', '2026-03-30', logs, [], profile, [], []);
    expect(report.vegetableServings).toBe(21); // 3 * 7
    expect(report.waterGlasses).toBe(56); // 8 * 7
  });

  it('calculates stability trend when scores are available', () => {
    const logs = makeLogsForWeek('2026-03-24', 7, {
      stabilityScores: { weight: 4, energy: 3, appetite: 4, emotionalCalm: 5 },
    });
    const profile = makeProfile();
    const report = generateWeeklyReport('2026-03-24', '2026-03-30', logs, [], profile, [], []);
    expect(report.stabilityTrend).not.toBeNull();
    expect(report.stabilityTrend!.weight).toBe(4);
    expect(report.stabilityTrend!.energy).toBe(3);
  });

  it('returns null stability trend when no scores', () => {
    const logs = makeLogsForWeek('2026-03-24', 7);
    // Remove stability scores
    logs.forEach((l) => delete l.stabilityScores);
    const profile = makeProfile();
    const report = generateWeeklyReport('2026-03-24', '2026-03-30', logs, [], profile, [], []);
    expect(report.stabilityTrend).toBeNull();
  });
});
