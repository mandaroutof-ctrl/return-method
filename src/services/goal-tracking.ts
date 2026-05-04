/**
 * Goal Tracking — Detect when user has reached their target weight
 *
 * Transitions:
 * - Set new target
 * - Enter maintenance rhythm
 * - Focus on body composition
 *
 * Tone: calm celebration, not confetti. "You're within 1kg of your target. Amazing."
 */

import type { GoalStatus, GoalTransition } from '../types';

const WITHIN_RANGE_KG = 1;

/**
 * Check whether the user has achieved or is close to their goal.
 */
export function checkGoalStatus(
  currentWeight: number,
  targetWeight: number
): GoalStatus {
  const difference = Math.round((currentWeight - targetWeight) * 100) / 100;
  const achieved = currentWeight <= targetWeight;
  const withinRange = Math.abs(difference) <= WITHIN_RANGE_KG;

  return {
    achieved,
    withinRange,
    currentWeight,
    targetWeight,
    difference: Math.abs(difference),
    achievedDate: achieved ? new Date().toISOString().split('T')[0] : undefined,
  };
}

/**
 * Get available transition options when goal is achieved or within range.
 */
export function getTransitionOptions(status: GoalStatus): GoalTransition[] {
  if (!status.withinRange && !status.achieved) return [];
  return ['new_target', 'maintenance', 'body_composition'];
}
