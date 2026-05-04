/**
 * P1.3 + P1.4 — Pure utility function tests for Home screen derived state.
 * Tests: return-user detection logic, stability signal calculation.
 */

import {
  detectReturningUser,
  calculateStabilitySignal,
  type StabilitySignalLevel,
} from '../../src/utils/home-utils';
import type { DailyLog, UserProfile } from '../../src/types';

const today = '2026-03-20';

function makeLog(date: string, overrides: Partial<DailyLog> = {}): DailyLog {
  return {
    date,
    pointsConsumed: 1200,
    proteinPalms: 3,
    vegetableFists: 4,
    waterGlasses: 6,
    meals: [{ id: 'm1', type: 'lunch', time: '12:00', proteinSource: 'Chicken', vegetables: true, estimatedPoints: 400, proteinPalms: 2 }],
    returnedToStructure: true,
    ateOut: false,
    slipped: false,
    ...overrides,
  };
}

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'test-user',
    createdAt: '2026-03-10T00:00:00Z',
    country: 'UK',
    region: 'England',
    language: 'en',
    currentWeight: 80,
    targetWeight: 70,
    height: 175,
    age: 35,
    gender: 'female',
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
    ...overrides,
  };
}

// ─── detectReturningUser ─────────────────────────────────

describe('detectReturningUser', () => {
  it('returns false when last log is today', () => {
    const logs = [makeLog(today)];
    expect(detectReturningUser(logs, makeProfile(), today)).toBe(false);
  });

  it('returns false when last log is yesterday', () => {
    const logs = [makeLog('2026-03-19')];
    expect(detectReturningUser(logs, makeProfile(), today)).toBe(false);
  });

  it('returns false when last log is 2 days ago', () => {
    const logs = [makeLog('2026-03-18')];
    expect(detectReturningUser(logs, makeProfile(), today)).toBe(false);
  });

  it('returns true when last log is 3 days ago', () => {
    const logs = [makeLog('2026-03-17')];
    expect(detectReturningUser(logs, makeProfile(), today)).toBe(true);
  });

  it('returns true when last log is 7 days ago', () => {
    const logs = [makeLog('2026-03-13')];
    expect(detectReturningUser(logs, makeProfile(), today)).toBe(true);
  });

  it('uses most recent log date when multiple logs exist', () => {
    const logs = [makeLog('2026-03-13'), makeLog('2026-03-19')];
    expect(detectReturningUser(logs, makeProfile(), today)).toBe(false);
  });

  it('returns true when no logs and profile was created >3 days ago', () => {
    const profile = makeProfile({ createdAt: '2026-03-15T00:00:00Z' });
    expect(detectReturningUser([], profile, today)).toBe(true);
  });

  it('returns false when no logs and profile was created ≤3 days ago', () => {
    const profile = makeProfile({ createdAt: '2026-03-18T00:00:00Z' });
    expect(detectReturningUser([], profile, today)).toBe(false);
  });

  it('returns false when no logs and no profile', () => {
    expect(detectReturningUser([], null, today)).toBe(false);
  });
});

// ─── calculateStabilitySignal ────────────────────────────

describe('calculateStabilitySignal', () => {
  it('returns null when fewer than 2 logs have stability scores', () => {
    const logs = [makeLog('2026-03-19')]; // no stabilityScores
    expect(calculateStabilitySignal(logs)).toBeNull();
  });

  it('returns null when only 1 log has stability scores', () => {
    const logs = [
      makeLog('2026-03-19', { stabilityScores: { weight: 4, energy: 4, appetite: 4, emotionalCalm: 4 } }),
      makeLog('2026-03-18'), // no scores
    ];
    expect(calculateStabilitySignal(logs)).toBeNull();
  });

  it('returns "stable" for average ≥4.5', () => {
    const logs = [
      makeLog('2026-03-19', { stabilityScores: { weight: 5, energy: 5, appetite: 5, emotionalCalm: 5 } }),
      makeLog('2026-03-18', { stabilityScores: { weight: 4, energy: 5, appetite: 5, emotionalCalm: 4 } }),
    ];
    const result = calculateStabilitySignal(logs);
    expect(result?.level).toBe('stable');
    expect(result?.label).toBe('Feeling stable');
  });

  it('returns "settling" for average 3.0–4.4', () => {
    const logs = [
      makeLog('2026-03-19', { stabilityScores: { weight: 3, energy: 4, appetite: 4, emotionalCalm: 3 } }),
      makeLog('2026-03-18', { stabilityScores: { weight: 3, energy: 3, appetite: 4, emotionalCalm: 4 } }),
    ];
    const result = calculateStabilitySignal(logs);
    expect(result?.level).toBe('settling');
    expect(result?.label).toBe('Settling in');
  });

  it('returns "finding" for average <3.0', () => {
    const logs = [
      makeLog('2026-03-19', { stabilityScores: { weight: 2, energy: 2, appetite: 3, emotionalCalm: 2 } }),
      makeLog('2026-03-18', { stabilityScores: { weight: 1, energy: 2, appetite: 2, emotionalCalm: 1 } }),
    ];
    const result = calculateStabilitySignal(logs);
    expect(result?.level).toBe('finding');
    expect(result?.label).toBe('Finding your footing');
  });

  it('ignores logs without stability scores in the average', () => {
    const logs = [
      makeLog('2026-03-19', { stabilityScores: { weight: 5, energy: 5, appetite: 5, emotionalCalm: 5 } }),
      makeLog('2026-03-18', { stabilityScores: { weight: 5, energy: 5, appetite: 5, emotionalCalm: 5 } }),
      makeLog('2026-03-17'), // no scores — should not affect average
    ];
    const result = calculateStabilitySignal(logs);
    expect(result?.level).toBe('stable');
  });

  it('handles exactly 2 days of stability data', () => {
    const logs = [
      makeLog('2026-03-19', { stabilityScores: { weight: 4, energy: 4, appetite: 4, emotionalCalm: 4 } }),
      makeLog('2026-03-18', { stabilityScores: { weight: 4, energy: 4, appetite: 4, emotionalCalm: 4 } }),
    ];
    const result = calculateStabilitySignal(logs);
    expect(result).not.toBeNull();
    expect(result?.level).toBe('settling'); // avg = 4.0 → settling
  });
});
