import { buildCoachRequest, getCoachResponse, type ChatMessage } from '../../src/services/coach';
import type { UserProfile, DailyLog } from '../../src/types';

// Mock user-foods so food-database (used by coach) doesn't require SecureStorage
jest.mock('../../src/services/user-foods', () => ({
  getUserFoods: () => [],
  userFoodToFoodItem: (f: unknown) => f,
}));

// Mock fetch globally
const mockFetch = jest.fn();
global.fetch = mockFetch;

const mockProfile: UserProfile = {
  id: 'test-user',
  createdAt: '2026-01-01',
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
      proteinSource: 'Chicken',
      vegetables: true,
      estimatedPoints: 450,
      proteinPalms: 2,
    },
  ],
  returnedToStructure: true,
  ateOut: false,
  slipped: false,
};

beforeEach(() => {
  mockFetch.mockReset();
});

// ─── buildCoachRequest ──────────────────────────────────

describe('buildCoachRequest', () => {
  const messages: ChatMessage[] = [
    { role: 'user', content: 'I slipped up today' },
  ];

  it('returns system prompt and messages', () => {
    const result = buildCoachRequest(messages, null, null);
    expect(result.messages).toBe(messages);
    expect(result.system).toContain('ReturnMethod Coach');
  });

  it('includes core philosophy in system prompt', () => {
    const result = buildCoachRequest(messages, null, null);
    expect(result.system).toContain('Return Rule');
    expect(result.system).toContain('No shame, no guilt');
    expect(result.system).toContain('CBT-informed');
  });

  it('appends user context when profile provided', () => {
    const result = buildCoachRequest(messages, mockProfile, null);
    expect(result.system).toContain('USER CONTEXT');
    expect(result.system).toContain('Fasting (4hr morning delay)');
    expect(result.system).toContain('1800/day');
    expect(result.system).toContain('112g/day');
    expect(result.system).toContain('11:00');
    expect(result.system).toContain('20:00');
    expect(result.system).toContain('moderate');
  });

  it('shows non-fasting track label correctly', () => {
    const nonFastingProfile = { ...mockProfile, track: 'non_fasting' as const };
    const result = buildCoachRequest(messages, nonFastingProfile, null);
    expect(result.system).toContain('Non-fasting');
  });

  it('appends daily log context when provided', () => {
    const result = buildCoachRequest(messages, mockProfile, mockDailyLog);
    expect(result.system).toContain("TODAY'S LOG");
    expect(result.system).toContain('1200 of 1800');
    expect(result.system).toContain('Protein palms: 3');
    expect(result.system).toContain('Meals logged: 1');
    expect(result.system).toContain('Returned to structure: yes');
    expect(result.system).toContain('Slipped: no');
  });

  it('shows slip trigger when user slipped', () => {
    const slippedLog: DailyLog = {
      ...mockDailyLog,
      slipped: true,
      slipTrigger: 'stress',
    };
    const result = buildCoachRequest(messages, null, slippedLog);
    expect(result.system).toContain('yes (trigger: stress)');
  });

  it('shows unknown trigger when slipped without trigger', () => {
    const slippedLog: DailyLog = {
      ...mockDailyLog,
      slipped: true,
      slipTrigger: undefined,
    };
    const result = buildCoachRequest(messages, null, slippedLog);
    expect(result.system).toContain('yes (trigger: unknown)');
  });

  it('omits user context when profile is null', () => {
    const result = buildCoachRequest(messages, null, null);
    expect(result.system).not.toContain('USER CONTEXT');
  });

  it('omits daily log when null', () => {
    const result = buildCoachRequest(messages, null, null);
    expect(result.system).not.toContain("TODAY'S LOG");
  });

  it('shows points consumed without budget when no profile', () => {
    const result = buildCoachRequest(messages, null, mockDailyLog);
    expect(result.system).toContain('Points consumed: 1200');
    expect(result.system).not.toContain('of 1800');
  });

  // ─── Action awareness ──────────────────────────────────

  it('includes available actions in system prompt', () => {
    const result = buildCoachRequest(messages, null, null);
    expect(result.system).toContain('AVAILABLE ACTIONS');
    expect(result.system).toContain('log_meal');
    expect(result.system).toContain('suggest_recipe');
    expect(result.system).toContain('lookup_food');
    expect(result.system).toContain('[ACTION:');
    expect(result.system).toContain('[/ACTION]');
  });

  it('includes food database summary in system prompt', () => {
    const result = buildCoachRequest(messages, null, null);
    expect(result.system).toContain('FOOD DATABASE');
    expect(result.system).toContain('protein');
  });

  it('includes recipe examples in system prompt', () => {
    const result = buildCoachRequest(messages, null, null);
    expect(result.system).toContain('RECIPES');
  });
});

// ─── getCoachResponse ───────────────────────────────────

describe('getCoachResponse', () => {
  const messages: ChatMessage[] = [
    { role: 'user', content: 'Hello' },
  ];

  it('sends POST request to /api/coach', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ content: 'Coach response' }),
    });

    await getCoachResponse(messages, mockProfile, null);

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/coach',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      })
    );
  });

  it('returns API response content', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ content: 'You are doing well.' }),
    });

    const result = await getCoachResponse(messages, null, null);
    expect(result).toBe('You are doing well.');
  });

  it('sends system prompt and messages in request body', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ content: 'ok' }),
    });

    await getCoachResponse(messages, mockProfile, mockDailyLog);

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.system).toContain('ReturnMethod Coach');
    expect(body.messages).toEqual(messages);
  });

  // ─── Offline fallback ──────────────────────────────────

  it('falls back to offline response on network error', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    const result = await getCoachResponse(
      [{ role: 'user', content: 'I slipped today' }],
      null,
      null
    );
    expect(result).toContain('return at the next meal');
  });

  it('falls back on non-ok response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    });

    const result = await getCoachResponse(
      [{ role: 'user', content: 'I feel hungry' }],
      null,
      null
    );
    expect(result).toContain('Hunger comes in waves');
  });

  it('returns slip response for "failed" messages', async () => {
    mockFetch.mockRejectedValueOnce(new Error('offline'));

    const result = await getCoachResponse(
      [{ role: 'user', content: 'I failed my diet' }],
      null,
      null
    );
    expect(result).toContain('information, not failure');
  });

  it('returns hunger response for craving messages', async () => {
    mockFetch.mockRejectedValueOnce(new Error('offline'));

    const result = await getCoachResponse(
      [{ role: 'user', content: 'I have a craving for chocolate' }],
      null,
      null
    );
    expect(result).toContain('craving');
  });

  it('returns progress response for progress messages', async () => {
    mockFetch.mockRejectedValueOnce(new Error('offline'));

    const result = await getCoachResponse(
      [{ role: 'user', content: 'Is this working?' }],
      null,
      null
    );
    expect(result).toContain('stability');
  });

  it('returns motivation response for give up messages', async () => {
    mockFetch.mockRejectedValueOnce(new Error('offline'));

    const result = await getCoachResponse(
      [{ role: 'user', content: 'I want to give up' }],
      null,
      null
    );
    expect(result).toContain('Motivation is a feeling');
  });

  it('returns default response for generic messages', async () => {
    mockFetch.mockRejectedValueOnce(new Error('offline'));

    const result = await getCoachResponse(
      [{ role: 'user', content: 'Hello there' }],
      null,
      null
    );
    expect(result).toContain('I am here to help');
  });

  it('handles empty messages array in offline mode', async () => {
    mockFetch.mockRejectedValueOnce(new Error('offline'));

    const result = await getCoachResponse([], null, null);
    expect(result).toContain('I am here to help');
  });
});
