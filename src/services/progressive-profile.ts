import type { UserProfile, DeferredField, YourWhyOption } from '../types';
import { calculatePlan } from './onboarding-algorithm';
import { getProfile, saveProfile, getProfilePromptShown } from './storage';

// ─── Constants ────────────────────────────────────────────

export const YOUR_WHY_DISPLAY: Record<YourWhyOption, string> = {
  feel_better_in_body: 'you want to feel better in your body',
  more_energy: 'you want more energy',
  sustainable_habits: 'you want habits that actually last',
  health_concern: 'your health brought you here',
  feel_in_control: 'you want to feel in control again',
};

export const YOUR_WHY_AFFIRMATIONS: Record<YourWhyOption, string> = {
  feel_better_in_body: 'That matters. Your body is worth listening to.',
  more_energy: 'Energy changes everything. Let\u2019s build that.',
  sustainable_habits: 'You\u2019ve already got the right instinct.',
  health_concern: 'Taking action is the hardest step. You\u2019ve done it.',
  feel_in_control: 'Structure gives you that. We\u2019ll build it together.',
};

export interface ProfilePrompt {
  field: keyof UserProfile;
  title: string;
  subtitle: string;
  options: { value: string; label: string }[];
}

export const PROFILE_PROMPTS: Record<string, ProfilePrompt> = {
  activityLevel: {
    field: 'activityLevel',
    title: 'How does your typical day look?',
    subtitle: 'This helps us fine-tune your points budget.',
    options: [
      { value: 'sedentary', label: 'Mostly sitting' },
      { value: 'light', label: 'Some walking' },
      { value: 'moderate', label: 'On my feet a lot' },
      { value: 'active', label: 'Very physically active' },
    ],
  },
  socialEatingFrequency: {
    field: 'socialEatingFrequency',
    title: 'Do you eat out or with others much?',
    subtitle: 'Helps the coach give better advice.',
    options: [
      { value: 'rarely', label: 'Rarely' },
      { value: 'weekly', label: 'About once a week' },
      { value: 'several', label: 'Several times a week' },
      { value: 'daily', label: 'Most days' },
    ],
  },
  dietaryPreference: {
    field: 'dietaryPreference',
    title: 'Any dietary preference?',
    subtitle: 'We\u2019ll tailor recipes and suggestions.',
    options: [
      { value: 'omnivore', label: 'I eat everything' },
      { value: 'vegetarian', label: 'Vegetarian' },
      { value: 'vegan', label: 'Vegan' },
      { value: 'pescatarian', label: 'Pescatarian' },
      { value: 'halal', label: 'Halal' },
      { value: 'kosher', label: 'Kosher' },
    ],
  },
  workSchedule: {
    field: 'workSchedule',
    title: 'What\u2019s your work schedule like?',
    subtitle: 'Helps us suggest the right meal timing.',
    options: [
      { value: 'regular', label: 'Regular hours' },
      { value: 'shifts', label: 'Shift work' },
      { value: 'flexible', label: 'Flexible / remote' },
    ],
  },
};

// ─── Deferred Field Setup ─────────────────────────────────

export function createDeferredFields(): DeferredField[] {
  return [
    // Day 2: refine meal timing (moved from onboarding to reduce upfront questions)
    { field: 'wakeTime', promptDay: 2, promptContext: 'morning', collected: false },
    { field: 'activityLevel', promptDay: 3, promptContext: 'morning', collected: false },
    { field: 'socialEatingFrequency', promptDay: 4, promptContext: 'after_logging', collected: false },
    { field: 'dietaryPreference', promptDay: 5, promptContext: 'morning', collected: false },
    { field: 'workSchedule', promptDay: 6, promptContext: 'morning', collected: false },
  ];
}

// ─── Day Calculation ──────────────────────────────────────

export function getDaysSinceOnboarding(profile: UserProfile): number {
  const created = new Date(profile.createdAt);
  const now = new Date();
  // Use date-only comparison to avoid timezone edge cases
  const createdDate = new Date(created.getFullYear(), created.getMonth(), created.getDate());
  const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = nowDate.getTime() - createdDate.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

// ─── Context Matching ─────────────────────────────────────

function isCorrectContext(
  context: 'morning' | 'after_logging' | 'evening',
  currentHour: number,
  hasMealsToday: boolean
): boolean {
  if (context === 'morning') return currentHour >= 6 && currentHour < 12;
  if (context === 'after_logging') return hasMealsToday;
  if (context === 'evening') return currentHour >= 17;
  return false;
}

// ─── Get Current Prompt ───────────────────────────────────

export async function getCurrentProfilePrompt(
  profile: UserProfile,
  currentHour: number,
  hasMealsToday: boolean
): Promise<ProfilePrompt | null> {
  const fields = profile.deferredFields;
  if (!fields || fields.length === 0) return null;

  const day = getDaysSinceOnboarding(profile);

  // Find first uncollected field whose day has arrived and context matches
  for (const field of fields) {
    if (field.collected) continue;
    if (day < field.promptDay) continue;
    if (!isCorrectContext(field.promptContext, currentHour, hasMealsToday)) continue;

    // Check if prompt was already shown today
    const shown = await getProfilePromptShown(field.field as string);
    if (shown) continue;

    const prompt = PROFILE_PROMPTS[field.field as string];
    if (prompt) return prompt;
  }

  return null;
}

// ─── Collect Deferred Field ───────────────────────────────

export async function collectDeferredField(
  field: keyof UserProfile,
  value: unknown
): Promise<UserProfile | null> {
  const profile = await getProfile();
  if (!profile) return null;

  // Update the field value
  const updated = { ...profile, [field]: value };

  // Mark as collected in deferredFields
  const deferredFields = (updated.deferredFields || []).map((f) =>
    f.field === field
      ? { ...f, collected: true, collectedAt: new Date().toISOString() }
      : f
  );
  updated.deferredFields = deferredFields;

  // Check if all deferred fields are now collected
  const allCollected = deferredFields.every((f) => f.collected);
  if (allCollected) {
    updated.profileCompletedAt = new Date().toISOString();
  }

  // Recalculate plan with updated profile data
  const plan = calculatePlan(updated);
  const fullProfile: UserProfile = { ...updated, ...plan };

  await saveProfile(fullProfile);
  return fullProfile;
}

// ─── Collect Timing Field (Day 2 special case) ────────────

export async function collectTimingField(
  wakeTime: string,
  firstMealTime: string
): Promise<void> {
  const profile = await getProfile();
  if (!profile) return;

  const updated = { ...profile, wakeTime, firstMealTime };

  // Mark wakeTime deferred field as collected
  const deferredFields = (updated.deferredFields || []).map((f) =>
    f.field === 'wakeTime'
      ? { ...f, collected: true, collectedAt: new Date().toISOString() }
      : f
  );
  updated.deferredFields = deferredFields;

  const allCollected = deferredFields.every((f) => f.collected);
  if (allCollected) {
    updated.profileCompletedAt = new Date().toISOString();
  }

  const plan = calculatePlan(updated);
  const fullProfile: UserProfile = { ...updated, ...plan };
  await saveProfile(fullProfile);
}

// ─── Get "Your Why" Display Text ──────────────────────────

export function getYourWhyText(yourWhy: string | undefined): string | null {
  if (!yourWhy) return null;
  const display = YOUR_WHY_DISPLAY[yourWhy as YourWhyOption];
  return display || yourWhy; // Custom text falls through as-is
}
