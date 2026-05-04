import type { DailyLog, UserProfile } from '../types';

// ─── P1.3: Return-user detection ─────────────────────────

/**
 * Returns true if the user has been absent for ≥3 days.
 * - If logs exist: compares the most recent log date to today.
 * - If no logs: compares the profile's createdAt date to today.
 * - If no profile: returns false (can't determine).
 */
export function detectReturningUser(
  logs: DailyLog[],
  profile: UserProfile | null,
  today: string
): boolean {
  if (logs.length > 0) {
    const mostRecent = logs.map((l) => l.date).sort().at(-1)!;
    const diffDays = dateDiffDays(mostRecent, today);
    return diffDays >= 3;
  }

  if (!profile) return false;

  const profileDate = profile.createdAt.split('T')[0];
  return dateDiffDays(profileDate, today) >= 3;
}

function dateDiffDays(earlier: string, later: string): number {
  const ms = new Date(later).getTime() - new Date(earlier).getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

// ─── P1.4: Stability signal calculation ──────────────────

export type StabilitySignalLevel = 'stable' | 'settling' | 'finding';

export interface StabilitySignal {
  level: StabilitySignalLevel;
  label: string;
}

/**
 * Calculates a composite stability signal from daily logs.
 * Returns null if fewer than 2 logs have stability scores.
 */
export function calculateStabilitySignal(logs: DailyLog[]): StabilitySignal | null {
  const withScores = logs.filter((l) => l.stabilityScores != null);

  if (withScores.length < 2) return null;

  const total = withScores.reduce((sum, l) => {
    const s = l.stabilityScores!;
    return sum + (s.weight + s.energy + s.appetite + s.emotionalCalm) / 4;
  }, 0);
  const avg = total / withScores.length;

  if (avg >= 4.5) return { level: 'stable', label: 'Feeling stable' };
  if (avg >= 3.0) return { level: 'settling', label: 'Settling in' };
  return { level: 'finding', label: 'Finding your footing' };
}
