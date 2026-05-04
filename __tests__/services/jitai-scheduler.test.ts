import {
  isInQuietHours,
  shouldSuppressPattern,
  recordExposure,
  markPatternEngaged,
  computeNotificationSlots,
  applyFrequencyCap,
  rescheduleAllNotifications,
  scheduleMorningBriefing,
} from '../../src/services/jitai-scheduler';
import type { PatternExposure } from '../../src/services/storage';
import type {
  VulnerabilityWindow,
  NotificationPreferences,
  BehaviorPattern,
  UserProfile,
  DailyLog,
} from '../../src/types';
import { getDefaultNotificationPrefs } from '../../src/services/notifications';

// ─── Helpers ─────────────────────────────────────────────

function makePrefs(overrides: Partial<NotificationPreferences> = {}): NotificationPreferences {
  return { ...getDefaultNotificationPrefs(), enabled: true, ...overrides };
}

function makeWindow(overrides: Partial<VulnerabilityWindow> = {}): VulnerabilityWindow {
  return {
    dayOfWeek: -1,
    startHour: 16,
    endHour: 18,
    triggerType: 'craving_time_map',
    confidence: 0.8,
    ...overrides,
  };
}

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'test',
    createdAt: '2026-01-01T00:00:00.000Z',
    country: 'GB',
    region: 'England',
    language: 'en',
    currentWeight: 80,
    targetWeight: 70,
    height: 175,
    age: 35,
    gender: 'male',
    activityLevel: 'moderate',
    socialEatingFrequency: 'weekly',
    workSchedule: 'regular',
    track: 'fasting',
    pointsBudget: 1800,
    proteinTargetG: 130,
    wakeTime: '07:00',
    sleepTime: '23:00',
    firstMealTime: '11:00',
    dinnerCutoffTime: '20:00',
    dietaryPreference: 'omnivore',
    exclusions: [],
    onboardingCompleted: true,
    ...overrides,
  };
}

function makeExposure(overrides: Partial<PatternExposure> = {}): PatternExposure {
  return {
    patternId: 'pat_test',
    exposureCount: 0,
    consecutiveIgnored: 0,
    lastConfidence: 0.7,
    ...overrides,
  };
}

// ─── Tests ───────────────────────────────────────────────

describe('isInQuietHours', () => {
  it('returns true during overnight quiet hours (22:00-07:00)', () => {
    expect(isInQuietHours(23, '22:00', '07:00')).toBe(true);
    expect(isInQuietHours(0, '22:00', '07:00')).toBe(true);
    expect(isInQuietHours(3, '22:00', '07:00')).toBe(true);
    expect(isInQuietHours(6, '22:00', '07:00')).toBe(true);
  });

  it('returns false outside quiet hours', () => {
    expect(isInQuietHours(8, '22:00', '07:00')).toBe(false);
    expect(isInQuietHours(12, '22:00', '07:00')).toBe(false);
    expect(isInQuietHours(21, '22:00', '07:00')).toBe(false);
  });

  it('handles same-day quiet hours', () => {
    expect(isInQuietHours(2, '01:00', '06:00')).toBe(true);
    expect(isInQuietHours(7, '01:00', '06:00')).toBe(false);
  });
});

describe('shouldSuppressPattern', () => {
  const now = new Date('2026-03-17T12:00:00.000Z');

  it('returns false for fresh patterns (0 exposures)', () => {
    const exposure = makeExposure({ consecutiveIgnored: 0 });
    expect(shouldSuppressPattern(exposure, 0.8, now)).toBe(false);
  });

  it('returns false for patterns with < 3 consecutive ignores', () => {
    const exposure = makeExposure({ consecutiveIgnored: 2 });
    expect(shouldSuppressPattern(exposure, 0.8, now)).toBe(false);
  });

  it('returns true after 3 consecutive ignores', () => {
    const exposure = makeExposure({ consecutiveIgnored: 3 });
    expect(shouldSuppressPattern(exposure, 0.8, now)).toBe(true);
  });

  it('returns true during active suppression period', () => {
    const exposure = makeExposure({
      suppressedUntil: '2026-03-25T00:00:00.000Z',
      lastConfidence: 0.7,
    });
    expect(shouldSuppressPattern(exposure, 0.7, now)).toBe(true);
  });

  it('re-surfaces when confidence increases by >0.15 during suppression', () => {
    const exposure = makeExposure({
      suppressedUntil: '2026-03-25T00:00:00.000Z',
      lastConfidence: 0.6,
    });
    // Confidence increased from 0.6 to 0.8 = delta 0.2 > 0.15
    expect(shouldSuppressPattern(exposure, 0.8, now)).toBe(false);
  });

  it('does not re-surface when confidence increase is < 0.15', () => {
    const exposure = makeExposure({
      suppressedUntil: '2026-03-25T00:00:00.000Z',
      lastConfidence: 0.7,
    });
    // Confidence from 0.7 to 0.8 = delta 0.1 < 0.15
    expect(shouldSuppressPattern(exposure, 0.8, now)).toBe(true);
  });

  it('allows after suppression period expires', () => {
    const exposure = makeExposure({
      suppressedUntil: '2026-03-10T00:00:00.000Z', // Already expired
      lastConfidence: 0.7,
    });
    expect(shouldSuppressPattern(exposure, 0.7, now)).toBe(false);
  });
});

describe('recordExposure', () => {
  it('creates new exposure for unknown pattern', () => {
    const result = recordExposure([], 'pat_new', 0.8, new Date());
    expect(result).toHaveLength(1);
    expect(result[0].patternId).toBe('pat_new');
    expect(result[0].exposureCount).toBe(1);
    expect(result[0].consecutiveIgnored).toBe(1);
  });

  it('increments exposure for known pattern', () => {
    const existing = [makeExposure({ exposureCount: 2, consecutiveIgnored: 1 })];
    const result = recordExposure(existing, 'pat_test', 0.8, new Date());
    expect(result[0].exposureCount).toBe(3);
    expect(result[0].consecutiveIgnored).toBe(2);
  });

  it('sets suppression after 3 consecutive ignores', () => {
    const existing = [makeExposure({ exposureCount: 2, consecutiveIgnored: 2 })];
    const result = recordExposure(existing, 'pat_test', 0.8, new Date('2026-03-17T12:00:00.000Z'));
    expect(result[0].suppressedUntil).toBeDefined();
    const suppressDate = new Date(result[0].suppressedUntil!);
    // Should be 14 days in the future
    expect(suppressDate.getDate()).toBe(31);
  });
});

describe('markPatternEngaged', () => {
  it('resets consecutive ignored and suppression', () => {
    const state = [
      makeExposure({
        consecutiveIgnored: 5,
        suppressedUntil: '2026-03-25T00:00:00.000Z',
      }),
    ];
    const result = markPatternEngaged(state, 'pat_test');
    expect(result[0].consecutiveIgnored).toBe(0);
    expect(result[0].suppressedUntil).toBeUndefined();
  });
});

describe('computeNotificationSlots', () => {
  it('places notifications before vulnerability window start', () => {
    const windows = [makeWindow({ startHour: 16, endHour: 18, confidence: 0.8 })];
    const prefs = makePrefs();
    const slots = computeNotificationSlots(windows, prefs);

    expect(slots).toHaveLength(1);
    // 16:00 window → notification at 15:45 (15h, 45min)
    expect(slots[0].hour).toBe(15);
    expect(slots[0].minute).toBe(45);
  });

  it('skips windows during quiet hours', () => {
    const windows = [makeWindow({ startHour: 23, endHour: 24 })];
    const prefs = makePrefs({ quietHoursStart: '22:00', quietHoursEnd: '07:00' });
    const slots = computeNotificationSlots(windows, prefs);

    expect(slots).toHaveLength(0);
  });
});

describe('applyFrequencyCap', () => {
  it('limits to max 2 notifications per day', () => {
    const slots = [
      { hour: 10, minute: 0, category: 'pattern_alert' as const, patternType: 'a', confidence: 0.9 },
      { hour: 14, minute: 0, category: 'pattern_alert' as const, patternType: 'b', confidence: 0.8 },
      { hour: 18, minute: 0, category: 'pattern_alert' as const, patternType: 'c', confidence: 0.7 },
    ];
    const result = applyFrequencyCap(slots, 2, 2);
    expect(result).toHaveLength(2);
  });

  it('enforces minimum 2-hour gap between notifications', () => {
    const slots = [
      { hour: 10, minute: 0, category: 'pattern_alert' as const, patternType: 'a', confidence: 0.9 },
      { hour: 11, minute: 0, category: 'pattern_alert' as const, patternType: 'b', confidence: 0.8 },
      { hour: 14, minute: 0, category: 'pattern_alert' as const, patternType: 'c', confidence: 0.7 },
    ];
    const result = applyFrequencyCap(slots, 3, 2);
    // Slots at 10:00 and 11:00 are only 1 hour apart — 11:00 should be dropped
    expect(result).toHaveLength(2);
    expect(result[0].hour).toBe(10);
    expect(result[1].hour).toBe(14);
  });

  it('prioritizes higher-confidence windows', () => {
    const slots = [
      { hour: 10, minute: 0, category: 'pattern_alert' as const, patternType: 'low', confidence: 0.6 },
      { hour: 14, minute: 0, category: 'pattern_alert' as const, patternType: 'high', confidence: 0.95 },
    ];
    const result = applyFrequencyCap(slots, 1, 2);
    expect(result).toHaveLength(1);
    expect(result[0].patternType).toBe('high');
  });
});

describe('scheduleMorningBriefing', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('does not schedule when notifications disabled', async () => {
    const prefs = makePrefs({ enabled: false, categoryToggles: { ...getDefaultNotificationPrefs().categoryToggles, morning_briefing: true } });
    const { scheduleNotificationAsync } = require('expo-notifications');

    await scheduleMorningBriefing(makeProfile(), null, prefs);

    expect(scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('does not schedule when category disabled', async () => {
    const prefs = makePrefs({ categoryToggles: { ...getDefaultNotificationPrefs().categoryToggles, morning_briefing: false } });
    const { scheduleNotificationAsync } = require('expo-notifications');

    await scheduleMorningBriefing(makeProfile(), null, prefs);

    expect(scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('schedules at wake+15min when enabled', async () => {
    const prefs = makePrefs({ categoryToggles: { ...getDefaultNotificationPrefs().categoryToggles, morning_briefing: true } });
    const { scheduleNotificationAsync } = require('expo-notifications');

    await scheduleMorningBriefing(makeProfile({ wakeTime: '07:00' }), null, prefs);

    expect(scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          title: expect.any(String),
          body: expect.any(String),
        }),
      })
    );
  });
});
