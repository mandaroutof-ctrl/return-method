import {
  createDefaultSchedule,
  getCurrentEMAPrompt,
  getBaselineDaysRemaining,
  isBaselineComplete,
  getDataSufficiency,
  getEngagementRate,
  shouldReduceFrequency,
} from '../../src/services/ema';
import type { UserProfile, EMAResponse, EMASchedule } from '../../src/types';
import * as storage from '../../src/services/storage';

jest.mock('../../src/services/storage');

const mockedStorage = storage as jest.Mocked<typeof storage>;

// ─── Helpers ──────────────────────────────────────────────

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'test-uuid',
    createdAt: new Date().toISOString(),
    country: 'GB',
    region: '',
    language: 'en',
    firstName: 'Alex',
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

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function makeEMAResponse(overrides: Partial<EMAResponse> = {}): EMAResponse {
  return {
    id: 'ema-' + Math.random().toString(36).slice(2),
    timestamp: new Date().toISOString(),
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

function makeResponseAtHour(hour: number, dismissed = false): EMAResponse {
  const d = new Date();
  d.setHours(hour, 0, 0, 0);
  return makeEMAResponse({ timestamp: d.toISOString(), dismissed });
}

// ─── createDefaultSchedule ────────────────────────────────

describe('createDefaultSchedule', () => {
  beforeEach(() => jest.clearAllMocks());

  it('generates 5 slots', () => {
    const profile = makeProfile();
    const schedule = createDefaultSchedule(profile);
    expect(schedule.slots).toHaveLength(5);
  });

  it('defaults to frequency 5', () => {
    const profile = makeProfile();
    const schedule = createDefaultSchedule(profile);
    expect(schedule.frequency).toBe(5);
  });

  it('morning slot is wake+1hr', () => {
    const profile = makeProfile({ wakeTime: '07:00' });
    const schedule = createDefaultSchedule(profile);
    const morning = schedule.slots.find((s) => s.id === 'morning');
    expect(morning!.defaultHour).toBe(8);
  });

  it('mid-morning slot is wake+3hr', () => {
    const profile = makeProfile({ wakeTime: '07:00' });
    const schedule = createDefaultSchedule(profile);
    const midMorning = schedule.slots.find((s) => s.id === 'mid_morning');
    expect(midMorning!.defaultHour).toBe(10);
  });

  it('afternoon slot is 14:00', () => {
    const profile = makeProfile();
    const schedule = createDefaultSchedule(profile);
    const afternoon = schedule.slots.find((s) => s.id === 'afternoon');
    expect(afternoon!.defaultHour).toBe(14);
  });

  it('craving window slot is 16:00', () => {
    const profile = makeProfile();
    const schedule = createDefaultSchedule(profile);
    const craving = schedule.slots.find((s) => s.id === 'craving_window');
    expect(craving!.defaultHour).toBe(16);
  });

  it('night slot is dinnerCutoff - 1hr', () => {
    const profile = makeProfile({ dinnerCutoffTime: '20:00' });
    const schedule = createDefaultSchedule(profile);
    const night = schedule.slots.find((s) => s.id === 'night');
    expect(night!.defaultHour).toBe(19);
  });

  it('handles early wake time (05:00)', () => {
    const profile = makeProfile({ wakeTime: '05:00' });
    const schedule = createDefaultSchedule(profile);
    const morning = schedule.slots.find((s) => s.id === 'morning');
    expect(morning!.defaultHour).toBe(6);
    const midMorning = schedule.slots.find((s) => s.id === 'mid_morning');
    expect(midMorning!.defaultHour).toBe(8);
  });

  it('handles late wake time (11:00)', () => {
    const profile = makeProfile({ wakeTime: '11:00' });
    const schedule = createDefaultSchedule(profile);
    const morning = schedule.slots.find((s) => s.id === 'morning');
    expect(morning!.defaultHour).toBe(12);
    const midMorning = schedule.slots.find((s) => s.id === 'mid_morning');
    expect(midMorning!.defaultHour).toBe(14);
  });

  it('clamps hours to max 23', () => {
    const profile = makeProfile({ wakeTime: '22:00' });
    const schedule = createDefaultSchedule(profile);
    const morning = schedule.slots.find((s) => s.id === 'morning');
    expect(morning!.defaultHour).toBe(23);
    const midMorning = schedule.slots.find((s) => s.id === 'mid_morning');
    expect(midMorning!.defaultHour).toBe(23);
  });

  it('clamps night hour to min 0', () => {
    const profile = makeProfile({ dinnerCutoffTime: '00:00' });
    const schedule = createDefaultSchedule(profile);
    const night = schedule.slots.find((s) => s.id === 'night');
    expect(night!.defaultHour).toBe(0);
  });

  it('all slots start as enabled', () => {
    const profile = makeProfile();
    const schedule = createDefaultSchedule(profile);
    expect(schedule.slots.every((s) => s.enabled)).toBe(true);
  });

  it('has correct labels', () => {
    const profile = makeProfile();
    const schedule = createDefaultSchedule(profile);
    const labels = schedule.slots.map((s) => s.label);
    expect(labels).toEqual(['Morning', 'Mid-morning', 'Afternoon', 'Evening', 'Night']);
  });
});

// ─── getCurrentEMAPrompt ──────────────────────────────────

describe('getCurrentEMAPrompt', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns correct slot for given hour', () => {
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    const schedule = createDefaultSchedule(profile);
    // Hour 14 = afternoon slot
    const result = getCurrentEMAPrompt(profile, 14, [], schedule);
    expect(result).not.toBeNull();
    expect(result!.id).toBe('afternoon');
  });

  it('returns null during sleep hours', () => {
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    const schedule = createDefaultSchedule(profile);
    // Hour 2 is during sleep
    const result = getCurrentEMAPrompt(profile, 2, [], schedule);
    expect(result).toBeNull();
  });

  it('returns null at sleep hour boundary', () => {
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    const schedule = createDefaultSchedule(profile);
    // Hour 23 = sleep time
    const result = getCurrentEMAPrompt(profile, 23, [], schedule);
    expect(result).toBeNull();
  });

  it('returns slot at wake hour', () => {
    // Wake at 8, with a slot at hour 8
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    const schedule: EMASchedule = {
      slots: [{ id: 'test', label: 'Test', defaultHour: 8, enabled: true }],
      frequency: 5,
      lastModified: new Date().toISOString(),
    };
    const result = getCurrentEMAPrompt(profile, 8, [], schedule);
    expect(result).not.toBeNull();
    expect(result!.id).toBe('test');
  });

  it('returns null within 30min of last response', () => {
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    const schedule: EMASchedule = {
      slots: [{ id: 'test', label: 'Test', defaultHour: 14, enabled: true }],
      frequency: 5,
      lastModified: new Date().toISOString(),
    };
    // Last response was just now
    const recentResponse = makeEMAResponse({ timestamp: new Date().toISOString() });
    const result = getCurrentEMAPrompt(profile, 14, [recentResponse], schedule);
    expect(result).toBeNull();
  });

  it('returns slot when last response was >30min ago', () => {
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    const schedule: EMASchedule = {
      slots: [{ id: 'test', label: 'Test', defaultHour: 14, enabled: true }],
      frequency: 5,
      lastModified: new Date().toISOString(),
    };
    // Last response was 45 minutes ago
    const oldTime = new Date();
    oldTime.setMinutes(oldTime.getMinutes() - 45);
    const oldResponse = makeEMAResponse({ timestamp: oldTime.toISOString() });
    const result = getCurrentEMAPrompt(profile, 14, [oldResponse], schedule);
    expect(result).not.toBeNull();
  });

  it('skips past-hour slots', () => {
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    const schedule: EMASchedule = {
      slots: [
        { id: 'morning', label: 'Morning', defaultHour: 8, enabled: true },
        { id: 'afternoon', label: 'Afternoon', defaultHour: 14, enabled: true },
      ],
      frequency: 5,
      lastModified: new Date().toISOString(),
    };
    // Hour 14 — morning (8) is past, afternoon (14) is current
    const result = getCurrentEMAPrompt(profile, 14, [], schedule);
    expect(result).not.toBeNull();
    expect(result!.id).toBe('afternoon');
  });

  it('returns null when all slots have passed', () => {
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    const schedule: EMASchedule = {
      slots: [
        { id: 'morning', label: 'Morning', defaultHour: 8, enabled: true },
        { id: 'afternoon', label: 'Afternoon', defaultHour: 14, enabled: true },
      ],
      frequency: 5,
      lastModified: new Date().toISOString(),
    };
    // Hour 20 — both slots have passed
    const result = getCurrentEMAPrompt(profile, 20, [], schedule);
    expect(result).toBeNull();
  });

  it('respects frequency 3 after baseline (uses morning, afternoon, night only)', () => {
    // Profile created 25 days ago (past baseline)
    const profile = makeProfile({ createdAt: daysAgo(25), wakeTime: '07:00', sleepTime: '23:00' });
    const schedule: EMASchedule = {
      slots: [
        { id: 'morning', label: 'Morning', defaultHour: 8, enabled: true },
        { id: 'mid_morning', label: 'Mid-morning', defaultHour: 10, enabled: true },
        { id: 'afternoon', label: 'Afternoon', defaultHour: 14, enabled: true },
        { id: 'craving_window', label: 'Evening', defaultHour: 16, enabled: true },
        { id: 'night', label: 'Night', defaultHour: 19, enabled: true },
      ],
      frequency: 3,
      lastModified: new Date().toISOString(),
    };
    // Hour 10 — mid_morning slot exists but should be filtered out at frequency 3
    const result = getCurrentEMAPrompt(profile, 10, [], schedule);
    expect(result).toBeNull();
  });

  it('uses all slots during baseline regardless of frequency', () => {
    // Profile created today (in baseline)
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    const schedule: EMASchedule = {
      slots: [
        { id: 'morning', label: 'Morning', defaultHour: 8, enabled: true },
        { id: 'mid_morning', label: 'Mid-morning', defaultHour: 10, enabled: true },
        { id: 'afternoon', label: 'Afternoon', defaultHour: 14, enabled: true },
      ],
      frequency: 3,
      lastModified: new Date().toISOString(),
    };
    // Hour 10 — mid_morning should be available during baseline
    const result = getCurrentEMAPrompt(profile, 10, [], schedule);
    expect(result).not.toBeNull();
    expect(result!.id).toBe('mid_morning');
  });

  it('skips disabled slots', () => {
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    const schedule: EMASchedule = {
      slots: [
        { id: 'afternoon', label: 'Afternoon', defaultHour: 14, enabled: false },
        { id: 'night', label: 'Night', defaultHour: 19, enabled: true },
      ],
      frequency: 5,
      lastModified: new Date().toISOString(),
    };
    // Hour 14 — afternoon is disabled
    const result = getCurrentEMAPrompt(profile, 14, [], schedule);
    expect(result).toBeNull();
  });

  it('skips slot if already answered at that hour', () => {
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    const schedule: EMASchedule = {
      slots: [{ id: 'afternoon', label: 'Afternoon', defaultHour: 14, enabled: true }],
      frequency: 5,
      lastModified: new Date().toISOString(),
    };
    // Already answered at hour 14, but more than 30 min ago
    const oldTime = new Date();
    oldTime.setHours(14, 0, 0, 0);
    oldTime.setMinutes(oldTime.getMinutes() - 60);
    const answered = makeResponseAtHour(14);
    const result = getCurrentEMAPrompt(profile, 14, [answered], schedule);
    expect(result).toBeNull();
  });

  it('returns null when no schedule and no matching slot', () => {
    const profile = makeProfile({ wakeTime: '07:00', sleepTime: '23:00' });
    // Hour 22 — no default slot at 22
    const result = getCurrentEMAPrompt(profile, 22, []);
    expect(result).toBeNull();
  });
});

// ─── getBaselineDaysRemaining ─────────────────────────────

describe('getBaselineDaysRemaining', () => {
  it('returns 21 on day 1 (onboarding day)', () => {
    const profile = makeProfile({ createdAt: new Date().toISOString() });
    // Day 1 → 21-1 = 20
    expect(getBaselineDaysRemaining(profile)).toBe(20);
  });

  it('returns correct countdown mid-baseline', () => {
    const profile = makeProfile({ createdAt: daysAgo(9) });
    // Day 10 → 21-10 = 11
    expect(getBaselineDaysRemaining(profile)).toBe(11);
  });

  it('returns 0 on day 21', () => {
    const profile = makeProfile({ createdAt: daysAgo(20) });
    // Day 21 → 21-21 = 0
    expect(getBaselineDaysRemaining(profile)).toBe(0);
  });

  it('returns 0 after baseline (never negative)', () => {
    const profile = makeProfile({ createdAt: daysAgo(30) });
    expect(getBaselineDaysRemaining(profile)).toBe(0);
  });
});

// ─── isBaselineComplete ───────────────────────────────────

describe('isBaselineComplete', () => {
  it('returns false on day 1', () => {
    const profile = makeProfile({ createdAt: new Date().toISOString() });
    expect(isBaselineComplete(profile)).toBe(false);
  });

  it('returns false at day 20', () => {
    const profile = makeProfile({ createdAt: daysAgo(19) });
    expect(isBaselineComplete(profile)).toBe(false);
  });

  it('returns true at day 21', () => {
    const profile = makeProfile({ createdAt: daysAgo(20) });
    expect(isBaselineComplete(profile)).toBe(true);
  });

  it('returns true after 21 days', () => {
    const profile = makeProfile({ createdAt: daysAgo(30) });
    expect(isBaselineComplete(profile)).toBe(true);
  });
});

// ─── getDataSufficiency ───────────────────────────────────

describe('getDataSufficiency', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns sufficient with 14+ days of 3+ responses', async () => {
    const profile = makeProfile({ createdAt: daysAgo(20) });
    // 15 days × 4 responses each = 60 responses
    const responses: EMAResponse[] = [];
    for (let d = 0; d < 15; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      for (let r = 0; r < 4; r++) {
        date.setHours(8 + r * 3);
        responses.push(makeEMAResponse({ timestamp: date.toISOString() }));
      }
    }
    mockedStorage.getEMAResponsesForRange.mockResolvedValue(responses);

    const result = await getDataSufficiency(profile);
    expect(result.sufficient).toBe(true);
    expect(result.daysWithData).toBe(15);
    expect(result.responsesPerDay).toBeGreaterThanOrEqual(3);
  });

  it('returns insufficient with too few days', async () => {
    const profile = makeProfile({ createdAt: daysAgo(20) });
    // Only 5 days of data
    const responses: EMAResponse[] = [];
    for (let d = 0; d < 5; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      for (let r = 0; r < 4; r++) {
        date.setHours(8 + r * 3);
        responses.push(makeEMAResponse({ timestamp: date.toISOString() }));
      }
    }
    mockedStorage.getEMAResponsesForRange.mockResolvedValue(responses);

    const result = await getDataSufficiency(profile);
    expect(result.sufficient).toBe(false);
    expect(result.daysWithData).toBe(5);
  });

  it('returns insufficient with too few responses per day', async () => {
    const profile = makeProfile({ createdAt: daysAgo(20) });
    // 15 days but only 1 response per day
    const responses: EMAResponse[] = [];
    for (let d = 0; d < 15; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      date.setHours(10);
      responses.push(makeEMAResponse({ timestamp: date.toISOString() }));
    }
    mockedStorage.getEMAResponsesForRange.mockResolvedValue(responses);

    const result = await getDataSufficiency(profile);
    expect(result.sufficient).toBe(false);
    expect(result.responsesPerDay).toBeLessThan(3);
  });

  it('excludes dismissed responses from count', async () => {
    const profile = makeProfile({ createdAt: daysAgo(20) });
    // 15 days × 4 responses, but all dismissed
    const responses: EMAResponse[] = [];
    for (let d = 0; d < 15; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      for (let r = 0; r < 4; r++) {
        date.setHours(8 + r * 3);
        responses.push(makeEMAResponse({ timestamp: date.toISOString(), dismissed: true }));
      }
    }
    mockedStorage.getEMAResponsesForRange.mockResolvedValue(responses);

    const result = await getDataSufficiency(profile);
    expect(result.sufficient).toBe(false);
    expect(result.daysWithData).toBe(0);
  });

  it('returns zero stats when no responses', async () => {
    const profile = makeProfile({ createdAt: daysAgo(20) });
    mockedStorage.getEMAResponsesForRange.mockResolvedValue([]);

    const result = await getDataSufficiency(profile);
    expect(result.daysWithData).toBe(0);
    expect(result.responsesPerDay).toBe(0);
    expect(result.sufficient).toBe(false);
  });
});

// ─── getEngagementRate ────────────────────────────────────

describe('getEngagementRate', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calculates correctly with full engagement', async () => {
    const profile = makeProfile({ wakeTime: '07:00', dinnerCutoffTime: '20:00' });
    const schedule = createDefaultSchedule(profile);
    // 5 slots × 7 days = 35 offered, 35 responses
    const responses: EMAResponse[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      for (let r = 0; r < 5; r++) {
        date.setHours(8 + r * 2);
        responses.push(makeEMAResponse({ timestamp: date.toISOString() }));
      }
    }
    mockedStorage.getEMAResponsesForRange.mockResolvedValue(responses);

    const rate = await getEngagementRate(profile, schedule);
    expect(rate).toBe(1);
  });

  it('calculates correctly with partial engagement', async () => {
    const profile = makeProfile({ wakeTime: '07:00', dinnerCutoffTime: '20:00' });
    const schedule = createDefaultSchedule(profile);
    // 5 slots × 7 days = 35 offered, only 7 responses (1/day)
    const responses: EMAResponse[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      date.setHours(10);
      responses.push(makeEMAResponse({ timestamp: date.toISOString() }));
    }
    mockedStorage.getEMAResponsesForRange.mockResolvedValue(responses);

    const rate = await getEngagementRate(profile, schedule);
    expect(rate).toBe(7 / 35);
  });

  it('excludes dismissed responses', async () => {
    const profile = makeProfile({ wakeTime: '07:00', dinnerCutoffTime: '20:00' });
    const schedule = createDefaultSchedule(profile);
    // All responses are dismissed
    const responses: EMAResponse[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      date.setHours(10);
      responses.push(makeEMAResponse({ timestamp: date.toISOString(), dismissed: true }));
    }
    mockedStorage.getEMAResponsesForRange.mockResolvedValue(responses);

    const rate = await getEngagementRate(profile, schedule);
    expect(rate).toBe(0);
  });

  it('returns 0 when no responses', async () => {
    const profile = makeProfile();
    mockedStorage.getEMAResponsesForRange.mockResolvedValue([]);
    const rate = await getEngagementRate(profile);
    expect(rate).toBe(0);
  });
});

// ─── shouldReduceFrequency ────────────────────────────────

describe('shouldReduceFrequency', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns false during baseline', async () => {
    const profile = makeProfile({ createdAt: new Date().toISOString() });
    mockedStorage.getEMAResponsesForRange.mockResolvedValue([]);
    const result = await shouldReduceFrequency(profile);
    expect(result).toBe(false);
  });

  it('returns true after baseline with low engagement', async () => {
    const profile = makeProfile({ createdAt: daysAgo(25) });
    // Low engagement: only 2 responses over 7 days
    const responses = [
      makeEMAResponse(),
      makeEMAResponse(),
    ];
    mockedStorage.getEMAResponsesForRange.mockResolvedValue(responses);
    const result = await shouldReduceFrequency(profile);
    expect(result).toBe(true);
  });

  it('returns false after baseline with high engagement', async () => {
    const profile = makeProfile({ createdAt: daysAgo(25), wakeTime: '07:00', dinnerCutoffTime: '20:00' });
    const schedule = createDefaultSchedule(profile);
    // High engagement: 5 responses per day × 7 days
    const responses: EMAResponse[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      for (let r = 0; r < 5; r++) {
        date.setHours(8 + r * 2);
        responses.push(makeEMAResponse({ timestamp: date.toISOString() }));
      }
    }
    mockedStorage.getEMAResponsesForRange.mockResolvedValue(responses);
    const result = await shouldReduceFrequency(profile, schedule);
    expect(result).toBe(false);
  });
});
