import {
  parseActionsFromResponse,
  getSuggestionChips,
  formatActionBlock,
} from '../../src/services/coach-actions';
import type { CoachAction, SuggestionChip, DailyLog, UserProfile } from '../../src/types';

// ─── parseActionsFromResponse ──────────────────────────

describe('parseActionsFromResponse', () => {
  it('returns clean text and empty actions when no action blocks', () => {
    const text = 'Try having protein first at lunch. That will help with satiety.';
    const result = parseActionsFromResponse(text);
    expect(result.cleanText).toBe(text);
    expect(result.actions).toEqual([]);
  });

  it('parses a single log_meal action block', () => {
    const text = `Great choice. Here is a meal you could log:

[ACTION:log_meal]
{"label":"Log grilled chicken lunch","mealType":"lunch","proteinSource":"Chicken breast","vegetables":true,"estimatedPoints":420,"proteinPalms":2}
[/ACTION]

Let me know if you want to adjust anything.`;

    const result = parseActionsFromResponse(text);
    expect(result.cleanText).toBe(
      'Great choice. Here is a meal you could log:\n\nLet me know if you want to adjust anything.'
    );
    expect(result.actions).toHaveLength(1);
    expect(result.actions[0].type).toBe('log_meal');
    expect(result.actions[0].label).toBe('Log grilled chicken lunch');
    expect(result.actions[0].data).toEqual({
      mealType: 'lunch',
      proteinSource: 'Chicken breast',
      vegetables: true,
      estimatedPoints: 420,
      proteinPalms: 2,
    });
  });

  it('parses a suggest_recipe action block', () => {
    const text = `Here is a recipe that fits your budget:

[ACTION:suggest_recipe]
{"label":"View Chicken Stir-Fry recipe","recipeId":"uk-recipe-chicken-stirfry","recipeName":"Chicken Stir-Fry","totalPoints":380,"proteinG":35}
[/ACTION]`;

    const result = parseActionsFromResponse(text);
    expect(result.actions).toHaveLength(1);
    expect(result.actions[0].type).toBe('suggest_recipe');
    expect(result.actions[0].data).toEqual({
      recipeId: 'uk-recipe-chicken-stirfry',
      recipeName: 'Chicken Stir-Fry',
      totalPoints: 380,
      proteinG: 35,
    });
  });

  it('parses a lookup_food action block', () => {
    const text = `Here is what I found:

[ACTION:lookup_food]
{"label":"Chicken breast — 165 pts/serving","foodName":"Chicken breast","pointsPerServing":165,"servingLabel":"1 breast (100g)","category":"protein"}
[/ACTION]`;

    const result = parseActionsFromResponse(text);
    expect(result.actions).toHaveLength(1);
    expect(result.actions[0].type).toBe('lookup_food');
  });

  it('parses multiple action blocks', () => {
    const text = `You have options:

[ACTION:suggest_recipe]
{"label":"View Egg & Spinach Scramble","recipeId":"uk-recipe-1","recipeName":"Egg & Spinach Scramble","totalPoints":280,"proteinG":22}
[/ACTION]

[ACTION:suggest_recipe]
{"label":"View Greek Yoghurt Bowl","recipeId":"uk-recipe-2","recipeName":"Greek Yoghurt Bowl","totalPoints":200,"proteinG":18}
[/ACTION]

Both are quick options.`;

    const result = parseActionsFromResponse(text);
    expect(result.actions).toHaveLength(2);
    expect(result.cleanText).toBe('You have options:\n\nBoth are quick options.');
  });

  it('handles malformed JSON in action block gracefully', () => {
    const text = `Try this:

[ACTION:log_meal]
{invalid json here}
[/ACTION]

What do you think?`;

    const result = parseActionsFromResponse(text);
    expect(result.actions).toEqual([]);
    expect(result.cleanText).toBe('Try this:\n\nWhat do you think?');
  });

  it('handles unknown action type gracefully', () => {
    const text = `[ACTION:unknown_type]
{"label":"test"}
[/ACTION]`;

    const result = parseActionsFromResponse(text);
    expect(result.actions).toEqual([]);
  });

  it('handles empty text', () => {
    const result = parseActionsFromResponse('');
    expect(result.cleanText).toBe('');
    expect(result.actions).toEqual([]);
  });
});

// ─── formatActionBlock ────────────────────────────────

describe('formatActionBlock', () => {
  it('formats a log_meal action into a block string', () => {
    const action: CoachAction = {
      type: 'log_meal',
      label: 'Log chicken lunch',
      data: {
        mealType: 'lunch',
        proteinSource: 'Chicken',
        vegetables: true,
        estimatedPoints: 400,
        proteinPalms: 2,
      },
    };
    const block = formatActionBlock(action);
    expect(block).toContain('[ACTION:log_meal]');
    expect(block).toContain('[/ACTION]');
    expect(block).toContain('"label":"Log chicken lunch"');
  });
});

// ─── getSuggestionChips ───────────────────────────────

describe('getSuggestionChips', () => {
  const baseProfile: UserProfile = {
    id: 'test',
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

  const emptyLog: DailyLog = {
    date: '2026-03-15',
    pointsConsumed: 0,
    proteinPalms: 0,
    vegetableFists: 0,
    waterGlasses: 0,
    meals: [],
    returnedToStructure: false,
    ateOut: false,
    slipped: false,
  };

  it('returns 2-4 suggestion chips', () => {
    const chips = getSuggestionChips(baseProfile, emptyLog);
    expect(chips.length).toBeGreaterThanOrEqual(2);
    expect(chips.length).toBeLessThanOrEqual(4);
  });

  it('each chip has a label and prompt', () => {
    const chips = getSuggestionChips(baseProfile, emptyLog);
    for (const chip of chips) {
      expect(chip.label).toBeTruthy();
      expect(chip.prompt).toBeTruthy();
      expect(chip.label.length).toBeLessThanOrEqual(30);
    }
  });

  it('suggests meal logging when no meals logged', () => {
    const chips = getSuggestionChips(baseProfile, emptyLog);
    const hasLogMeal = chips.some(
      (c) => c.prompt.toLowerCase().includes('log') || c.prompt.toLowerCase().includes('meal')
    );
    expect(hasLogMeal).toBe(true);
  });

  it('suggests recipe when points budget has room', () => {
    const logWithRoom: DailyLog = { ...emptyLog, pointsConsumed: 600 };
    const chips = getSuggestionChips(baseProfile, logWithRoom);
    const hasRecipe = chips.some(
      (c) => c.prompt.toLowerCase().includes('recipe') || c.prompt.toLowerCase().includes('suggest')
    );
    expect(hasRecipe).toBe(true);
  });

  it('includes points remaining context when meals logged', () => {
    const logWithMeals: DailyLog = {
      ...emptyLog,
      pointsConsumed: 1200,
      meals: [
        {
          id: 'm1',
          type: 'lunch',
          time: '12:00',
          proteinSource: 'Chicken',
          vegetables: true,
          estimatedPoints: 450,
          proteinPalms: 2,
        },
      ],
    };
    const chips = getSuggestionChips(baseProfile, logWithMeals);
    const hasPointsChip = chips.some(
      (c) => c.prompt.toLowerCase().includes('points') || c.prompt.toLowerCase().includes('remaining')
    );
    expect(hasPointsChip).toBe(true);
  });

  it('handles null profile gracefully', () => {
    const chips = getSuggestionChips(null, emptyLog);
    expect(chips.length).toBeGreaterThanOrEqual(2);
  });

  it('handles null daily log gracefully', () => {
    const chips = getSuggestionChips(baseProfile, null);
    expect(chips.length).toBeGreaterThanOrEqual(2);
  });
});
