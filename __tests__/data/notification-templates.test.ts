import {
  getPatternAlertTemplate,
  getMorningBriefingTemplate,
  getEveningReflectionTemplate,
  PRESCRIPTIVE_WORDS,
} from '../../src/data/notification-templates';
import type { BehaviorPatternType, UserProfile, DailyLog } from '../../src/types';

// ─── Helpers ─────────────────────────────────────────────

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'test',
    createdAt: '2026-01-01T00:00:00.000Z',
    country: 'GB',
    region: 'England',
    language: 'en',
    firstName: 'Alex',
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

function makeDailyLog(overrides: Partial<DailyLog> = {}): DailyLog {
  return {
    date: '2026-03-16',
    pointsConsumed: 1500,
    proteinPalms: 4,
    vegetableFists: 3,
    waterGlasses: 6,
    meals: [],
    returnedToStructure: false,
    ateOut: false,
    slipped: false,
    ...overrides,
  };
}

/**
 * Check that a string contains no prescriptive words.
 */
function assertNoPrescriptiveWords(text: string) {
  for (const word of PRESCRIPTIVE_WORDS) {
    expect(text.toLowerCase()).not.toContain(word.toLowerCase());
  }
}

// ─── Tests ───────────────────────────────────────────────

const ALL_PATTERN_TYPES: BehaviorPatternType[] = [
  'slip_time_cluster',
  'meal_timing_drift',
  'craving_time_map',
  'mood_food_correlation',
  'context_slip_link',
  'energy_meal_quality',
];

describe('pattern alert templates', () => {
  it('generates content for all 6 pattern types', () => {
    for (const type of ALL_PATTERN_TYPES) {
      const content = getPatternAlertTemplate(type, {
        dayName: 'Monday',
        timeLabel: '4 PM',
        contextLabel: 'stressed',
      });
      expect(content.title).toBeTruthy();
      expect(content.body).toBeTruthy();
      expect(content.title.length).toBeGreaterThan(0);
      expect(content.body.length).toBeGreaterThan(0);
    }
  });

  it('never contains prescriptive words', () => {
    for (const type of ALL_PATTERN_TYPES) {
      const content = getPatternAlertTemplate(type, {
        dayName: 'Tuesday',
        timeLabel: '3 PM',
        contextLabel: 'tired',
      });
      assertNoPrescriptiveWords(content.title);
      assertNoPrescriptiveWords(content.body);
    }
  });

  it('includes day name for slip_time_cluster', () => {
    const content = getPatternAlertTemplate('slip_time_cluster', { dayName: 'Sunday' });
    expect(content.body).toContain('Sunday');
  });

  it('includes time for craving_time_map', () => {
    const content = getPatternAlertTemplate('craving_time_map', { timeLabel: '4 PM' });
    expect(content.body).toContain('4 PM');
  });

  it('includes context for context_slip_link', () => {
    const content = getPatternAlertTemplate('context_slip_link', { contextLabel: 'stressed' });
    expect(content.body).toContain('stressed');
  });

  it('handles missing context gracefully', () => {
    const content = getPatternAlertTemplate('slip_time_cluster', {});
    expect(content.body).toBeTruthy();
    expect(content.body.length).toBeGreaterThan(0);
  });
});

describe('morning briefing templates', () => {
  it('formats with user name and yesterday stats', () => {
    const content = getMorningBriefingTemplate(
      makeProfile({ firstName: 'Alex' }),
      makeDailyLog({ pointsConsumed: 1500, proteinPalms: 4 })
    );
    expect(content.title).toContain('Alex');
    expect(content.body).toContain('1500');
    expect(content.body).toContain('4');
  });

  it('handles missing yesterday log', () => {
    const content = getMorningBriefingTemplate(makeProfile(), null);
    expect(content.body).toContain('Fresh start');
  });

  it('handles slip day with return language', () => {
    const content = getMorningBriefingTemplate(
      makeProfile(),
      makeDailyLog({ slipped: true })
    );
    expect(content.body).toContain('returned');
  });

  it('uses default name when firstName is undefined', () => {
    const content = getMorningBriefingTemplate(
      makeProfile({ firstName: undefined }),
      makeDailyLog()
    );
    expect(content.title).toContain('Hey');
  });

  it('never contains prescriptive words', () => {
    // Test various scenarios
    const scenarios = [
      getMorningBriefingTemplate(makeProfile(), null),
      getMorningBriefingTemplate(makeProfile(), makeDailyLog()),
      getMorningBriefingTemplate(makeProfile(), makeDailyLog({ slipped: true })),
      getMorningBriefingTemplate(makeProfile(), makeDailyLog({ returnedToStructure: true })),
    ];

    for (const content of scenarios) {
      assertNoPrescriptiveWords(content.title);
      assertNoPrescriptiveWords(content.body);
    }
  });
});

describe('evening reflection templates', () => {
  it('returns calm check-in message', () => {
    const content = getEveningReflectionTemplate();
    expect(content.title).toBe('Quick check-in');
    expect(content.body).toContain('check-in');
  });

  it('never contains prescriptive words', () => {
    const content = getEveningReflectionTemplate();
    assertNoPrescriptiveWords(content.title);
    assertNoPrescriptiveWords(content.body);
  });
});

describe('tone validation — comprehensive', () => {
  it('all templates across all types contain zero prescriptive words', () => {
    // Pattern alerts with full context
    for (const type of ALL_PATTERN_TYPES) {
      const content = getPatternAlertTemplate(type, {
        dayName: 'Wednesday',
        timeLabel: '2 PM',
        contextLabel: 'bored',
      });
      assertNoPrescriptiveWords(content.title + ' ' + content.body);
    }

    // Pattern alerts without context
    for (const type of ALL_PATTERN_TYPES) {
      const content = getPatternAlertTemplate(type, {});
      assertNoPrescriptiveWords(content.title + ' ' + content.body);
    }

    // Morning briefings
    assertNoPrescriptiveWords(
      JSON.stringify(getMorningBriefingTemplate(makeProfile(), null))
    );
    assertNoPrescriptiveWords(
      JSON.stringify(getMorningBriefingTemplate(makeProfile(), makeDailyLog()))
    );

    // Evening
    assertNoPrescriptiveWords(
      JSON.stringify(getEveningReflectionTemplate())
    );
  });
});
