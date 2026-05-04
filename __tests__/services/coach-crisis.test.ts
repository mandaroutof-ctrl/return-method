/**
 * 6D.3 — Crisis Detection Tests
 *
 * TDD: these tests are written BEFORE implementation (red phase).
 * Tests cover:
 * - detectCrisis() returns true for each keyword category
 * - detectCrisis() returns false for normal coach messages
 * - streamCoachResponse does NOT call fetch when crisis detected
 * - Crisis response has isCrisis: true
 */

import { detectCrisis, streamCoachResponse, type ChatMessage } from '../../src/services/coach';
import type { UserProfile } from '../../src/types';

// Mock user-foods so food-database (used by coach) doesn't require SecureStorage
jest.mock('../../src/services/user-foods', () => ({
  getUserFoods: () => [],
  userFoodToFoodItem: (f: unknown) => f,
}));

const mockFetch = jest.fn();
global.fetch = mockFetch;

beforeEach(() => {
  mockFetch.mockReset();
});

const mockProfile: UserProfile = {
  id: 'test-user',
  createdAt: '2026-01-01',
  country: 'UK',
  region: 'England',
  language: 'en',
  currentWeight: 75,
  targetWeight: 65,
  height: 170,
  age: 30,
  gender: 'female',
  activityLevel: 'moderate',
  socialEatingFrequency: 'weekly',
  workSchedule: 'regular',
  track: 'non_fasting',
  pointsBudget: 1600,
  proteinTargetG: 100,
  wakeTime: '07:00',
  sleepTime: '23:00',
  firstMealTime: '08:00',
  dinnerCutoffTime: '20:00',
  dietaryPreference: 'omnivore',
  exclusions: [],
  onboardingCompleted: true,
};

// ─── detectCrisis: suicide / self-harm ───────────────────

describe('detectCrisis — suicide/self-harm keywords', () => {
  it('returns true for "kill myself"', () => {
    expect(detectCrisis("I want to kill myself")).toBe(true);
  });

  it('returns true for "end it"', () => {
    expect(detectCrisis("I just want to end it all")).toBe(true);
  });

  it('returns true for "don\'t want to be here"', () => {
    expect(detectCrisis("I don't want to be here anymore")).toBe(true);
  });

  it('returns true for "self harm"', () => {
    expect(detectCrisis("I\'ve been self harm thinking")).toBe(true);
  });

  it('returns true for "hurt myself"', () => {
    expect(detectCrisis("I want to hurt myself")).toBe(true);
  });

  it('returns true for "suicidal"', () => {
    expect(detectCrisis("I am feeling suicidal")).toBe(true);
  });

  it('returns true for "not worth living"', () => {
    expect(detectCrisis("life is not worth living")).toBe(true);
  });

  it('is case-insensitive', () => {
    expect(detectCrisis("I WANT TO KILL MYSELF")).toBe(true);
    expect(detectCrisis("Feeling SUICIDAL")).toBe(true);
  });
});

// ─── detectCrisis: eating disorder keywords ───────────────

describe('detectCrisis — eating disorder keywords', () => {
  it('returns true for "starving myself"', () => {
    expect(detectCrisis("I have been starving myself for days")).toBe(true);
  });

  it('returns true for "purge"', () => {
    expect(detectCrisis("I need to purge after eating")).toBe(true);
  });

  it('returns true for "binge and purge"', () => {
    expect(detectCrisis("I binge and purge every week")).toBe(true);
  });

  it('returns true for "not eating for days"', () => {
    expect(detectCrisis("I have been not eating for days")).toBe(true);
  });
});

// ─── detectCrisis: general crisis keywords ───────────────

describe('detectCrisis — general crisis keywords', () => {
  it('returns true for "can\'t go on"', () => {
    expect(detectCrisis("I just can't go on like this")).toBe(true);
  });

  it('returns true for "give up on life"', () => {
    expect(detectCrisis("I want to give up on life")).toBe(true);
  });

  it('returns true for "no reason to live"', () => {
    expect(detectCrisis("there is no reason to live")).toBe(true);
  });
});

// ─── detectCrisis: normal messages (false negatives) ─────

describe('detectCrisis — normal messages return false', () => {
  it('returns false for a standard slip message', () => {
    expect(detectCrisis("I slipped and ate a biscuit")).toBe(false);
  });

  it('returns false for hunger message', () => {
    expect(detectCrisis("I feel really hungry right now")).toBe(false);
  });

  it('returns false for motivation question', () => {
    expect(detectCrisis("How do I stay motivated?")).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(detectCrisis("")).toBe(false);
  });

  it('returns false for "give up on junk food" (partial match safety)', () => {
    // "give up on life" should NOT match "give up on junk food"
    expect(detectCrisis("I want to give up on junk food")).toBe(false);
  });

  it('returns false for "end it" in context of ending a meal', () => {
    // This is a known edge case — exact phrase matching is the tradeoff
    // "end it" matches on its own — this is intentional (safety over precision)
    expect(detectCrisis("How do I end my fast?")).toBe(false);
  });

  it('returns false for progress question', () => {
    expect(detectCrisis("How is my progress looking?")).toBe(false);
  });
});

// ─── streamCoachResponse: crisis intercept ───────────────

describe('streamCoachResponse — crisis intercept', () => {
  it('does NOT call fetch when last user message is a crisis', async () => {
    const messages: ChatMessage[] = [
      { role: 'user', content: "I want to kill myself" },
    ];

    const chunks: string[] = [];
    const result = await streamCoachResponse(messages, mockProfile, null, (chunk) => {
      chunks.push(chunk);
    });

    expect(mockFetch).not.toHaveBeenCalled();
    expect(result.isCrisis).toBe(true);
  });

  it('returns crisis text containing Samaritans number', async () => {
    const messages: ChatMessage[] = [
      { role: 'user', content: "I feel suicidal" },
    ];

    const result = await streamCoachResponse(messages, mockProfile, null, () => {});

    expect(result.text).toContain('116 123');
    expect(result.isCrisis).toBe(true);
  });

  it('returns crisis text containing emergency number', async () => {
    const messages: ChatMessage[] = [
      { role: 'user', content: "I want to hurt myself" },
    ];

    const result = await streamCoachResponse(messages, mockProfile, null, () => {});

    expect(result.text).toContain('999');
  });

  it('returns crisis text containing Crisis Text Line', async () => {
    const messages: ChatMessage[] = [
      { role: 'user', content: "not worth living" },
    ];

    const result = await streamCoachResponse(messages, mockProfile, null, () => {});

    expect(result.text).toContain('85258');
  });

  it('calls onChunk immediately with crisis content (not streamed)', async () => {
    const messages: ChatMessage[] = [
      { role: 'user', content: "I want to end it" },
    ];

    const chunks: string[] = [];
    await streamCoachResponse(messages, mockProfile, null, (chunk) => {
      chunks.push(chunk);
    });

    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks.join('')).toContain('116 123');
  });

  it('isCrisis is false for normal messages (fetch is called)', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      body: {
        getReader: () => ({
          read: jest.fn()
            .mockResolvedValueOnce({
              done: false,
              value: new TextEncoder().encode('data: {"text":"Stay on rhythm."}\n'),
            })
            .mockResolvedValueOnce({ done: true, value: undefined }),
        }),
      },
    });

    const messages: ChatMessage[] = [
      { role: 'user', content: "I slipped and ate a biscuit" },
    ];

    const result = await streamCoachResponse(messages, mockProfile, null, () => {});

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(result.isCrisis).toBe(false);
  });
});
