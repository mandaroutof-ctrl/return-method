/**
 * Lean Mass Protection Score v1
 *
 * Simple composite score (0-100):
 * - Protein adequacy (0-40): % of days hitting ≥3 palm portions
 * - Rate of loss (0-30): 30 if ≤0.5kg/week, sliding to 0 at ≥1.5kg/week
 * - Meal consistency (0-30): % of days with 3+ logged meals
 *
 * Ratings:
 * - 80-100: "excellent"
 * - 60-79: "good"
 * - 40-59: "attention"
 * - 0-39: "concern"
 */

import type { DailyLog, UserProfile, LeanMassScore } from '../types';
import { calculateRateOfLoss } from './rate-of-loss';

const PROTEIN_MAX = 40;
const RATE_MAX = 30;
const MEAL_MAX = 30;

const PROTEIN_MIN_PALMS = 3;
const MEALS_MIN_PER_DAY = 3;

export function calculateLeanMassScore(
  dailyLogs: DailyLog[],
  profile: UserProfile,
  weightEntries: Array<{ date: string; weight: number }>,
  windowDays: number = 14
): LeanMassScore {
  if (dailyLogs.length === 0) {
    return {
      score: 0,
      components: { proteinAdequacy: 0, rateOfLoss: 0, mealConsistency: 0 },
      rating: 'concern',
      description: 'Not enough data to calculate your lean mass score. Keep logging to see this.',
    };
  }

  // Use only the most recent windowDays of logs
  const sorted = [...dailyLogs].sort((a, b) => b.date.localeCompare(a.date));
  const windowLogs = sorted.slice(0, windowDays);

  // Protein adequacy (0-40)
  const daysHittingProtein = windowLogs.filter((l) => l.proteinPalms >= PROTEIN_MIN_PALMS).length;
  const proteinRatio = daysHittingProtein / windowLogs.length;
  const proteinAdequacy = Math.round(proteinRatio * PROTEIN_MAX);

  // Rate of loss (0-30)
  let rateOfLoss: number;
  if (weightEntries.length < 2) {
    rateOfLoss = RATE_MAX; // No penalty if no weight data
  } else {
    const { weeklyRate } = calculateRateOfLoss(weightEntries);
    // 30 points at ≤0.5kg/week, 0 at ≥1.5kg/week, linear slide between
    if (weeklyRate <= 0.5) {
      rateOfLoss = RATE_MAX;
    } else if (weeklyRate >= 1.5) {
      rateOfLoss = 0;
    } else {
      rateOfLoss = Math.round(RATE_MAX * (1 - (weeklyRate - 0.5) / 1.0));
    }
  }

  // Meal consistency (0-30)
  const daysWithMeals = windowLogs.filter((l) => l.meals.length >= MEALS_MIN_PER_DAY).length;
  const mealRatio = daysWithMeals / windowLogs.length;
  const mealConsistency = Math.round(mealRatio * MEAL_MAX);

  const score = proteinAdequacy + rateOfLoss + mealConsistency;

  let rating: LeanMassScore['rating'];
  let description: string;

  if (score >= 80) {
    rating = 'excellent';
    description = 'Your lean mass protection looks strong';
  } else if (score >= 60) {
    rating = 'good';
    description = "You're doing well at protecting lean mass";
  } else if (score >= 40) {
    rating = 'attention';
    description = 'Your lean mass score could use some attention — protein and consistency help';
  } else {
    rating = 'concern';
    description = 'Consider increasing protein and slowing your rate of loss';
  }

  return {
    score,
    components: {
      proteinAdequacy,
      rateOfLoss,
      mealConsistency,
    },
    rating,
    description,
  };
}
