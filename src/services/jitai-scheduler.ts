/**
 * JITAI Delivery Engine — Just-In-Time Adaptive Intervention scheduler
 *
 * Consumes VulnerabilityWindow[] from pattern recognition and schedules
 * pre-emptive notifications 15min before each risk window.
 *
 * Frequency management:
 * - Hard cap: 2 notifications per day
 * - Minimum 2-hour gap between notifications
 * - No notifications during quiet hours
 *
 * Decay logic:
 * - Track per-pattern exposure count
 * - After 3 consecutive ignores → suppress for 14 days
 * - Re-surface if pattern confidence increases >0.15
 */

import type {
  VulnerabilityWindow,
  NotificationPreferences,
  NotificationCategory,
  BehaviorPattern,
  UserProfile,
  DailyLog,
} from '../types';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import {
  scheduleLocalNotification,
  cancelScheduledNotifications,
} from './notifications';
import {
  getNotificationLog,
  getJITAIDecayState,
  saveJITAIDecayState,
} from './storage';
import type { PatternExposure } from './storage';

// ─── Constants ────────────────────────────────────────────

const MAX_NOTIFICATIONS_PER_DAY = 2;
const MIN_GAP_HOURS = 2;
const MAX_EXPOSURES_BEFORE_DECAY = 3;
const DECAY_SUPPRESSION_DAYS = 14;
const CONFIDENCE_RESURFACE_DELTA = 0.15;
const PRE_EMPTIVE_OFFSET_MIN = 15;

// ─── Types ────────────────────────────────────────────────

interface NotificationSlot {
  hour: number;
  minute: number;
  category: NotificationCategory;
  patternType: string;
  confidence: number;
}

// ─── Quiet Hours ─────────────────────────────────────────

/**
 * Check if a given hour is within the user's quiet hours.
 */
export function isInQuietHours(
  hour: number,
  quietStart: string,
  quietEnd: string
): boolean {
  const startHour = parseInt(quietStart.split(':')[0], 10);
  const endHour = parseInt(quietEnd.split(':')[0], 10);

  if (startHour > endHour) {
    // Overnight: e.g., 22:00 - 07:00
    return hour >= startHour || hour < endHour;
  }
  // Same-day: e.g., 01:00 - 06:00
  return hour >= startHour && hour < endHour;
}

// ─── Decay Logic ─────────────────────────────────────────

/**
 * Whether a pattern should be suppressed based on decay state.
 * Returns true if the pattern should NOT trigger a notification.
 */
export function shouldSuppressPattern(
  exposure: PatternExposure,
  currentConfidence: number,
  now: Date
): boolean {
  // If actively suppressed
  if (exposure.suppressedUntil) {
    const suppressDate = new Date(exposure.suppressedUntil);
    if (now < suppressDate) {
      // Re-surface if confidence increased significantly
      const delta = currentConfidence - exposure.lastConfidence;
      return delta < CONFIDENCE_RESURFACE_DELTA;
    }
    // Suppression expired
    return false;
  }

  // If 3+ consecutive ignores, should begin suppression
  if (exposure.consecutiveIgnored >= MAX_EXPOSURES_BEFORE_DECAY) {
    return true;
  }

  return false;
}

/**
 * Update decay state after sending a notification.
 * Increments exposure count and tracks confidence.
 */
export function recordExposure(
  state: PatternExposure[],
  patternId: string,
  confidence: number,
  now: Date
): PatternExposure[] {
  const existing = state.find((s) => s.patternId === patternId);

  if (existing) {
    existing.exposureCount++;
    existing.consecutiveIgnored++;
    existing.lastConfidence = confidence;

    // If hit decay threshold, set suppression
    if (existing.consecutiveIgnored >= MAX_EXPOSURES_BEFORE_DECAY && !existing.suppressedUntil) {
      const suppressUntil = new Date(now);
      suppressUntil.setDate(suppressUntil.getDate() + DECAY_SUPPRESSION_DAYS);
      existing.suppressedUntil = suppressUntil.toISOString();
    }

    return state;
  }

  return [
    ...state,
    {
      patternId,
      exposureCount: 1,
      consecutiveIgnored: 1,
      lastConfidence: confidence,
    },
  ];
}

/**
 * Mark a pattern as engaged (user tapped the notification).
 * Resets consecutive ignored count.
 */
export function markPatternEngaged(
  state: PatternExposure[],
  patternId: string
): PatternExposure[] {
  return state.map((s) =>
    s.patternId === patternId
      ? { ...s, consecutiveIgnored: 0, suppressedUntil: undefined }
      : s
  );
}

// ─── Slot Computation ────────────────────────────────────

/**
 * Compute notification time slots from vulnerability windows.
 * Places notifications PRE_EMPTIVE_OFFSET_MIN before each window start.
 */
export function computeNotificationSlots(
  windows: VulnerabilityWindow[],
  preferences: NotificationPreferences
): NotificationSlot[] {
  const slots: NotificationSlot[] = [];

  for (const window of windows) {
    // Calculate notification time: window start minus offset
    let notifyHour = window.startHour;
    let notifyMinute = 60 - PRE_EMPTIVE_OFFSET_MIN;

    if (notifyHour > 0) {
      notifyHour -= 1;
    } else {
      notifyMinute = 0;
      notifyHour = window.startHour;
    }

    // Skip if in quiet hours
    if (isInQuietHours(notifyHour, preferences.quietHoursStart, preferences.quietHoursEnd)) {
      continue;
    }

    slots.push({
      hour: notifyHour,
      minute: notifyMinute,
      category: 'pattern_alert',
      patternType: window.triggerType,
      confidence: window.confidence,
    });
  }

  return slots;
}

/**
 * Apply frequency cap: max N per day, minimum gap between notifications.
 * Prioritizes by confidence (highest first).
 */
export function applyFrequencyCap(
  slots: NotificationSlot[],
  maxPerDay: number,
  minGapHours: number
): NotificationSlot[] {
  // Sort by confidence descending
  const sorted = [...slots].sort((a, b) => b.confidence - a.confidence);
  const selected: NotificationSlot[] = [];

  for (const slot of sorted) {
    if (selected.length >= maxPerDay) break;

    // Check minimum gap
    const tooClose = selected.some((s) => {
      const diff = Math.abs(
        (slot.hour * 60 + slot.minute) - (s.hour * 60 + s.minute)
      );
      return diff < minGapHours * 60;
    });

    if (!tooClose) {
      selected.push(slot);
    }
  }

  return selected.sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));
}

// ─── Core Scheduling ─────────────────────────────────────

/**
 * Reschedule all pattern-based notifications.
 * Called when patterns are re-detected or preferences change.
 */
export async function rescheduleAllNotifications(
  patterns: BehaviorPattern[],
  windows: VulnerabilityWindow[],
  profile: UserProfile,
  preferences: NotificationPreferences
): Promise<void> {
  if (!preferences.enabled) {
    await cancelScheduledNotifications();
    return;
  }

  if (!preferences.categoryToggles.pattern_alert) {
    await cancelScheduledNotifications('pattern_alert');
    return;
  }

  // Cancel existing pattern alerts before rescheduling
  await cancelScheduledNotifications('pattern_alert');

  // Get decay state
  const decayState = await getJITAIDecayState();
  const now = new Date();

  // Filter windows by decay
  const activeWindows = windows.filter((w) => {
    const pattern = patterns.find((p) => p.type === w.triggerType);
    if (!pattern) return false;

    const exposure = decayState.find((d) => d.patternId === pattern.id);
    if (!exposure) return true;

    return !shouldSuppressPattern(exposure, pattern.confidence, now);
  });

  // Compute notification slots
  const allSlots = computeNotificationSlots(activeWindows, preferences);

  // Apply frequency cap
  const capped = applyFrequencyCap(
    allSlots,
    preferences.frequencyCap || MAX_NOTIFICATIONS_PER_DAY,
    MIN_GAP_HOURS
  );

  // Schedule each notification
  for (const slot of capped) {
    await scheduleLocalNotification(
      'A pattern in your day',
      `Something to notice around ${slot.hour + 1}:00 today.`,
      { type: SchedulableTriggerInputTypes.CALENDAR, hour: slot.hour, minute: slot.minute, repeats: false },
      slot.category
    );
  }
}

// ─── Morning Briefing ────────────────────────────────────

/**
 * Schedule a morning briefing notification.
 * Fires at wake time + 15 minutes.
 */
export async function scheduleMorningBriefing(
  profile: UserProfile,
  yesterdayLog: DailyLog | null,
  preferences: NotificationPreferences
): Promise<void> {
  if (!preferences.enabled) return;
  if (!preferences.categoryToggles.morning_briefing) return;

  const wakeHour = parseInt(profile.wakeTime.split(':')[0], 10);
  const briefingMinute = 15;

  const name = profile.firstName || 'Hey';
  let body: string;

  if (!yesterdayLog) {
    body = 'No data from yesterday. Fresh start today.';
  } else {
    const points = yesterdayLog.pointsConsumed;
    const protein = yesterdayLog.proteinPalms;
    const highlight = yesterdayLog.slipped
      ? 'You returned. That matters.'
      : 'Solid day yesterday.';
    body = `${points} points, ${protein} palms protein. ${highlight}`;
  }

  await scheduleLocalNotification(
    `${name}, yesterday`,
    body,
    { type: SchedulableTriggerInputTypes.CALENDAR, hour: wakeHour, minute: briefingMinute, repeats: false },
    'morning_briefing'
  );
}

// ─── Evening Reflection ──────────────────────────────────

/**
 * Schedule an evening reflection notification.
 */
export async function scheduleEveningReflection(
  profile: UserProfile,
  preferences: NotificationPreferences
): Promise<void> {
  if (!preferences.enabled) return;
  if (!preferences.categoryToggles.evening_reflection) return;

  const dinnerHour = parseInt(profile.dinnerCutoffTime.split(':')[0], 10);
  const reflectionHour = Math.min(dinnerHour + 1, 22);

  await scheduleLocalNotification(
    'Quick check-in',
    'How did today feel? Quick check-in inside.',
    { type: SchedulableTriggerInputTypes.CALENDAR, hour: reflectionHour, minute: 0, repeats: false },
    'evening_reflection'
  );
}
