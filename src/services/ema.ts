import type { UserProfile, EMASchedule, EMAPromptSlot, EMAResponse } from '../types';
import { getDaysSinceOnboarding } from './progressive-profile';
import { getEMAResponses, getEMAResponsesForRange } from './storage';

// ─── Constants ────────────────────────────────────────────

const BASELINE_DAYS = 21;
const MIN_GAP_MINUTES = 30;
const MIN_SUFFICIENT_DAYS = 14;
const MIN_RESPONSES_PER_DAY = 3;
const LOW_ENGAGEMENT_THRESHOLD = 0.6;

// ─── Helpers ──────────────────────────────────────────────

function parseHHMM(time: string): number {
  const [h] = time.split(':').map(Number);
  return h;
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// ─── Schedule Creation ────────────────────────────────────

/**
 * Create default EMA schedule from user profile.
 * 5 slots: morning (wake+1hr), mid-morning (wake+3hr),
 * afternoon (14:00), craving window (16:00), evening (dinnerCutoff - 1hr).
 */
export function createDefaultSchedule(profile: UserProfile): EMASchedule {
  const wakeHour = parseHHMM(profile.wakeTime);
  const dinnerCutoffHour = parseHHMM(profile.dinnerCutoffTime);

  const slots: EMAPromptSlot[] = [
    {
      id: 'morning',
      label: 'Morning',
      defaultHour: Math.min(wakeHour + 1, 23),
      enabled: true,
    },
    {
      id: 'mid_morning',
      label: 'Mid-morning',
      defaultHour: Math.min(wakeHour + 3, 23),
      enabled: true,
    },
    {
      id: 'afternoon',
      label: 'Afternoon',
      defaultHour: 14,
      enabled: true,
    },
    {
      id: 'craving_window',
      label: 'Evening',
      defaultHour: 16,
      enabled: true,
    },
    {
      id: 'night',
      label: 'Night',
      defaultHour: Math.max(dinnerCutoffHour - 1, 0),
      enabled: true,
    },
  ];

  return {
    slots,
    frequency: 5,
    lastModified: new Date().toISOString(),
  };
}

// ─── Prompt Scheduling ────────────────────────────────────

/**
 * Returns the next due EMA prompt slot, or null if no prompt is due.
 *
 * Rules:
 * - No prompts during sleep hours
 * - No prompts within 30min of last response
 * - Skip slots whose hour has passed
 * - During baseline: use all enabled slots
 * - After baseline: use frequency setting (3 or 5)
 */
export function getCurrentEMAPrompt(
  profile: UserProfile,
  currentHour: number,
  todayResponses: EMAResponse[],
  schedule?: EMASchedule
): EMAPromptSlot | null {
  const wakeHour = parseHHMM(profile.wakeTime);
  const sleepHour = parseHHMM(profile.sleepTime);

  // No prompts during sleep hours
  if (isSleepHour(currentHour, wakeHour, sleepHour)) {
    return null;
  }

  // No prompts within 30min of last response
  if (todayResponses.length > 0) {
    const lastResponse = todayResponses[todayResponses.length - 1];
    const lastTime = new Date(lastResponse.timestamp);
    const now = new Date();
    const diffMin = (now.getTime() - lastTime.getTime()) / (1000 * 60);
    if (diffMin < MIN_GAP_MINUTES) {
      return null;
    }
  }

  const effectiveSchedule = schedule || createDefaultSchedule(profile);
  const inBaseline = !isBaselineComplete(profile);

  // Determine which slots to use based on frequency
  let activeSlots = effectiveSchedule.slots.filter((s) => s.enabled);
  if (!inBaseline && effectiveSchedule.frequency === 3) {
    // Use first 3 slots only (morning, afternoon, evening)
    activeSlots = activeSlots.filter((s) =>
      ['morning', 'afternoon', 'night'].includes(s.id)
    );
  }

  // Already-answered slot IDs today
  const answeredHours = new Set(
    todayResponses.map((r) => new Date(r.timestamp).getHours())
  );

  // Find the next due slot
  for (const slot of activeSlots) {
    // Skip slots whose hour has passed
    if (slot.defaultHour < currentHour) continue;
    // Skip slots in the current hour if already answered this hour
    if (answeredHours.has(slot.defaultHour)) continue;
    // Only return if we're in the slot's window (current hour matches)
    if (slot.defaultHour === currentHour) {
      return slot;
    }
  }

  return null;
}

function isSleepHour(current: number, wake: number, sleep: number): boolean {
  // Handle overnight sleep (e.g., sleep=23, wake=7)
  if (sleep > wake) {
    // Normal: wake=7, sleep=23 → sleep hours are [23, 24) and [0, 7)
    return current >= sleep || current < wake;
  }
  // Unusual: wake=10, sleep=2 → sleep hours are [2, 10)
  return current >= sleep && current < wake;
}

// ─── Baseline Tracking ────────────────────────────────────

/**
 * Returns the number of baseline days remaining (0 if complete).
 */
export function getBaselineDaysRemaining(profile: UserProfile): number {
  const days = getDaysSinceOnboarding(profile);
  return Math.max(BASELINE_DAYS - days, 0);
}

/**
 * Whether the 21-day baseline period is complete.
 */
export function isBaselineComplete(profile: UserProfile): boolean {
  return getDaysSinceOnboarding(profile) >= BASELINE_DAYS;
}

// ─── Data Sufficiency ─────────────────────────────────────

export interface DataSufficiency {
  totalDays: number;
  daysWithData: number;
  responsesPerDay: number;
  sufficient: boolean;
}

/**
 * Check if enough EMA data has been collected during baseline.
 * sufficient = daysWithData >= 14 AND average responsesPerDay >= 3
 */
export async function getDataSufficiency(
  profile: UserProfile
): Promise<DataSufficiency> {
  const now = new Date();
  const start = new Date(profile.createdAt);
  const totalDays = Math.min(getDaysSinceOnboarding(profile), BASELINE_DAYS);

  const startDate = formatDate(start);
  const endDate = formatDate(now);
  const allResponses = await getEMAResponsesForRange(startDate, endDate);

  // Group by date
  const byDate = new Map<string, number>();
  for (const r of allResponses) {
    if (r.dismissed) continue;
    const date = r.timestamp.split('T')[0];
    byDate.set(date, (byDate.get(date) || 0) + 1);
  }

  const daysWithData = byDate.size;
  const totalResponses = Array.from(byDate.values()).reduce((a, b) => a + b, 0);
  const responsesPerDay = daysWithData > 0 ? totalResponses / daysWithData : 0;

  return {
    totalDays,
    daysWithData,
    responsesPerDay: Math.round(responsesPerDay * 10) / 10,
    sufficient: daysWithData >= MIN_SUFFICIENT_DAYS && responsesPerDay >= MIN_RESPONSES_PER_DAY,
  };
}

// ─── Engagement Rate ──────────────────────────────────────

/**
 * Calculate engagement rate over the last 7 days.
 * (total non-dismissed responses) / (total slots offered).
 * Used for adaptive frequency: if < 0.6 after baseline, suggest reducing to 3x.
 */
export async function getEngagementRate(
  profile: UserProfile,
  schedule?: EMASchedule
): Promise<number> {
  const effectiveSchedule = schedule || createDefaultSchedule(profile);
  const slotsPerDay = effectiveSchedule.slots.filter((s) => s.enabled).length;

  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const startDate = formatDate(sevenDaysAgo);
  const endDate = formatDate(now);
  const allResponses = await getEMAResponsesForRange(startDate, endDate);

  const totalResponses = allResponses.filter((r) => !r.dismissed).length;
  const totalOffered = slotsPerDay * 7;

  if (totalOffered === 0) return 0;
  return totalResponses / totalOffered;
}

/**
 * Whether the system should suggest reducing EMA frequency to 3x/day.
 */
export async function shouldReduceFrequency(
  profile: UserProfile,
  schedule?: EMASchedule
): Promise<boolean> {
  if (!isBaselineComplete(profile)) return false;
  const rate = await getEngagementRate(profile, schedule);
  return rate < LOW_ENGAGEMENT_THRESHOLD;
}

// ─── Daily Habit EMA Tags ──────────────────────────────────

import type { EMAContextTag } from '../types';

/**
 * Returns EMA context tags based on today's water intake.
 * `well_hydrated` added when waterGlasses >= 6.
 */
export function getWaterEMATag(waterGlasses: number): EMAContextTag[] {
  return waterGlasses >= 6 ? ['well_hydrated'] : [];
}

/**
 * Returns EMA context tags based on vegetable intake.
 * `veg_rich` added when vegetableFists >= 2 AND at least one meal logged.
 */
export function getVegEMATag(vegetableFists: number, hasMeals: boolean): EMAContextTag[] {
  return vegetableFists >= 2 && hasMeals ? ['veg_rich'] : [];
}

/**
 * Returns EMA context tags based on step count.
 * `active` when steps > 7500; `sedentary` when steps < 2000; none between.
 */
export function getStepsEMATag(steps: number | null): EMAContextTag[] {
  if (steps === null) return [];
  if (steps > 7500) return ['active'];
  if (steps < 2000) return ['sedentary'];
  return [];
}
