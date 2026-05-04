/**
 * Cycle Module — Behavioral layer on menstrual cycle data
 *
 * NOT a cycle tracker. This module:
 * - Calculates current cycle phase from last period start date
 * - Provides phase-aware nutritional observations (not prescriptions)
 * - Feeds cycle phase into EMA context tags for pattern recognition
 * - Supplies coach context for phase-aware coaching
 *
 * Privacy:
 * - All processing on-device, encrypted storage
 * - No cycle data in analytics, logs, or notifications
 * - Opt-in only, inclusive language ("cycle phase" not "fertility window")
 * - No fertility features
 */

import type {
  CyclePhase,
  CyclePhaseInfo,
  CyclePreferences,
  CycleLog,
  CycleSymptom,
  EMAContextTag,
} from '../types';

// ─── Constants ────────────────────────────────────────────

const DEFAULT_CYCLE_LENGTH = 28;
const DEFAULT_PERIOD_LENGTH = 5;
const MAX_CONFIDENCE_DAYS = 35; // Beyond this, confidence drops to 0

// Phase boundaries as fraction of cycle length
const MENSTRUAL_END_FRACTION = 0.18; // ~Day 5 of 28
const FOLLICULAR_END_FRACTION = 0.46; // ~Day 13 of 28
const OVULATORY_END_FRACTION = 0.57; // ~Day 16 of 28
// Luteal = remainder

// ─── Phase Calculation ───────────────────────────────────

/**
 * Calculate the current cycle phase from preferences.
 * Returns null if cycle tracking is disabled or no period start date.
 */
export function getCurrentPhase(
  prefs: CyclePreferences,
  today?: string
): CyclePhaseInfo | null {
  if (!prefs.enabled || !prefs.lastPeriodStart) return null;

  const todayDate = today
    ? new Date(today + 'T12:00:00')
    : new Date();
  const periodStart = new Date(prefs.lastPeriodStart + 'T12:00:00');

  const daysSincePeriod = Math.floor(
    (todayDate.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSincePeriod < 0) return null;

  const cycleLength = prefs.averageCycleLength || DEFAULT_CYCLE_LENGTH;
  const dayInCycle = (daysSincePeriod % cycleLength) + 1;
  const phase = getPhaseForDay(dayInCycle, cycleLength);
  const confidence = calculateConfidence(daysSincePeriod, cycleLength);

  return {
    phase,
    dayInCycle,
    cycleLength,
    nutritionNote: getNutritionNote(phase),
    exerciseNote: getExerciseNote(phase),
    confidence,
  };
}

/**
 * Determine cycle phase from day number within cycle.
 */
export function getPhaseForDay(dayInCycle: number, cycleLength: number): CyclePhase {
  const menstrualEnd = Math.round(cycleLength * MENSTRUAL_END_FRACTION);
  const follicularEnd = Math.round(cycleLength * FOLLICULAR_END_FRACTION);
  const ovulatoryEnd = Math.round(cycleLength * OVULATORY_END_FRACTION);

  if (dayInCycle <= menstrualEnd) return 'menstrual';
  if (dayInCycle <= follicularEnd) return 'follicular';
  if (dayInCycle <= ovulatoryEnd) return 'ovulatory';
  return 'luteal';
}

/**
 * Calculate confidence score. Drops as we get further from last known period.
 * After MAX_CONFIDENCE_DAYS beyond the expected next period, confidence is 0.
 */
function calculateConfidence(daysSincePeriod: number, cycleLength: number): number {
  // Within the first cycle: high confidence
  if (daysSincePeriod <= cycleLength) return 1;

  // Each additional cycle without confirmation reduces confidence
  const cyclesPassed = Math.floor(daysSincePeriod / cycleLength);
  const confidence = Math.max(1 - cyclesPassed * 0.25, 0);
  return Math.round(confidence * 100) / 100;
}

// ─── Phase-Aware Observations ────────────────────────────

/**
 * Observation-only nutrition note per phase.
 * NEVER prescriptive. Always normalising.
 */
function getNutritionNote(phase: CyclePhase): string {
  switch (phase) {
    case 'menstrual':
      return 'Your body is using extra energy right now. Iron-rich foods like red meat, spinach, and lentils can help replenish what you lose during your period.';
    case 'follicular':
      return 'Energy tends to rise in this phase. Many people find they naturally eat lighter and feel more motivated.';
    case 'ovulatory':
      return 'This is often a peak-energy phase. Your appetite may feel more manageable.';
    case 'luteal':
      return 'Hunger often increases in this phase — this is completely normal. Your body may need 100-300 extra points. Honour that rather than fighting it.';
  }
}

/**
 * Phase-aware exercise observation.
 */
function getExerciseNote(phase: CyclePhase): string {
  switch (phase) {
    case 'menstrual':
      return 'Gentle movement like walking or yoga often feels best. Listen to your body — rest is productive too.';
    case 'follicular':
      return 'Rising energy makes this a good time for more intense activity if that feels right.';
    case 'ovulatory':
      return 'Peak energy phase — many people find strength training and cardio feel easiest now.';
    case 'luteal':
      return 'Energy may dip. Moderate movement like walking, swimming, or stretching tends to feel better than intense workouts.';
  }
}

// ─── EMA Integration ─────────────────────────────────────

/**
 * Get the EMA context tag for the current cycle phase.
 * Returns null if cycle tracking is not active.
 */
export function getCycleContextTag(
  prefs: CyclePreferences,
  today?: string
): EMAContextTag | null {
  const phase = getCurrentPhase(prefs, today);
  if (!phase || phase.confidence < 0.5) return null;

  const tagMap: Record<CyclePhase, EMAContextTag> = {
    menstrual: 'cycle_menstrual',
    follicular: 'cycle_follicular',
    ovulatory: 'cycle_ovulatory',
    luteal: 'cycle_luteal',
  };

  return tagMap[phase.phase];
}

// ─── Coach Context ───────────────────────────────────────

/**
 * Build cycle context block for the coach system prompt.
 * Observation-only framing — coach can reference conversationally.
 */
export function buildCycleContext(
  prefs: CyclePreferences,
  today?: string
): string {
  const phase = getCurrentPhase(prefs, today);
  if (!phase || phase.confidence < 0.5) return '';

  return `\n\nCYCLE AWARENESS (user has opted in — reference gently, do not lecture):
- Current phase: ${phase.phase} (day ${phase.dayInCycle} of ${phase.cycleLength}-day cycle, confidence: ${Math.round(phase.confidence * 100)}%)
- Nutrition: ${phase.nutritionNote}
- Movement: ${phase.exerciseNote}
- IMPORTANT: Never use "fertility window" language. Use "cycle phase". Normalise hunger changes, especially in luteal phase. If user reports increased hunger or cravings in luteal phase, reassure this is physiological, not a lack of willpower.`;
}

// ─── Default Preferences ─────────────────────────────────

export function createDefaultCyclePreferences(): CyclePreferences {
  return {
    enabled: false,
    averageCycleLength: DEFAULT_CYCLE_LENGTH,
    averagePeriodLength: DEFAULT_PERIOD_LENGTH,
    sourcePreference: 'manual',
  };
}

// ─── Period Logging ──────────────────────────────────────

/**
 * Record a period start and update cycle preferences.
 * Recalculates average cycle length from last known start.
 */
export function recordPeriodStart(
  prefs: CyclePreferences,
  date: string
): CyclePreferences {
  const updated = { ...prefs };

  if (prefs.lastPeriodStart) {
    const prevStart = new Date(prefs.lastPeriodStart + 'T12:00:00');
    const newStart = new Date(date + 'T12:00:00');
    const daysBetween = Math.round(
      (newStart.getTime() - prevStart.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Only update average if the gap is plausible (21-45 days)
    if (daysBetween >= 21 && daysBetween <= 45) {
      // Weighted average: 70% old, 30% new observation
      updated.averageCycleLength = Math.round(
        prefs.averageCycleLength * 0.7 + daysBetween * 0.3
      );
    }
  }

  updated.lastPeriodStart = date;
  return updated;
}
