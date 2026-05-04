/**
 * Notification Content Templates — Curiosity-framed messages per pattern type
 *
 * Tone rules (same as insights):
 * - Observations only: "Noticed something...", "Interesting —"
 * - NEVER prescriptive: "You should...", "Try to...", "Stop doing..."
 *
 * PHI safety: Notification content NEVER contains specific mood/stress/hunger numbers.
 * Uses generic descriptors only ("your Mondays", "around 4 PM").
 */

import type { BehaviorPatternType, UserProfile, DailyLog } from '../types';

// ─── Prescriptive Word Blocklist ─────────────────────────
// Exported for test validation — no template output should contain these
export const PRESCRIPTIVE_WORDS = [
  'should',
  'must',
  "don't",
  'stop',
  'avoid',
  'try',
  'need to',
] as const;

// ─── Types ────────────────────────────────────────────────

export interface NotificationContent {
  title: string;
  body: string;
}

export interface PatternAlertContext {
  dayName?: string;
  timeLabel?: string;
  contextLabel?: string;
}

// ─── Pattern Alert Templates ─────────────────────────────

const PATTERN_ALERT_TEMPLATES: Record<
  BehaviorPatternType,
  (context: PatternAlertContext) => NotificationContent
> = {
  slip_time_cluster: (ctx) => ({
    title: 'Noticed something about your week',
    body: ctx.dayName
      ? `Noticed something about your ${ctx.dayName}s around ${ctx.timeLabel || 'this time'}...`
      : 'A pattern in your weekly rhythm. Worth noticing.',
  }),

  meal_timing_drift: () => ({
    title: 'Your rhythm today',
    body: 'Your meal timing has been shifting lately. Just something to notice.',
  }),

  craving_time_map: (ctx) => ({
    title: 'A pattern in your day',
    body: ctx.timeLabel
      ? `Your cravings tend to show up around ${ctx.timeLabel}. Interesting, right?`
      : 'There is a pattern to when your cravings appear.',
  }),

  mood_food_correlation: () => ({
    title: 'Something about today',
    body: 'On days like this, your eating tends to shift. Just worth noticing.',
  }),

  context_slip_link: (ctx) => ({
    title: 'A gentle heads-up',
    body: ctx.contextLabel
      ? `When you are ${ctx.contextLabel}, things tend to go differently. Just a notice.`
      : 'Your environment seems to play a role in your patterns.',
  }),

  energy_meal_quality: () => ({
    title: 'About your afternoon',
    body: 'Your afternoon energy might dip today. Protein at lunch tends to help with that.',
  }),

  cycle_phase_correlation: () => ({
    title: 'About your cycle',
    body: 'Your eating patterns tend to shift during this phase. Completely normal.',
  }),
};

/**
 * Get a pattern alert notification template.
 */
export function getPatternAlertTemplate(
  patternType: BehaviorPatternType,
  context: PatternAlertContext = {}
): NotificationContent {
  const template = PATTERN_ALERT_TEMPLATES[patternType];
  return template(context);
}

// ─── Morning Briefing Templates ──────────────────────────

/**
 * Generate morning briefing notification content.
 * Never contains PHI — uses only aggregate counts.
 */
export function getMorningBriefingTemplate(
  profile: UserProfile,
  yesterdayLog: DailyLog | null
): NotificationContent {
  const name = profile.firstName || 'Hey';

  if (!yesterdayLog) {
    return {
      title: `${name}, new day`,
      body: 'No data from yesterday. Fresh start today.',
    };
  }

  const points = yesterdayLog.pointsConsumed;
  const protein = yesterdayLog.proteinPalms;
  const highlight = yesterdayLog.slipped
    ? 'You returned. That matters.'
    : yesterdayLog.returnedToStructure
      ? 'You got back on track yesterday.'
      : 'Solid day yesterday.';

  return {
    title: `${name}, yesterday`,
    body: `${points} points, ${protein} palms protein. ${highlight}`,
  };
}

// ─── Evening Reflection ──────────────────────────────────

/**
 * Generate evening reflection notification content.
 */
export function getEveningReflectionTemplate(): NotificationContent {
  return {
    title: 'Quick check-in',
    body: 'How did today feel? Quick check-in inside.',
  };
}
