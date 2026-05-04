import {
  createDeferredFields,
  getDaysSinceOnboarding,
  getCurrentProfilePrompt,
  collectDeferredField,
  YOUR_WHY_DISPLAY,
  PROFILE_PROMPTS,
} from '../../src/services/progressive-profile';
import type { UserProfile, DeferredField } from '../../src/types';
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

// ─── createDeferredFields ─────────────────────────────────

describe('createDeferredFields', () => {
  it('returns 5 deferred fields (timing added in P2.4)', () => {
    const fields = createDeferredFields();
    expect(fields).toHaveLength(5);
  });

  it('includes wakeTime (timing) on day 2 morning', () => {
    const fields = createDeferredFields();
    const timing = fields.find((f) => f.field === 'wakeTime');
    expect(timing).toEqual({
      field: 'wakeTime',
      promptDay: 2,
      promptContext: 'morning',
      collected: false,
    });
  });

  it('includes activityLevel on day 3 morning', () => {
    const fields = createDeferredFields();
    const activity = fields.find((f) => f.field === 'activityLevel');
    expect(activity).toEqual({
      field: 'activityLevel',
      promptDay: 3,
      promptContext: 'morning',
      collected: false,
    });
  });

  it('includes socialEatingFrequency on day 4 after_logging', () => {
    const fields = createDeferredFields();
    const social = fields.find((f) => f.field === 'socialEatingFrequency');
    expect(social).toEqual({
      field: 'socialEatingFrequency',
      promptDay: 4,
      promptContext: 'after_logging',
      collected: false,
    });
  });

  it('includes dietaryPreference on day 5 morning', () => {
    const fields = createDeferredFields();
    const dietary = fields.find((f) => f.field === 'dietaryPreference');
    expect(dietary).toEqual({
      field: 'dietaryPreference',
      promptDay: 5,
      promptContext: 'morning',
      collected: false,
    });
  });

  it('includes workSchedule on day 6 morning', () => {
    const fields = createDeferredFields();
    const work = fields.find((f) => f.field === 'workSchedule');
    expect(work).toEqual({
      field: 'workSchedule',
      promptDay: 6,
      promptContext: 'morning',
      collected: false,
    });
  });

  it('all fields start as not collected', () => {
    const fields = createDeferredFields();
    expect(fields.every((f) => f.collected === false)).toBe(true);
  });
});

// ─── getDaysSinceOnboarding ───────────────────────────────

describe('getDaysSinceOnboarding', () => {
  it('returns 1 on the same day as onboarding', () => {
    const profile = makeProfile({ createdAt: new Date().toISOString() });
    expect(getDaysSinceOnboarding(profile)).toBe(1);
  });

  it('returns 2 the day after onboarding', () => {
    const profile = makeProfile({ createdAt: daysAgo(1) });
    expect(getDaysSinceOnboarding(profile)).toBe(2);
  });

  it('returns 7 six days after onboarding', () => {
    const profile = makeProfile({ createdAt: daysAgo(6) });
    expect(getDaysSinceOnboarding(profile)).toBe(7);
  });

  it('returns correct day for distant past', () => {
    const profile = makeProfile({ createdAt: daysAgo(30) });
    expect(getDaysSinceOnboarding(profile)).toBe(31);
  });
});

// ─── getCurrentProfilePrompt ──────────────────────────────

describe('getCurrentProfilePrompt', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns null when no deferred fields', async () => {
    const profile = makeProfile({ deferredFields: [] });
    const result = await getCurrentProfilePrompt(profile, 9, false);
    expect(result).toBeNull();
  });

  it('returns null when all fields are collected', async () => {
    const fields: DeferredField[] = [
      { field: 'activityLevel', promptDay: 2, promptContext: 'morning', collected: true, collectedAt: daysAgo(0) },
    ];
    const profile = makeProfile({ createdAt: daysAgo(2), deferredFields: fields });
    const result = await getCurrentProfilePrompt(profile, 9, false);
    expect(result).toBeNull();
  });

  it('returns null when day is too early for prompt', async () => {
    const fields = createDeferredFields(); // wakeTime on day 2
    const profile = makeProfile({ createdAt: new Date().toISOString(), deferredFields: fields });
    // Day 1, morning — wakeTime is day 2
    const result = await getCurrentProfilePrompt(profile, 9, false);
    expect(result).toBeNull();
  });

  it('returns null on day 2 (wakeTime is time-picker, not in PROFILE_PROMPTS)', async () => {
    // wakeTime is tracked in deferredFields but collected via a time-picker UI,
    // not through getCurrentProfilePrompt (which only handles selection prompts).
    const fields = createDeferredFields();
    const profile = makeProfile({ createdAt: daysAgo(1), deferredFields: fields });
    mockedStorage.getProfilePromptShown.mockResolvedValue(false);
    // Day 2 — wakeTime has no PROFILE_PROMPTS entry, so returns null
    const result = await getCurrentProfilePrompt(profile, 9, false);
    expect(result).toBeNull();
  });

  it('returns activityLevel on day 3 morning', async () => {
    const fields = createDeferredFields();
    fields[0].collected = true; // wakeTime marked done
    const profile = makeProfile({ createdAt: daysAgo(2), deferredFields: fields });
    mockedStorage.getProfilePromptShown.mockResolvedValue(false);
    // Day 3, morning
    const result = await getCurrentProfilePrompt(profile, 9, false);
    expect(result).not.toBeNull();
    expect(result!.field).toBe('activityLevel');
  });

  it('returns null when prompt was already shown today', async () => {
    const fields = createDeferredFields();
    const profile = makeProfile({ createdAt: daysAgo(1), deferredFields: fields });
    mockedStorage.getProfilePromptShown.mockResolvedValue(true);
    const result = await getCurrentProfilePrompt(profile, 9, false);
    expect(result).toBeNull();
  });

  it('returns prompt for later day even if earlier day field not collected', async () => {
    // If user is on day 4, and activityLevel (day 2) was skipped, it should still show
    const fields = createDeferredFields();
    const profile = makeProfile({ createdAt: daysAgo(3), deferredFields: fields });
    mockedStorage.getProfilePromptShown.mockResolvedValue(false);
    // Day 4, morning — activityLevel (day 2) is eligible
    const result = await getCurrentProfilePrompt(profile, 9, false);
    expect(result).not.toBeNull();
    expect(result!.field).toBe('activityLevel');
  });
});

// ─── collectDeferredField ─────────────────────────────────

describe('collectDeferredField', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('updates profile with new field value', async () => {
    const fields = createDeferredFields();
    const profile = makeProfile({ deferredFields: fields });
    mockedStorage.getProfile.mockResolvedValue(profile);

    const updated = await collectDeferredField('activityLevel', 'active');
    expect(updated).not.toBeNull();
    expect(updated!.activityLevel).toBe('active');
  });

  it('marks field as collected with timestamp', async () => {
    const fields = createDeferredFields();
    const profile = makeProfile({ deferredFields: fields });
    mockedStorage.getProfile.mockResolvedValue(profile);

    const updated = await collectDeferredField('activityLevel', 'active');
    const actField = updated!.deferredFields!.find((f) => f.field === 'activityLevel');
    expect(actField!.collected).toBe(true);
    expect(actField!.collectedAt).toBeDefined();
  });

  it('recalculates plan after collection', async () => {
    const fields = createDeferredFields();
    const profile = makeProfile({ deferredFields: fields, activityLevel: 'light' });
    mockedStorage.getProfile.mockResolvedValue(profile);

    const updated = await collectDeferredField('activityLevel', 'active');
    // Active multiplier = 1.725, light = 1.375 — budget should increase
    expect(updated!.pointsBudget).toBeGreaterThan(profile.pointsBudget);
  });

  it('saves updated profile to storage', async () => {
    const fields = createDeferredFields();
    const profile = makeProfile({ deferredFields: fields });
    mockedStorage.getProfile.mockResolvedValue(profile);

    await collectDeferredField('activityLevel', 'moderate');
    expect(mockedStorage.saveProfile).toHaveBeenCalledTimes(1);
    const savedProfile = mockedStorage.saveProfile.mock.calls[0][0];
    expect(savedProfile.activityLevel).toBe('moderate');
  });

  it('returns null when no profile exists', async () => {
    mockedStorage.getProfile.mockResolvedValue(null);
    const result = await collectDeferredField('activityLevel', 'active');
    expect(result).toBeNull();
  });

  it('sets profileCompletedAt when all fields collected', async () => {
    const fields: DeferredField[] = [
      { field: 'activityLevel', promptDay: 2, promptContext: 'morning', collected: true, collectedAt: daysAgo(0) },
      { field: 'socialEatingFrequency', promptDay: 3, promptContext: 'after_logging', collected: true, collectedAt: daysAgo(0) },
      { field: 'dietaryPreference', promptDay: 4, promptContext: 'morning', collected: true, collectedAt: daysAgo(0) },
      { field: 'workSchedule', promptDay: 5, promptContext: 'morning', collected: false },
    ];
    const profile = makeProfile({ deferredFields: fields });
    mockedStorage.getProfile.mockResolvedValue(profile);

    const updated = await collectDeferredField('workSchedule', 'shifts');
    expect(updated!.profileCompletedAt).toBeDefined();
  });
});

// ─── YOUR_WHY_DISPLAY ─────────────────────────────────────

describe('YOUR_WHY_DISPLAY', () => {
  it('has display text for all YourWhyOption values', () => {
    expect(YOUR_WHY_DISPLAY.feel_better_in_body).toBeDefined();
    expect(YOUR_WHY_DISPLAY.more_energy).toBeDefined();
    expect(YOUR_WHY_DISPLAY.sustainable_habits).toBeDefined();
    expect(YOUR_WHY_DISPLAY.health_concern).toBeDefined();
    expect(YOUR_WHY_DISPLAY.feel_in_control).toBeDefined();
  });
});

// ─── PROFILE_PROMPTS ──────────────────────────────────────

describe('PROFILE_PROMPTS', () => {
  it('has prompt config for activityLevel', () => {
    expect(PROFILE_PROMPTS.activityLevel).toBeDefined();
    expect(PROFILE_PROMPTS.activityLevel.title).toBeTruthy();
    expect(PROFILE_PROMPTS.activityLevel.options.length).toBeGreaterThan(0);
  });

  it('has prompt config for socialEatingFrequency', () => {
    expect(PROFILE_PROMPTS.socialEatingFrequency).toBeDefined();
  });

  it('has prompt config for dietaryPreference', () => {
    expect(PROFILE_PROMPTS.dietaryPreference).toBeDefined();
  });

  it('has prompt config for workSchedule', () => {
    expect(PROFILE_PROMPTS.workSchedule).toBeDefined();
  });
});
