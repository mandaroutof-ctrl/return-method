/**
 * Weekly Report Service — Generate weekly summaries with wins and focus areas
 *
 * Reports are observation-first, celebration-focused.
 * "3 wins + 1 focus" format — always lead with positives.
 * Focus area uses observation-only tone: "something to notice" not "something to fix."
 */

import type {
  DailyLog,
  UserProfile,
  WeeklyReport,
  BehaviorPattern,
  PatternInsight,
  PlateauStatus,
} from '../types';

// ─── Weight Trend ───────────────────────────────────────

export function calculateWeightTrend(
  entries: Array<{ date: string; weight: number }>
): 'down' | 'stable' | 'up' | 'insufficient_data' {
  if (entries.length < 2) return 'insufficient_data';

  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const first = sorted[0].weight;
  const last = sorted[sorted.length - 1].weight;
  const change = last - first;

  if (change < -0.2) return 'down';
  if (change > 0.2) return 'up';
  return 'stable';
}

// ─── Win Detection ──────────────────────────────────────

export function detectWins(
  dailyLogs: DailyLog[],
  profile: UserProfile,
  previousReport?: WeeklyReport
): string[] {
  const candidates: Array<{ text: string; priority: number }> = [];

  if (dailyLogs.length === 0) return [];

  // Perfect logging week
  if (dailyLogs.length === 7) {
    candidates.push({ text: 'Logged meals every day this week', priority: 3 });
  } else if (dailyLogs.length >= 5) {
    candidates.push({ text: `Logged meals ${dailyLogs.length} out of 7 days`, priority: 1 });
  }

  // Protein consistency
  const daysHittingProtein = dailyLogs.filter((l) => l.proteinPalms >= 3).length;
  const proteinRatio = daysHittingProtein / dailyLogs.length;
  if (proteinRatio > 0.7) {
    candidates.push({
      text: `Hit your protein target ${daysHittingProtein} out of ${dailyLogs.length} days`,
      priority: 2,
    });
  }

  // Points adherence
  const budgetCeiling = profile.pointsBudget * 1.1;
  const daysOnBudget = dailyLogs.filter((l) => l.pointsConsumed <= budgetCeiling).length;
  const budgetRatio = daysOnBudget / dailyLogs.length;
  if (budgetRatio > 0.8) {
    candidates.push({
      text: 'Stayed within your points budget most days',
      priority: 2,
    });
  }

  // Vegetable intake
  const totalVeg = dailyLogs.reduce((sum, l) => sum + l.vegetableFists, 0);
  if (totalVeg > 10) {
    candidates.push({
      text: 'Ate vegetables with most meals',
      priority: 1,
    });
  }

  // Returned to structure after slip
  const returnedDays = dailyLogs.filter((l) => l.returnedToStructure);
  if (returnedDays.length > 0) {
    candidates.push({
      text: 'Returned to structure after a slip — that is the method working',
      priority: 3,
    });
  }

  // Water
  const totalWater = dailyLogs.reduce((sum, l) => sum + l.waterGlasses, 0);
  if (totalWater >= 42) { // 6+ glasses per day average
    candidates.push({
      text: 'Stayed well hydrated throughout the week',
      priority: 1,
    });
  }

  // Sort by priority descending, take top 3
  return candidates
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 3)
    .map((c) => c.text);
}

// ─── Focus Determination ────────────────────────────────

export function determineFocus(
  patterns: BehaviorPattern[],
  insights: PatternInsight[]
): string | null {
  // Use most recent unacknowledged insight
  const unacknowledged = insights
    .filter((i) => !i.acknowledgedAt && !i.dismissedAt)
    .sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime());

  if (unacknowledged.length > 0) {
    return unacknowledged[0].observationText;
  }

  // Fall back to highest-confidence pattern description
  if (patterns.length > 0) {
    const sorted = [...patterns].sort((a, b) => b.confidence - a.confidence);
    return sorted[0].description;
  }

  return null;
}

// ─── Report Generation ──────────────────────────────────

export function generateWeeklyReport(
  weekStartDate: string,
  weekEndDate: string,
  dailyLogs: DailyLog[],
  weightEntries: Array<{ date: string; weight: number }>,
  profile: UserProfile,
  patterns: BehaviorPattern[],
  insights: PatternInsight[],
  plateauStatus: PlateauStatus = 'none'
): WeeklyReport {
  // Filter to this week's data
  const weekLogs = dailyLogs.filter(
    (l) => l.date >= weekStartDate && l.date <= weekEndDate
  );
  const weekWeights = weightEntries.filter(
    (e) => e.date >= weekStartDate && e.date <= weekEndDate
  );

  // Weight
  const weightTrend = calculateWeightTrend(weekWeights);
  const sortedWeights = [...weekWeights].sort((a, b) => a.date.localeCompare(b.date));
  const weightStart = sortedWeights.length > 0 ? sortedWeights[0].weight : undefined;
  const weightEnd = sortedWeights.length > 0 ? sortedWeights[sortedWeights.length - 1].weight : undefined;
  const weightChange =
    weightStart !== undefined && weightEnd !== undefined
      ? Math.round((weightEnd - weightStart) * 100) / 100
      : undefined;

  // Adherence
  const budgetCeiling = profile.pointsBudget * 1.1;
  const daysOnBudget = weekLogs.filter((l) => l.pointsConsumed <= budgetCeiling).length;
  const pointsAdherence = weekLogs.length > 0
    ? Math.round((daysOnBudget / weekLogs.length) * 100) / 100
    : 0;

  const daysHittingProtein = weekLogs.filter((l) => l.proteinPalms >= 3).length;
  const proteinConsistency = weekLogs.length > 0
    ? Math.round((daysHittingProtein / weekLogs.length) * 100) / 100
    : 0;

  const vegetableServings = weekLogs.reduce((sum, l) => sum + l.vegetableFists, 0);
  const waterGlasses = weekLogs.reduce((sum, l) => sum + l.waterGlasses, 0);

  // Stability
  const logsWithStability = weekLogs.filter((l) => l.stabilityScores);
  const stabilityTrend = logsWithStability.length > 0
    ? {
        weight: Math.round(
          logsWithStability.reduce((s, l) => s + l.stabilityScores!.weight, 0) / logsWithStability.length * 10
        ) / 10,
        energy: Math.round(
          logsWithStability.reduce((s, l) => s + l.stabilityScores!.energy, 0) / logsWithStability.length * 10
        ) / 10,
        appetite: Math.round(
          logsWithStability.reduce((s, l) => s + l.stabilityScores!.appetite, 0) / logsWithStability.length * 10
        ) / 10,
        emotionalCalm: Math.round(
          logsWithStability.reduce((s, l) => s + l.stabilityScores!.emotionalCalm, 0) / logsWithStability.length * 10
        ) / 10,
      }
    : null;

  // Behavioral
  const topInsight = insights.length > 0
    ? insights
        .filter((i) => i.shownAt && !i.dismissedAt)
        .sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime())[0]
        ?.observationText
    : undefined;

  // Wins + Focus
  const wins = detectWins(weekLogs, profile);
  const focus = determineFocus(patterns, insights);

  return {
    weekStartDate,
    weekEndDate,
    generatedAt: new Date().toISOString(),
    weightTrend,
    weightStart,
    weightEnd,
    weightChange,
    pointsAdherence,
    proteinConsistency,
    loggingDays: weekLogs.length,
    vegetableServings,
    waterGlasses,
    stabilityTrend,
    topInsight,
    plateauStatus,
    wins,
    focus,
  };
}
