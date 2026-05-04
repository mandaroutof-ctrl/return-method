/**
 * Rate of Loss — Monitor weight loss speed and alert on rapid loss
 *
 * Uses exponential moving average to smooth daily fluctuations.
 * Alert when losing >1kg/week for 2+ consecutive weeks.
 *
 * Tone: "You're losing weight quite quickly..." — information, not alarm.
 */

import type { RateOfLoss } from '../types';

const RAPID_THRESHOLD_KG_PER_WEEK = 1.0;
const ALERT_CONSECUTIVE_WEEKS = 2;

/**
 * Calculate rate of weight loss from a series of weight entries.
 *
 * @param weightEntries - Array of { date, weight } sorted or unsorted
 * @param windowWeeks - Number of weeks to analyze (default 4)
 */
export function calculateRateOfLoss(
  weightEntries: Array<{ date: string; weight: number }>,
  windowWeeks: number = 4
): RateOfLoss {
  if (weightEntries.length < 2) {
    return {
      weeklyRate: 0,
      isRapid: false,
      consecutiveRapidWeeks: 0,
      shouldAlert: false,
      message: null,
    };
  }

  const sorted = [...weightEntries].sort((a, b) => a.date.localeCompare(b.date));

  // Apply exponential moving average to smooth daily noise (alpha=0.5 for moderate smoothing)
  const smoothed = exponentialSmooth(sorted.map((e) => e.weight), 0.5);
  const smoothedEntries = sorted.map((e, i) => ({ ...e, weight: smoothed[i] }));

  // Calculate weekly rates for each week in the window
  const weeklyRates: number[] = [];
  const totalDays = daysBetween(smoothedEntries[0].date, smoothedEntries[smoothedEntries.length - 1].date);

  if (totalDays < 7) {
    // Not enough data for weekly analysis
    const overallRate = (smoothedEntries[0].weight - smoothedEntries[smoothedEntries.length - 1].weight) / (totalDays / 7);
    return {
      weeklyRate: Math.round(Math.max(overallRate, 0) * 100) / 100,
      isRapid: false,
      consecutiveRapidWeeks: 0,
      shouldAlert: false,
      message: null,
    };
  }

  // Break into week segments using date-based lookup
  const weeks = Math.floor(totalDays / 7);
  for (let w = 0; w < weeks && w < windowWeeks; w++) {
    const dayStart = w * 7;
    const dayEnd = (w + 1) * 7;

    // Find entries closest to these day offsets
    const startEntry = findEntryNearDay(smoothedEntries, smoothedEntries[0].date, dayStart);
    const endEntry = findEntryNearDay(smoothedEntries, smoothedEntries[0].date, dayEnd);

    if (startEntry && endEntry) {
      const weekLoss = startEntry.weight - endEntry.weight;
      weeklyRates.push(Math.max(weekLoss, 0)); // Only count loss, not gain
    }
  }

  if (weeklyRates.length === 0) {
    return {
      weeklyRate: 0,
      isRapid: false,
      consecutiveRapidWeeks: 0,
      shouldAlert: false,
      message: null,
    };
  }

  // Overall weekly rate (average)
  const avgRate = weeklyRates.reduce((s, r) => s + r, 0) / weeklyRates.length;
  const weeklyRate = Math.round(avgRate * 100) / 100;

  // Count consecutive rapid weeks (from most recent)
  let consecutiveRapid = 0;
  for (let i = weeklyRates.length - 1; i >= 0; i--) {
    if (weeklyRates[i] >= RAPID_THRESHOLD_KG_PER_WEEK) {
      consecutiveRapid++;
    } else {
      break;
    }
  }

  const isRapid = weeklyRate >= RAPID_THRESHOLD_KG_PER_WEEK;
  const shouldAlert = consecutiveRapid >= ALERT_CONSECUTIVE_WEEKS;

  const message = shouldAlert
    ? `You're losing weight quite quickly — around ${weeklyRate}kg per week. Rapid loss can include muscle alongside fat. You might consider increasing your protein or easing your deficit slightly.`
    : null;

  return {
    weeklyRate,
    isRapid,
    consecutiveRapidWeeks: consecutiveRapid,
    shouldAlert,
    message,
  };
}

// ─── Helpers ────────────────────────────────────────────

function exponentialSmooth(values: number[], alpha: number): number[] {
  if (values.length === 0) return [];
  const result = [values[0]];
  for (let i = 1; i < values.length; i++) {
    result.push(alpha * values[i] + (1 - alpha) * result[i - 1]);
  }
  return result;
}

function findEntryNearDay(
  entries: Array<{ date: string; weight: number }>,
  startDate: string,
  dayOffset: number
): { date: string; weight: number } | null {
  const target = new Date(startDate + 'T12:00:00Z');
  target.setDate(target.getDate() + dayOffset);
  const targetTime = target.getTime();

  let closest: { date: string; weight: number } | null = null;
  let minDiff = Infinity;

  for (const entry of entries) {
    const entryTime = new Date(entry.date + 'T12:00:00Z').getTime();
    const diff = Math.abs(entryTime - targetTime);
    if (diff < minDiff) {
      minDiff = diff;
      closest = entry;
    }
  }

  return closest;
}

function daysBetween(dateA: string, dateB: string): number {
  const a = new Date(dateA + 'T12:00:00Z');
  const b = new Date(dateB + 'T12:00:00Z');
  return Math.round(Math.abs(b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}
