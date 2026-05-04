/**
 * Plateau Detection — Monitor weight trends and detect stalls
 *
 * Detection thresholds:
 * - Possible: ≤0.3kg variance over 10+ days
 * - Confirmed: ≤0.2kg variance over 14+ days with ≥70% logging consistency
 *
 * Protocol recommendations are observation-first, never prescriptive.
 * Tone: "Your weight has been steady..." not "You need to change..."
 */

import type {
  DailyLog,
  UserProfile,
  EMAResponse,
  PlateauDetection,
  PlateauDiagnostics,
  PlateauProtocol,
  PlateauRecommendation,
  PlateauStatus,
} from '../types';

// ─── Constants ──────────────────────────────────────────

const MIN_ENTRIES = 5;
const POSSIBLE_MIN_DAYS = 10;
const POSSIBLE_MAX_VARIANCE = 0.3;
const CONFIRMED_MIN_DAYS = 14;
const CONFIRMED_MAX_VARIANCE = 0.2;
const MIN_LOGGING_CONSISTENCY = 0.7;
const POINTS_ADHERENCE_MARGIN = 0.1; // 10% margin above budget still counts
const PROTEIN_ADEQUATE_PALMS = 3;
const STRESS_THRESHOLD = 6;

// ─── Weight Variance ────────────────────────────────────

export function calculateWeightVariance(
  entries: Array<{ date: string; weight: number }>,
  windowDays: number
): { min: number; max: number; change: number; stdDev: number } {
  if (entries.length === 0) {
    return { min: 0, max: 0, change: 0, stdDev: 0 };
  }

  // Sort by date descending, take the last windowDays entries
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const window = sorted.slice(0, windowDays);

  const weights = window.map((e) => e.weight);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const change = Math.round((max - min) * 100) / 100;

  // Standard deviation
  const mean = weights.reduce((a, b) => a + b, 0) / weights.length;
  const variance = weights.reduce((sum, w) => sum + (w - mean) ** 2, 0) / weights.length;
  const stdDev = Math.round(Math.sqrt(variance) * 100) / 100;

  return { min, max, change, stdDev };
}

// ─── Diagnostics ────────────────────────────────────────

export function buildDiagnostics(
  dailyLogs: DailyLog[],
  profile: UserProfile,
  emaResponses?: EMAResponse[]
): PlateauDiagnostics {
  if (dailyLogs.length === 0) {
    return {
      pointsAdherence: 0,
      proteinAdequacy: 0,
      loggingConsistency: 0,
    };
  }

  // Points adherence: fraction of days within budget (+10% margin)
  const budgetCeiling = profile.pointsBudget * (1 + POINTS_ADHERENCE_MARGIN);
  const daysOnTarget = dailyLogs.filter((l) => l.pointsConsumed <= budgetCeiling).length;
  const pointsAdherence = Math.round((daysOnTarget / dailyLogs.length) * 100) / 100;

  // Protein adequacy: fraction of days with ≥3 palm portions
  const daysWithProtein = dailyLogs.filter((l) => l.proteinPalms >= PROTEIN_ADEQUATE_PALMS).length;
  const proteinAdequacy = Math.round((daysWithProtein / dailyLogs.length) * 100) / 100;

  // Logging consistency: fraction of days with at least 1 meal logged
  const daysWithMeals = dailyLogs.filter((l) => l.meals.length > 0).length;
  const loggingConsistency = Math.round((daysWithMeals / dailyLogs.length) * 100) / 100;

  // Sleep/stress from EMA
  let sleepStress: 'ok' | 'flagged' | undefined;
  if (emaResponses && emaResponses.length > 0) {
    const nonDismissed = emaResponses.filter((r) => !r.dismissed);
    if (nonDismissed.length > 0) {
      const avgStress =
        nonDismissed.reduce((sum, r) => sum + r.stress, 0) / nonDismissed.length;
      sleepStress = avgStress >= STRESS_THRESHOLD ? 'flagged' : 'ok';
    }
  }

  return {
    pointsAdherence,
    proteinAdequacy,
    loggingConsistency,
    sleepStress,
  };
}

// ─── Plateau Detection ──────────────────────────────────

export function detectPlateau(
  weightEntries: Array<{ date: string; weight: number }>,
  dailyLogs: DailyLog[],
  profile: UserProfile,
  emaResponses?: EMAResponse[]
): PlateauDetection {
  const noneResult: PlateauDetection = {
    status: 'none',
    startDate: '',
    durationDays: 0,
    weightRange: { min: 0, max: 0, change: 0 },
    diagnostics: buildDiagnostics(dailyLogs, profile, emaResponses),
    detectedAt: new Date().toISOString(),
  };

  if (weightEntries.length < MIN_ENTRIES) {
    return noneResult;
  }

  // Sort by date ascending
  const sorted = [...weightEntries].sort((a, b) => a.date.localeCompare(b.date));

  // Calculate unique dates span
  const uniqueDates = [...new Set(sorted.map((e) => e.date))];
  if (uniqueDates.length < 2) {
    return noneResult;
  }

  const firstDate = new Date(uniqueDates[0] + 'T12:00:00Z');
  const lastDate = new Date(uniqueDates[uniqueDates.length - 1] + 'T12:00:00Z');
  const spanDays = Math.round((lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24));

  if (spanDays < POSSIBLE_MIN_DAYS) {
    return noneResult;
  }

  // Calculate variance over the full window
  const variance = calculateWeightVariance(sorted, sorted.length);

  // Logging consistency must be relative to the span, not just the logs provided
  const logsInSpan = dailyLogs.filter(
    (l) => l.date >= uniqueDates[0] && l.date <= uniqueDates[uniqueDates.length - 1]
  );
  const spanLoggingConsistency = spanDays > 0 ? logsInSpan.length / spanDays : 0;

  const diagnostics = buildDiagnostics(dailyLogs, profile, emaResponses);

  // Check for consistent drop (not a plateau)
  // If the earliest weights are consistently higher than latest, weight is trending down
  const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
  const secondHalf = sorted.slice(Math.floor(sorted.length / 2));
  const firstHalfAvg = firstHalf.reduce((s, e) => s + e.weight, 0) / firstHalf.length;
  const secondHalfAvg = secondHalf.reduce((s, e) => s + e.weight, 0) / secondHalf.length;
  const trendDifference = firstHalfAvg - secondHalfAvg;

  // If losing more than 0.3kg between halves, not a plateau
  if (trendDifference > 0.3) {
    return noneResult;
  }

  // Determine plateau status
  let status: PlateauStatus = 'none';

  if (
    spanDays >= CONFIRMED_MIN_DAYS &&
    variance.change <= CONFIRMED_MAX_VARIANCE &&
    spanLoggingConsistency >= MIN_LOGGING_CONSISTENCY
  ) {
    status = 'confirmed';
  } else if (
    spanDays >= POSSIBLE_MIN_DAYS &&
    variance.change <= POSSIBLE_MAX_VARIANCE &&
    spanLoggingConsistency >= MIN_LOGGING_CONSISTENCY
  ) {
    status = 'possible';
  }

  if (status === 'none') {
    return noneResult;
  }

  return {
    status,
    startDate: uniqueDates[0],
    durationDays: spanDays,
    weightRange: variance,
    diagnostics,
    detectedAt: new Date().toISOString(),
  };
}

// ─── Protocol Recommendations ───────────────────────────

export function getPlateauRecommendations(
  detection: PlateauDetection,
  profile: UserProfile
): PlateauRecommendation[] {
  if (detection.status !== 'confirmed' && detection.status !== 'possible') {
    return [];
  }

  const { diagnostics, weightRange } = detection;
  const recommendations: PlateauRecommendation[] = [];

  // Check if near target weight — celebrate maintenance
  const midWeight = (weightRange.min + weightRange.max) / 2;
  const distanceToTarget = Math.abs(midWeight - profile.targetWeight);

  if (distanceToTarget <= 2) {
    recommendations.push({
      protocol: 'celebrate_maintenance',
      title: 'You might already be there',
      description:
        "Your weight has been steady near your target. This could be your body finding its rhythm. That's worth celebrating.",
      durationDays: 0,
    });
    return recommendations;
  }

  // Low points adherence → timing shift (they need to follow the plan more consistently first)
  if (diagnostics.pointsAdherence < 0.7) {
    recommendations.push({
      protocol: 'timing_shift',
      title: 'Revisit your meal timing',
      description:
        'Your points have been above budget on many days. Before changing anything else, tightening your meal timing window might help your rhythm.',
      durationDays: 14,
    });
    return recommendations;
  }

  // Low protein → protein increase
  if (diagnostics.proteinAdequacy < 0.6) {
    recommendations.push({
      protocol: 'protein_increase',
      title: 'Protein might be the key',
      description:
        'Your protein intake has been below target on many days. Increasing protein can improve satiety and support your metabolism.',
      durationDays: 14,
      adjustments: {
        proteinTargetG: Math.round(profile.proteinTargetG * 1.15),
      },
    });
    return recommendations;
  }

  // Good adherence + good protein → diet break
  recommendations.push({
    protocol: 'diet_break',
    title: 'A strategic pause might help',
    description:
      "Your adherence has been solid. Sometimes a brief period at maintenance calories lets your metabolism recalibrate. It's not giving up — it's strategy.",
    durationDays: 7,
    adjustments: {
      pointsBudget: Math.round(profile.pointsBudget * 1.2),
    },
  });

  return recommendations;
}
