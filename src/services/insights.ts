/**
 * Insights Engine — Convert BehaviorPatterns to human-readable PatternInsights
 *
 * Tone rules:
 * - Observations only: "You tend to...", "On days when you...", "Interesting —"
 * - NEVER prescriptions: "You should...", "Try to...", "Stop doing..."
 *
 * Freshness rules:
 * - Same pattern insight not shown within 7 days
 * - Max 2 new insights per day
 * - Dismissed insights not repeated for 30 days
 *
 * Insight lifecycle: generated → shown → acknowledged/dismissed → cooldown
 */

import type { BehaviorPattern, BehaviorPatternType, PatternInsight, PlateauDetection } from '../types';

// ─── Constants ────────────────────────────────────────────

const INSIGHT_COOLDOWN_DAYS = 7;
const DISMISS_COOLDOWN_DAYS = 30;
const MAX_NEW_INSIGHTS_PER_DAY = 2;

// ─── Templates ────────────────────────────────────────────

/**
 * Observation templates per pattern type.
 * Each uses the pattern's description as a base, framed as a curiosity observation.
 */
const INSIGHT_TEMPLATES: Record<BehaviorPatternType, (pattern: BehaviorPattern) => string> = {
  slip_time_cluster: (p) =>
    `Interesting — ${p.description.charAt(0).toLowerCase() + p.description.slice(1)}`,

  meal_timing_drift: (p) =>
    `Your meal timing has been shifting. ${p.description}`,

  craving_time_map: (p) =>
    `Noticed something about your cravings. ${p.description}`,

  mood_food_correlation: (p) =>
    `On days when your mood dips, your eating patterns tend to shift. ${p.description}`,

  context_slip_link: (p) =>
    `Your environment seems to play a role. ${p.description}`,

  energy_meal_quality: (p) =>
    `There might be a link between your lunch and afternoon energy. ${p.description}`,

  cycle_phase_correlation: (p) =>
    `Your cycle phase seems to influence your patterns. ${p.description}`,
};

// ─── Insight Generation ───────────────────────────────────

function generateId(): string {
  return 'ins_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/**
 * Generate new insights from detected patterns, respecting freshness rules.
 *
 * @param patterns - Detected behavior patterns (from detectPatterns)
 * @param existingInsights - All previously generated insights
 * @returns Updated insights array with new insights appended
 */
export function generateInsights(
  patterns: BehaviorPattern[],
  existingInsights: PatternInsight[]
): PatternInsight[] {
  const now = new Date();
  const nowIso = now.toISOString();
  const todayStr = nowIso.split('T')[0];

  // Count how many new insights were generated today
  const todayNewCount = existingInsights.filter(
    (i) => i.generatedAt.split('T')[0] === todayStr
  ).length;

  if (todayNewCount >= MAX_NEW_INSIGHTS_PER_DAY) {
    return existingInsights;
  }

  const newInsights: PatternInsight[] = [];
  let remaining = MAX_NEW_INSIGHTS_PER_DAY - todayNewCount;

  for (const pattern of patterns) {
    if (remaining <= 0) break;

    // Check if this pattern already has a recent insight
    if (isOnCooldown(pattern.id, existingInsights, now)) continue;

    const template = INSIGHT_TEMPLATES[pattern.type];
    if (!template) continue;

    newInsights.push({
      id: generateId(),
      patternId: pattern.id,
      observationText: template(pattern),
      generatedAt: nowIso,
    });

    remaining--;
  }

  return [...existingInsights, ...newInsights];
}

/**
 * Check if a pattern's insights are on cooldown.
 */
function isOnCooldown(
  patternId: string,
  insights: PatternInsight[],
  now: Date
): boolean {
  const patternInsights = insights.filter((i) => i.patternId === patternId);
  if (patternInsights.length === 0) return false;

  // Sort by generatedAt desc
  const sorted = [...patternInsights].sort(
    (a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
  );
  const latest = sorted[0];

  // If dismissed, apply 30-day cooldown
  if (latest.dismissedAt) {
    const dismissedDate = new Date(latest.dismissedAt);
    const daysSinceDismiss = (now.getTime() - dismissedDate.getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceDismiss < DISMISS_COOLDOWN_DAYS;
  }

  // Standard 7-day cooldown from last generation
  const generatedDate = new Date(latest.generatedAt);
  const daysSinceGenerated = (now.getTime() - generatedDate.getTime()) / (1000 * 60 * 60 * 24);
  return daysSinceGenerated < INSIGHT_COOLDOWN_DAYS;
}

// ─── Insight Retrieval ────────────────────────────────────

/**
 * Get insights that are ready to show (generated but not yet shown).
 */
export function getUnshownInsights(insights: PatternInsight[]): PatternInsight[] {
  return insights.filter((i) => !i.shownAt && !i.dismissedAt);
}

/**
 * Mark an insight as shown to the user.
 */
export function markInsightShown(
  insights: PatternInsight[],
  insightId: string
): PatternInsight[] {
  return insights.map((i) =>
    i.id === insightId ? { ...i, shownAt: new Date().toISOString() } : i
  );
}

/**
 * Mark an insight as acknowledged by the user.
 */
export function markInsightAcknowledged(
  insights: PatternInsight[],
  insightId: string
): PatternInsight[] {
  return insights.map((i) =>
    i.id === insightId ? { ...i, acknowledgedAt: new Date().toISOString() } : i
  );
}

/**
 * Mark an insight as dismissed by the user. Triggers 30-day cooldown.
 */
export function markInsightDismissed(
  insights: PatternInsight[],
  insightId: string
): PatternInsight[] {
  return insights.map((i) =>
    i.id === insightId ? { ...i, dismissedAt: new Date().toISOString() } : i
  );
}

// ─── Plateau Insights ────────────────────────────────────

/**
 * Generate a plateau-specific insight if a confirmed plateau is detected.
 * Only generates for confirmed plateaus — possible plateaus are too early to surface.
 */
export function generatePlateauInsight(
  detection: PlateauDetection,
  existingInsights: PatternInsight[]
): PatternInsight | null {
  if (detection.status !== 'confirmed') return null;

  // Check cooldown — don't generate a new plateau insight within 7 days
  const plateauInsights = existingInsights.filter(
    (i) => i.observationText.includes('weight has been steady')
  );
  if (plateauInsights.length > 0) {
    const latest = plateauInsights.sort(
      (a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
    )[0];
    const daysSince =
      (Date.now() - new Date(latest.generatedAt).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince < INSIGHT_COOLDOWN_DAYS) return null;
  }

  const weeks = Math.round(detection.durationDays / 7);
  const weekLabel = weeks === 1 ? '1 week' : `${weeks} weeks`;

  return {
    id: generateId(),
    patternId: 'plateau_' + detection.startDate,
    observationText: `Your weight has been steady for about ${weekLabel}. That can mean a lot of things — and most of them are fine.`,
    generatedAt: new Date().toISOString(),
  };
}

// ─── Coach Context ────────────────────────────────────────

/**
 * Build a PATTERN OBSERVATIONS block for the coach system prompt.
 * The coach can reference these conversationally but doesn't lecture.
 */
export function buildPatternContext(
  patterns: BehaviorPattern[],
  insights: PatternInsight[]
): string {
  if (patterns.length === 0) return '';

  const shownInsights = insights.filter((i) => i.shownAt && !i.dismissedAt);

  const lines: string[] = [
    '\n\nPATTERN OBSERVATIONS (detected from user data — reference conversationally, do not lecture):',
  ];

  for (const pattern of patterns.slice(0, 3)) {
    lines.push(`- [${pattern.type}] ${pattern.description} (confidence: ${Math.round(pattern.confidence * 100)}%)`);
  }

  if (shownInsights.length > 0) {
    lines.push('');
    lines.push('Recent insights shown to user:');
    for (const insight of shownInsights.slice(-3)) {
      const acked = insight.acknowledgedAt ? ' (acknowledged)' : '';
      lines.push(`- "${insight.observationText}"${acked}`);
    }
  }

  return lines.join('\n');
}
