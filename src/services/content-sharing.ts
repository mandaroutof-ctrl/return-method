import type {
  Recipe,
  MicroLesson,
  CravingRedirect,
  ShareContent,
  ContentChannel,
  ContentCalendarDay,
} from '../types';
import { ukRecipes } from '../data/recipes/uk-recipes';
import { cravingRedirects } from '../data/cravings';
import { week1Lessons } from '../data/lessons/week1';
import { week2Lessons } from '../data/lessons/week2';
import { week3Lessons } from '../data/lessons/week3';
import { week4Lessons } from '../data/lessons/week4';
import { week5Lessons } from '../data/lessons/week5';
import { week6Lessons } from '../data/lessons/week6';
import { week7Lessons } from '../data/lessons/week7';
import { week8Lessons } from '../data/lessons/week8';
import { week9Lessons } from '../data/lessons/week9';
import { week10Lessons } from '../data/lessons/week10';
import { week11Lessons } from '../data/lessons/week11';
import { week12Lessons } from '../data/lessons/week12';

export type { ShareContent, ContentChannel, ContentCalendarDay };

// ─── Constants ──────────────────────────────────────────

const ATTRIBUTION = '— ReturnMethod';
const BASE_HASHTAGS = ['ReturnMethod', 'ReturnAtTheNextMeal'];

export const CONTENT_CHANNELS: ContentChannel[] = [
  {
    name: 'instagram',
    format: 'Carousel posts (recipe cards, craving redirects), Reels (quick tips)',
    cadence: '3-4 posts per week',
  },
  {
    name: 'tiktok',
    format: 'Short-form video: lesson tips, craving redirects, "did you know" science bites',
    cadence: '2-3 videos per week',
  },
  {
    name: 'email',
    format: 'Weekly digest: 1 lesson tip + 1 recipe + 1 behavioral observation',
    cadence: 'Weekly (Monday morning)',
  },
  {
    name: 'blog',
    format: 'Long-form: expanded lessons, recipe roundups, behavioral science deep-dives',
    cadence: '1-2 articles per week',
  },
  {
    name: 'community',
    format: 'Discussion prompts from lesson reflections, recipe sharing, peer observations',
    cadence: 'Daily prompts',
  },
];

export const WEEKLY_CONTENT_CADENCE: ContentCalendarDay[] = [
  { dayOfWeek: 0, contentType: 'weekly_tip', source: 'lessons' },
  { dayOfWeek: 1, contentType: 'recipe', source: 'recipes' },
  { dayOfWeek: 2, contentType: 'behavioral_insight', source: 'insights' },
  { dayOfWeek: 3, contentType: 'craving_redirect', source: 'cravings' },
  { dayOfWeek: 4, contentType: 'lesson_tip', source: 'lessons' },
  { dayOfWeek: 5, contentType: 'recipe', source: 'recipes' },
  { dayOfWeek: 6, contentType: 'weekly_tip', source: 'lessons' },
];

// ─── All Lessons (flattened) ────────────────────────────

const allLessons: MicroLesson[] = [
  ...week1Lessons,
  ...week2Lessons,
  ...week3Lessons,
  ...week4Lessons,
  ...week5Lessons,
  ...week6Lessons,
  ...week7Lessons,
  ...week8Lessons,
  ...week9Lessons,
  ...week10Lessons,
  ...week11Lessons,
  ...week12Lessons,
];

// ─── Formatters ─────────────────────────────────────────

export function formatRecipeForShare(recipe: Recipe): ShareContent {
  const totalTime = recipe.prepTimeMin + recipe.cookTimeMin;
  const badges: string[] = [];
  if (recipe.isQuick) badges.push('Quick');
  if (recipe.isBatchFriendly) badges.push('Batch-friendly');

  const tagLine = recipe.dietaryTags.length > 0
    ? recipe.dietaryTags.join(' · ')
    : '';

  const lines: string[] = [
    recipe.title,
    '',
    `${recipe.totalPoints} points · ${recipe.proteinG}g protein · ${totalTime} min`,
  ];

  if (badges.length > 0) {
    lines.push(badges.join(' · '));
  }

  if (tagLine) {
    lines.push(tagLine);
  }

  if (recipe.whyThisWorks) {
    lines.push('');
    lines.push(recipe.whyThisWorks);
  }

  lines.push('');
  lines.push(ATTRIBUTION);

  const hashtags = [
    ...BASE_HASHTAGS,
    recipe.mealType,
    ...(recipe.isQuick ? ['QuickMeals'] : []),
    ...(recipe.dietaryTags.map((t) => t.replace('-', ''))),
  ];

  return {
    title: recipe.title,
    message: lines.join('\n'),
    hashtags,
  };
}

export function formatLessonForShare(lesson: MicroLesson): ShareContent {
  const lines: string[] = [
    lesson.title,
    '',
    lesson.tryThisToday,
  ];

  if (lesson.whyThisWorks) {
    lines.push('');
    lines.push(lesson.whyThisWorks);
  }

  lines.push('');
  lines.push(ATTRIBUTION);

  return {
    title: lesson.title,
    message: lines.join('\n'),
    hashtags: [...BASE_HASHTAGS, lesson.category],
  };
}

export function formatCravingForShare(craving: CravingRedirect): ShareContent {
  const lines: string[] = [
    `Craving ${craving.craving}?`,
    '',
    `Your body might need: ${craving.youNeed}`,
    '',
    `Try instead: ${craving.eatThisInstead}`,
    '',
    craving.whyThisWorks,
    '',
    ATTRIBUTION,
  ];

  return {
    title: `Craving ${craving.craving}?`,
    message: lines.join('\n'),
    hashtags: [...BASE_HASHTAGS, 'CravingRedirect'],
  };
}

export function formatWeeklyTip(lesson: MicroLesson): ShareContent {
  // Keep under 280 chars for social media compatibility
  const tip = lesson.tryThisToday;
  const title = `Weekly Tip: ${lesson.title}`;

  // Build message within 280 char limit
  let message = `${lesson.title}\n\n${tip}\n\n${ATTRIBUTION}`;

  if (message.length > 280) {
    // Truncate tip to fit
    const maxTipLength = 280 - lesson.title.length - ATTRIBUTION.length - 6; // 6 for newlines
    const truncatedTip = tip.substring(0, maxTipLength - 3) + '...';
    message = `${lesson.title}\n\n${truncatedTip}\n\n${ATTRIBUTION}`;
  }

  return {
    title,
    message,
    hashtags: [...BASE_HASHTAGS, 'WeeklyTip'],
  };
}

// ─── Batch Generators ───────────────────────────────────

export function getShareableRecipes(): ShareContent[] {
  return ukRecipes.map(formatRecipeForShare);
}

export function getShareableLessons(): ShareContent[] {
  return allLessons.map(formatLessonForShare);
}

export function getShareableCravings(): ShareContent[] {
  return cravingRedirects.map(formatCravingForShare);
}
