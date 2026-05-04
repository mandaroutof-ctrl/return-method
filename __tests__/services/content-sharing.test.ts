import {
  formatRecipeForShare,
  formatLessonForShare,
  formatCravingForShare,
  formatWeeklyTip,
  getShareableRecipes,
  getShareableLessons,
  getShareableCravings,
  CONTENT_CHANNELS,
  WEEKLY_CONTENT_CADENCE,
} from '../../src/services/content-sharing';
import { week9Lessons } from '../../src/data/lessons/week9';
import { week10Lessons } from '../../src/data/lessons/week10';
import { week11Lessons } from '../../src/data/lessons/week11';
import { week12Lessons } from '../../src/data/lessons/week12';
import type { Recipe, MicroLesson, CravingRedirect } from '../../src/types';

// ─── Test Data ──────────────────────────────────────────

const mockRecipe: Recipe = {
  id: 'r_test_chicken',
  title: 'Lemon Herb Chicken',
  locale: 'GB',
  region: 'England',
  category: 'quick',
  mealType: 'dinner',
  proteinG: 35,
  totalPoints: 420,
  servings: 2,
  prepTimeMin: 10,
  cookTimeMin: 20,
  satiety: 'high',
  isQuick: true,
  isBatchFriendly: false,
  dietaryTags: ['halal', 'gluten-free'],
  ingredients: [
    { name: 'Chicken breast', amount: '2 fillets', points: 330, isProtein: true, isFreeVeg: false },
    { name: 'Broccoli', amount: '1 head', points: 0, isProtein: false, isFreeVeg: true },
    { name: 'Lemon', amount: '1', points: 10, isProtein: false, isFreeVeg: false },
  ],
  method: ['Season chicken', 'Grill for 20 minutes', 'Steam broccoli', 'Squeeze lemon'],
  whyThisWorks: 'Protein-first with free vegetables keeps you satisfied longer.',
  swaps: ['Swap chicken for turkey mince', 'Use asparagus instead of broccoli'],
};

const mockLesson: MicroLesson = {
  id: 'w1d1',
  week: 1,
  day: 1,
  title: 'The One Rule',
  category: 'structure',
  content: {
    screens: [
      { type: 'text', headline: 'Return at the Next Meal', body: 'This is the only rule you need.' },
      { type: 'action', headline: 'Your anchor', body: 'Choose one meal today to eat mindfully.' },
    ],
  },
  tryThisToday: 'Choose one meal today to eat with full attention — no screens.',
  whyThisWorks: 'Single-task eating increases satiety signals by 25%.',
  readTimeSeconds: 90,
};

const mockCraving: CravingRedirect = {
  craving: 'Chocolate',
  youNeed: 'Magnesium',
  eatThisInstead: 'Dark chocolate square (85%+), handful of almonds, or a banana',
  whyThisWorks: 'Magnesium deficiency triggers chocolate cravings. Dark chocolate satisfies with less sugar.',
};

// ─── formatRecipeForShare ───────────────────────────────

describe('formatRecipeForShare', () => {
  it('returns title, message, and hashtags', () => {
    const result = formatRecipeForShare(mockRecipe);
    expect(result.title).toBe('Lemon Herb Chicken');
    expect(result.message).toContain('Lemon Herb Chicken');
    expect(result.message).toContain('420 points');
    expect(result.message).toContain('35g protein');
    expect(result.hashtags).toBeDefined();
    expect(result.hashtags!.length).toBeGreaterThan(0);
  });

  it('includes prep/cook time', () => {
    const result = formatRecipeForShare(mockRecipe);
    expect(result.message).toContain('30 min');
  });

  it('includes dietary tags', () => {
    const result = formatRecipeForShare(mockRecipe);
    expect(result.message).toContain('halal');
    expect(result.message).toContain('gluten-free');
  });

  it('includes whyThisWorks when available', () => {
    const result = formatRecipeForShare(mockRecipe);
    expect(result.message).toContain('Protein-first');
  });

  it('includes plate formula badge for quick recipes', () => {
    const result = formatRecipeForShare(mockRecipe);
    expect(result.message).toContain('Quick');
  });

  it('omits whyThisWorks when not provided', () => {
    const noWhy = { ...mockRecipe, whyThisWorks: undefined };
    const result = formatRecipeForShare(noWhy);
    expect(result.message).not.toContain('undefined');
  });
});

// ─── formatLessonForShare ───────────────────────────────

describe('formatLessonForShare', () => {
  it('returns title and formatted message', () => {
    const result = formatLessonForShare(mockLesson);
    expect(result.title).toBe('The One Rule');
    expect(result.message).toContain('The One Rule');
  });

  it('includes tryThisToday as the actionable tip', () => {
    const result = formatLessonForShare(mockLesson);
    expect(result.message).toContain('Choose one meal today');
  });

  it('includes whyThisWorks as science note', () => {
    const result = formatLessonForShare(mockLesson);
    expect(result.message).toContain('satiety signals');
  });

  it('includes ReturnMethod attribution', () => {
    const result = formatLessonForShare(mockLesson);
    expect(result.message).toContain('ReturnMethod');
  });

  it('omits whyThisWorks when not provided', () => {
    const noWhy = { ...mockLesson, whyThisWorks: undefined };
    const result = formatLessonForShare(noWhy);
    expect(result.message).not.toContain('undefined');
  });
});

// ─── formatCravingForShare ──────────────────────────────

describe('formatCravingForShare', () => {
  it('formats craving redirect as shareable text', () => {
    const result = formatCravingForShare(mockCraving);
    expect(result.title).toContain('Chocolate');
    expect(result.message).toContain('Chocolate');
    expect(result.message).toContain('Magnesium');
  });

  it('includes the redirect suggestion', () => {
    const result = formatCravingForShare(mockCraving);
    expect(result.message).toContain('Dark chocolate square');
  });

  it('includes why it works', () => {
    const result = formatCravingForShare(mockCraving);
    expect(result.message).toContain('Magnesium deficiency');
  });

  it('includes ReturnMethod attribution', () => {
    const result = formatCravingForShare(mockCraving);
    expect(result.message).toContain('ReturnMethod');
  });
});

// ─── formatWeeklyTip ────────────────────────────────────

describe('formatWeeklyTip', () => {
  it('returns a formatted tip from a lesson', () => {
    const result = formatWeeklyTip(mockLesson);
    expect(result.title).toContain('Weekly Tip');
    expect(result.message).toContain('The One Rule');
    expect(result.message).toContain('Choose one meal today');
  });

  it('keeps message under 280 characters for social media', () => {
    const result = formatWeeklyTip(mockLesson);
    expect(result.message.length).toBeLessThanOrEqual(280);
  });
});

// ─── getShareableRecipes ────────────────────────────────

describe('getShareableRecipes', () => {
  it('returns array of shareable recipes', () => {
    const results = getShareableRecipes();
    expect(results.length).toBeGreaterThan(0);
    results.forEach((r) => {
      expect(r.title).toBeDefined();
      expect(r.message).toBeDefined();
      expect(r.message.length).toBeGreaterThan(0);
    });
  });
});

// ─── getShareableLessons ────────────────────────────────

describe('getShareableLessons', () => {
  it('returns array of shareable lesson tips', () => {
    const results = getShareableLessons();
    expect(results.length).toBeGreaterThan(0);
    results.forEach((r) => {
      expect(r.title).toBeDefined();
      expect(r.message).toBeDefined();
    });
  });
});

// ─── getShareableCravings ───────────────────────────────

describe('getShareableCravings', () => {
  it('returns array of shareable craving redirects', () => {
    const results = getShareableCravings();
    expect(results.length).toBeGreaterThan(0);
    results.forEach((r) => {
      expect(r.title).toBeDefined();
      expect(r.message).toContain('ReturnMethod');
    });
  });
});

// ─── allLessons coverage ────────────────────────────────

describe('allLessons coverage', () => {
  it('allLessons includes at least one lesson from week 9', () => {
    const all = getShareableLessons();
    const week9Title = week9Lessons[0].title;
    expect(all.some((s) => s.title === week9Title)).toBe(true);
  });

  it('allLessons includes at least one lesson from week 10', () => {
    const all = getShareableLessons();
    const week10Title = week10Lessons[0].title;
    expect(all.some((s) => s.title === week10Title)).toBe(true);
  });

  it('allLessons includes at least one lesson from week 11', () => {
    const all = getShareableLessons();
    const week11Title = week11Lessons[0].title;
    expect(all.some((s) => s.title === week11Title)).toBe(true);
  });

  it('allLessons includes at least one lesson from week 12', () => {
    const all = getShareableLessons();
    const week12Title = week12Lessons[0].title;
    expect(all.some((s) => s.title === week12Title)).toBe(true);
  });

  it('allLessons total count equals 84 (all weeks 1-12)', () => {
    const all = getShareableLessons();
    expect(all.length).toBe(84);
  });
});

// ─── CONTENT_CHANNELS ───────────────────────────────────

describe('CONTENT_CHANNELS', () => {
  it('defines at least 3 distribution channels', () => {
    expect(CONTENT_CHANNELS.length).toBeGreaterThanOrEqual(3);
  });

  it('each channel has name, format, and cadence', () => {
    CONTENT_CHANNELS.forEach((channel) => {
      expect(channel.name).toBeDefined();
      expect(channel.format).toBeDefined();
      expect(channel.cadence).toBeDefined();
    });
  });
});

// ─── WEEKLY_CONTENT_CADENCE ─────────────────────────────

describe('WEEKLY_CONTENT_CADENCE', () => {
  it('defines 7 days of content', () => {
    expect(WEEKLY_CONTENT_CADENCE.length).toBe(7);
  });

  it('each day has a content type and source', () => {
    WEEKLY_CONTENT_CADENCE.forEach((day) => {
      expect(day.dayOfWeek).toBeDefined();
      expect(day.contentType).toBeDefined();
      expect(day.source).toBeDefined();
    });
  });

  it('includes mix of content types', () => {
    const types = new Set(WEEKLY_CONTENT_CADENCE.map((d) => d.contentType));
    expect(types.size).toBeGreaterThanOrEqual(3);
  });
});
