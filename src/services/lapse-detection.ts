/**
 * Lapse Detection — Track consecutive days without meal logging
 *
 * Thresholds:
 * - 0-2 days: active (normal — weekends, busy days)
 * - 3-6 days: gentle_nudge (coach message opportunity)
 * - 7+ days: return_protocol (trigger welcome-back flow)
 *
 * No chasing — at 7 days we DON'T send a notification.
 * We wait for them to open the app and show the Return Protocol.
 */

import type { DailyLog, LapseInfo, LapseStatus } from '../types';

const NUDGE_THRESHOLD = 3;
const PROTOCOL_THRESHOLD = 7;

/**
 * Detect lapse status from an array of daily logs.
 * Logs should be recent (last 30 days or so).
 */
export function detectLapse(logs: DailyLog[]): LapseInfo {
  if (logs.length === 0) {
    return {
      status: 'unknown',
      daysWithoutLogging: 0,
      lastLogDate: null,
      lastWeight: null,
    };
  }

  // Find the most recent log by date
  const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date));
  const latest = sorted[0];

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const lastDate = new Date(latest.date + 'T12:00:00');
  const todayDate = new Date(todayStr + 'T12:00:00');
  const daysSince = Math.round((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

  let status: LapseStatus;
  if (daysSince >= PROTOCOL_THRESHOLD) {
    status = 'return_protocol';
  } else if (daysSince >= NUDGE_THRESHOLD) {
    status = 'gentle_nudge';
  } else {
    status = 'active';
  }

  return {
    status,
    daysWithoutLogging: daysSince,
    lastLogDate: latest.date,
    lastWeight: latest.weight ?? null,
  };
}

/**
 * Should the Return Protocol screen be shown on next app open?
 * Returns true only when 7+ days without logging AND logs exist (not new user).
 */
export function shouldTriggerReturnProtocol(logs: DailyLog[]): boolean {
  if (logs.length === 0) return false;
  const info = detectLapse(logs);
  return info.status === 'return_protocol';
}
