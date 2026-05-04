import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  saveProfile,
  getProfile,
  saveDailyLog,
  getDailyLog,
  getLogsForRange,
  saveWeeklyCheckIn,
  getLessonProgress,
  saveLessonProgress,
  isOnboardingComplete,
  markOnboardingComplete,
  getReturnNoticeShown,
  setReturnNoticeShown,
  clearReturnNoticeShown,
} from '../../src/services/storage';
import {
  secureGetItem,
  secureGetAllKeys,
} from '../../src/services/secure-storage';
import type { UserProfile, DailyLog, WeeklyCheckIn } from '../../src/types';

// Initialize secure storage before tests (needed because PHI functions now use MMKV)
beforeAll(async () => {
  await AsyncStorage.setItem('rm_migration_v2', 'true'); // Skip migration
  const { initSecureStorage } = require('../../src/services/secure-storage');
  await initSecureStorage();
});

const mockProfile: UserProfile = {
  id: 'test-user-123',
  createdAt: '2026-01-01T00:00:00Z',
  country: 'UK',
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
  proteinTargetG: 112,
  wakeTime: '07:00',
  sleepTime: '23:00',
  firstMealTime: '11:00',
  dinnerCutoffTime: '20:00',
  dietaryPreference: 'omnivore',
  exclusions: [],
  onboardingCompleted: true,
  profileVersion: 2,
  deferredFields: [],
};

const mockDailyLog: DailyLog = {
  date: '2026-03-09',
  pointsConsumed: 1200,
  proteinPalms: 3,
  vegetableFists: 4,
  waterGlasses: 6,
  meals: [
    {
      id: 'meal-1',
      type: 'lunch',
      time: '12:00',
      proteinSource: 'Chicken breast',
      vegetables: true,
      estimatedPoints: 450,
      proteinPalms: 2,
    },
  ],
  returnedToStructure: true,
  ateOut: false,
  slipped: false,
};

beforeEach(async () => {
  await AsyncStorage.clear();
  // Also need to re-set migration flag since AsyncStorage.clear() removes it
  await AsyncStorage.setItem('rm_migration_v2', 'true');
  // Clear MMKV secure storage
  const { secureClearAll } = require('../../src/services/secure-storage');
  secureClearAll();
});

// ─── Profile (now stored in encrypted MMKV) ────────────

describe('Profile storage', () => {
  it('saves and retrieves a profile', async () => {
    await saveProfile(mockProfile);
    const retrieved = await getProfile();
    expect(retrieved).toEqual(mockProfile);
  });

  it('returns null when no profile exists', async () => {
    const result = await getProfile();
    expect(result).toBeNull();
  });

  it('overwrites existing profile', async () => {
    await saveProfile(mockProfile);
    const updated = { ...mockProfile, currentWeight: 78 };
    await saveProfile(updated);
    const retrieved = await getProfile();
    expect(retrieved?.currentWeight).toBe(78);
  });

  it('stores profile in encrypted MMKV, not AsyncStorage', async () => {
    await saveProfile(mockProfile);

    // Should be in MMKV
    const mmkvRaw = secureGetItem('rm_profile');
    expect(mmkvRaw).not.toBeUndefined();
    expect(JSON.parse(mmkvRaw!)).toEqual(mockProfile);

    // Should NOT be in AsyncStorage
    const asyncRaw = await AsyncStorage.getItem('rm_profile');
    expect(asyncRaw).toBeNull();
  });
});

// ─── Daily Logs (now stored in encrypted MMKV) ─────────

describe('Daily log storage', () => {
  it('saves and retrieves a daily log by date', async () => {
    await saveDailyLog(mockDailyLog);
    const retrieved = await getDailyLog('2026-03-09');
    expect(retrieved).toEqual(mockDailyLog);
  });

  it('returns null for non-existent date', async () => {
    const result = await getDailyLog('2026-01-01');
    expect(result).toBeNull();
  });

  it('stores log in encrypted MMKV with date key', async () => {
    await saveDailyLog(mockDailyLog);
    const mmkvRaw = secureGetItem('rm_daily_2026-03-09');
    expect(mmkvRaw).not.toBeUndefined();
  });

  it('saves multiple logs for different dates', async () => {
    const log2 = { ...mockDailyLog, date: '2026-03-10', pointsConsumed: 1500 };
    await saveDailyLog(mockDailyLog);
    await saveDailyLog(log2);

    const r1 = await getDailyLog('2026-03-09');
    const r2 = await getDailyLog('2026-03-10');
    expect(r1?.pointsConsumed).toBe(1200);
    expect(r2?.pointsConsumed).toBe(1500);
  });
});

// ─── Date Range Queries ─────────────────────────────────

describe('getLogsForRange', () => {
  beforeEach(async () => {
    const dates = ['2026-03-07', '2026-03-08', '2026-03-09', '2026-03-10', '2026-03-11'];
    for (const date of dates) {
      await saveDailyLog({ ...mockDailyLog, date, pointsConsumed: parseInt(date.slice(-2)) * 100 });
    }
  });

  it('returns logs within date range', async () => {
    const logs = await getLogsForRange('2026-03-08', '2026-03-10');
    expect(logs.length).toBeGreaterThanOrEqual(2);
  });

  it('returns empty array when no logs in range', async () => {
    const logs = await getLogsForRange('2025-01-01', '2025-01-31');
    expect(logs).toEqual([]);
  });
});

// ─── Weekly Check-ins (now stored in encrypted MMKV) ────

describe('Weekly check-in storage', () => {
  it('saves a weekly check-in in encrypted MMKV', async () => {
    const checkIn: WeeklyCheckIn = {
      weekNumber: 1,
      date: '2026-03-09',
      weight: 79,
      stabilityScores: { weight: 3, energy: 4, appetite: 3, emotionalCalm: 4 },
      reflection: 'Good first week',
      identityStatement: 'I am someone who returns at the next meal',
    };
    await saveWeeklyCheckIn(checkIn);

    const mmkvRaw = secureGetItem('rm_weekly_1');
    expect(mmkvRaw).not.toBeUndefined();
    expect(JSON.parse(mmkvRaw!)).toEqual(checkIn);

    // Should NOT be in AsyncStorage
    const asyncRaw = await AsyncStorage.getItem('rm_weekly_1');
    expect(asyncRaw).toBeNull();
  });
});

// ─── Lesson Progress (NOT PHI — stays on AsyncStorage) ──

describe('Lesson progress storage', () => {
  it('returns defaults when no progress exists', async () => {
    const progress = await getLessonProgress();
    expect(progress).toEqual({
      completedLessonIds: [],
      currentWeek: 1,
      currentDay: 1,
      lastCompletedAt: '',
    });
  });

  it('saves and retrieves lesson progress', async () => {
    const progress = {
      completedLessonIds: ['w1d1', 'w1d2'],
      currentWeek: 1,
      currentDay: 3,
      lastCompletedAt: '2026-03-09T10:00:00Z',
    };
    await saveLessonProgress(progress);
    const retrieved = await getLessonProgress();
    expect(retrieved).toEqual(progress);
  });

  it('overwrites previous progress', async () => {
    await saveLessonProgress({
      completedLessonIds: ['w1d1'],
      currentWeek: 1,
      currentDay: 2,
      lastCompletedAt: '2026-03-08',
    });
    const updated = {
      completedLessonIds: ['w1d1', 'w1d2', 'w1d3'],
      currentWeek: 1,
      currentDay: 4,
      lastCompletedAt: '2026-03-10',
    };
    await saveLessonProgress(updated);
    const retrieved = await getLessonProgress();
    expect(retrieved.completedLessonIds).toHaveLength(3);
  });

  it('stores lesson progress in AsyncStorage (not MMKV)', async () => {
    const progress = {
      completedLessonIds: ['w1d1'],
      currentWeek: 1,
      currentDay: 2,
      lastCompletedAt: '2026-03-08',
    };
    await saveLessonProgress(progress);
    const raw = await AsyncStorage.getItem('rm_lessons');
    expect(raw).not.toBeNull();
  });
});

// ─── Onboarding (NOT PHI — stays on AsyncStorage) ───────

describe('Onboarding state', () => {
  it('returns false when onboarding not completed', async () => {
    const result = await isOnboardingComplete();
    expect(result).toBe(false);
  });

  it('returns true after marking onboarding complete', async () => {
    await markOnboardingComplete();
    const result = await isOnboardingComplete();
    expect(result).toBe(true);
  });

  it('persists onboarding state in AsyncStorage', async () => {
    await markOnboardingComplete();
    const raw = await AsyncStorage.getItem('rm_onboarding');
    expect(raw).toBe('true');
  });
});

// ─── Return Notice (P1.3 — non-PHI, AsyncStorage) ────────

describe('Return notice state', () => {
  it('returns false when notice has not been shown', async () => {
    const result = await getReturnNoticeShown();
    expect(result).toBe(false);
  });

  it('returns true after setting the notice shown flag', async () => {
    await setReturnNoticeShown();
    const result = await getReturnNoticeShown();
    expect(result).toBe(true);
  });

  it('returns false after clearing the notice shown flag', async () => {
    await setReturnNoticeShown();
    await clearReturnNoticeShown();
    const result = await getReturnNoticeShown();
    expect(result).toBe(false);
  });

  it('persists flag in AsyncStorage under rm_return_notice_shown', async () => {
    await setReturnNoticeShown();
    const raw = await AsyncStorage.getItem('rm_return_notice_shown');
    expect(raw).toBe('true');
  });
});
