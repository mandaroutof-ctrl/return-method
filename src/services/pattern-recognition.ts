/**
 * Pattern Recognition Engine — Sliding-window co-occurrence analysis
 *
 * Detects behavioral patterns from daily logs and EMA data:
 * - Temporal: slip time clustering, meal timing drift, craving time mapping
 * - Co-occurrence: mood→food, context→slip, energy→meal quality
 *
 * Statistical rigor:
 * - Minimum 5 occurrences before surfacing
 * - Confidence scoring 0-1 based on consistency
 * - Bayesian-inspired: P(slip | context) vs P(slip | no context)
 */

import type {
  DailyLog,
  EMAResponse,
  UserProfile,
  BehaviorPattern,
  BehaviorPatternType,
  VulnerabilityWindow,
  EMAContextTag,
  CyclePhase,
} from '../types';

// ─── Constants ────────────────────────────────────────────

const MIN_OCCURRENCES = 5;
const MIN_CONFIDENCE = 0.6;

// ─── Helpers ──────────────────────────────────────────────

function generateId(): string {
  return 'pat_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseHHMM(time: string): number {
  const [h] = time.split(':').map(Number);
  return h;
}

function dayOfWeek(dateStr: string): number {
  return new Date(dateStr + 'T12:00:00').getDay();
}

// ─── Main Detection ───────────────────────────────────────

/**
 * Detect all behavior patterns from logs and EMA data.
 * Returns patterns sorted by confidence (highest first).
 */
export function detectPatterns(
  logs: DailyLog[],
  emaData: EMAResponse[],
  profile: UserProfile
): BehaviorPattern[] {
  const patterns: BehaviorPattern[] = [];

  const slipTimePattern = detectSlipTimeClusters(logs);
  if (slipTimePattern) patterns.push(slipTimePattern);

  const mealDrift = detectMealTimingDrift(logs, profile);
  if (mealDrift) patterns.push(mealDrift);

  const cravingMap = detectCravingTimeMap(emaData);
  if (cravingMap) patterns.push(cravingMap);

  const moodFood = detectMoodFoodCorrelation(logs, emaData);
  if (moodFood) patterns.push(moodFood);

  const contextSlip = detectContextSlipLink(logs, emaData);
  if (contextSlip) patterns.push(contextSlip);

  const energyMeal = detectEnergyMealQuality(logs, emaData);
  if (energyMeal) patterns.push(energyMeal);

  const cycleCorrelation = detectCyclePhaseCorrelation(logs, emaData);
  if (cycleCorrelation) patterns.push(cycleCorrelation);

  return patterns
    .filter((p) => p.confidence >= MIN_CONFIDENCE)
    .sort((a, b) => b.confidence - a.confidence);
}

// ─── Temporal Patterns ────────────────────────────────────

/**
 * Detect clustering of slips by day-of-week and time.
 * Looks for days/times where slips are disproportionately common.
 */
function detectSlipTimeClusters(logs: DailyLog[]): BehaviorPattern | null {
  const slipLogs = logs.filter((l) => l.slipped);
  if (slipLogs.length < MIN_OCCURRENCES) return null;

  // Count slips per day of week
  const dayCount = new Map<number, number>();
  for (const log of slipLogs) {
    const dow = dayOfWeek(log.date);
    dayCount.set(dow, (dayCount.get(dow) || 0) + 1);
  }

  // Find the most common slip day
  let peakDay = 0;
  let peakCount = 0;
  for (const [day, count] of dayCount) {
    if (count > peakCount) {
      peakDay = day;
      peakCount = count;
    }
  }

  // Calculate confidence: proportion of slips on peak day vs expected (1/7)
  const expectedRate = 1 / 7;
  const actualRate = peakCount / slipLogs.length;
  const confidence = Math.min(actualRate / (expectedRate * 3), 1);

  if (peakCount < MIN_OCCURRENCES) return null;

  const dayNames = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  const now = new Date().toISOString();

  return {
    id: generateId(),
    type: 'slip_time_cluster',
    confidence: Math.round(confidence * 100) / 100,
    description: `Your slips tend to cluster on ${dayNames[peakDay]} — ${peakCount} of your last ${slipLogs.length} slips happened on that day.`,
    evidenceDates: slipLogs.map((l) => l.date),
    firstDetected: now,
    lastDetected: now,
    occurrenceCount: peakCount,
  };
}

/**
 * Detect drift between planned and actual meal timing.
 * Compares first meal time against profile.firstMealTime.
 */
function detectMealTimingDrift(logs: DailyLog[], profile: UserProfile): BehaviorPattern | null {
  const plannedFirstMealHour = parseHHMM(profile.firstMealTime);
  const driftDates: string[] = [];

  for (const log of logs) {
    if (log.meals.length === 0) continue;
    // Find earliest meal
    const sortedMeals = [...log.meals].sort((a, b) => a.time.localeCompare(b.time));
    const firstMealHour = parseHHMM(sortedMeals[0].time);
    const drift = Math.abs(firstMealHour - plannedFirstMealHour);
    if (drift >= 2) {
      driftDates.push(log.date);
    }
  }

  if (driftDates.length < MIN_OCCURRENCES) return null;

  const logsWithMeals = logs.filter((l) => l.meals.length > 0).length;
  const confidence = Math.min(driftDates.length / logsWithMeals * 1.5, 1);
  const now = new Date().toISOString();

  return {
    id: generateId(),
    type: 'meal_timing_drift',
    confidence: Math.round(confidence * 100) / 100,
    description: `Your first meal drifted 2+ hours from your planned time on ${driftDates.length} of ${logsWithMeals} days.`,
    evidenceDates: driftDates,
    firstDetected: now,
    lastDetected: now,
    occurrenceCount: driftDates.length,
  };
}

/**
 * Map craving peaks from EMA data by hour.
 */
function detectCravingTimeMap(emaData: EMAResponse[]): BehaviorPattern | null {
  const cravingResponses = emaData.filter((r) => !r.dismissed && r.cravingPresent);
  if (cravingResponses.length < MIN_OCCURRENCES) return null;

  // Count by hour
  const hourCount = new Map<number, number>();
  for (const r of cravingResponses) {
    const hour = new Date(r.timestamp).getHours();
    hourCount.set(hour, (hourCount.get(hour) || 0) + 1);
  }

  // Find peak hour
  let peakHour = 0;
  let peakCount = 0;
  for (const [hour, count] of hourCount) {
    if (count > peakCount) {
      peakHour = hour;
      peakCount = count;
    }
  }

  const confidence = Math.min(peakCount / cravingResponses.length * 2, 1);
  const now = new Date().toISOString();
  const evidenceDates = [...new Set(cravingResponses.map((r) => r.timestamp.split('T')[0]))];

  return {
    id: generateId(),
    type: 'craving_time_map',
    confidence: Math.round(confidence * 100) / 100,
    description: `Your cravings peak around ${peakHour}:00 — ${peakCount} of ${cravingResponses.length} craving reports were at that hour.`,
    evidenceDates,
    firstDetected: now,
    lastDetected: now,
    occurrenceCount: peakCount,
  };
}

// ─── Co-occurrence Patterns ───────────────────────────────

/**
 * Detect correlation between low mood (EMA) and slip days.
 * Bayesian-inspired: P(slip | low mood) vs P(slip | normal mood).
 */
function detectMoodFoodCorrelation(
  logs: DailyLog[],
  emaData: EMAResponse[]
): BehaviorPattern | null {
  // Group EMA by date, get average mood per day
  const moodByDate = new Map<string, number[]>();
  for (const r of emaData) {
    if (r.dismissed) continue;
    const date = r.timestamp.split('T')[0];
    if (!moodByDate.has(date)) moodByDate.set(date, []);
    moodByDate.get(date)!.push(r.mood);
  }

  const avgMoodByDate = new Map<string, number>();
  for (const [date, moods] of moodByDate) {
    avgMoodByDate.set(date, moods.reduce((a, b) => a + b, 0) / moods.length);
  }

  // Compare slip rate on low-mood vs normal-mood days
  let lowMoodSlips = 0;
  let lowMoodDays = 0;
  let normalMoodSlips = 0;
  let normalMoodDays = 0;
  const evidenceDates: string[] = [];

  for (const log of logs) {
    const avgMood = avgMoodByDate.get(log.date);
    if (avgMood === undefined) continue;

    if (avgMood <= 4) {
      lowMoodDays++;
      if (log.slipped) {
        lowMoodSlips++;
        evidenceDates.push(log.date);
      }
    } else {
      normalMoodDays++;
      if (log.slipped) normalMoodSlips++;
    }
  }

  if (lowMoodSlips < MIN_OCCURRENCES) return null;
  if (lowMoodDays === 0 || normalMoodDays === 0) return null;

  const pSlipLowMood = lowMoodSlips / lowMoodDays;
  const pSlipNormal = normalMoodDays > 0 ? normalMoodSlips / normalMoodDays : 0;

  // Confidence: how much more likely is a slip on low-mood days
  // When baseline rate is 0, a positive correlation is maximally confident
  const ratio = pSlipNormal > 0 ? pSlipLowMood / pSlipNormal : pSlipLowMood > 0 ? 3 : 0;
  const confidence = Math.min(ratio / 3, 1);

  const now = new Date().toISOString();

  return {
    id: generateId(),
    type: 'mood_food_correlation',
    confidence: Math.round(confidence * 100) / 100,
    description: `On days when your mood is low, you slip ${Math.round(pSlipLowMood * 100)}% of the time vs ${Math.round(pSlipNormal * 100)}% on normal-mood days.`,
    evidenceDates,
    firstDetected: now,
    lastDetected: now,
    occurrenceCount: lowMoodSlips,
  };
}

/**
 * Detect correlation between EMA context tags and slips.
 * P(slip | context tag present) vs P(slip | tag absent).
 */
function detectContextSlipLink(
  logs: DailyLog[],
  emaData: EMAResponse[]
): BehaviorPattern | null {
  // Group EMA context tags by date
  const tagsByDate = new Map<string, Set<EMAContextTag>>();
  for (const r of emaData) {
    if (r.dismissed) continue;
    const date = r.timestamp.split('T')[0];
    if (!tagsByDate.has(date)) tagsByDate.set(date, new Set());
    for (const tag of r.contextTags) {
      tagsByDate.get(date)!.add(tag);
    }
  }

  // For each context tag, calculate slip rate with vs without
  const contextTags: EMAContextTag[] = [
    'at_home', 'at_work', 'commuting', 'social', 'alone',
    'exercising', 'tired', 'bored', 'stressed',
  ];

  let bestTag: EMAContextTag | null = null;
  let bestConfidence = 0;
  let bestEvidenceDates: string[] = [];
  let bestCount = 0;
  let bestDescription = '';

  for (const tag of contextTags) {
    let withTagSlips = 0;
    let withTagDays = 0;
    let withoutTagSlips = 0;
    let withoutTagDays = 0;
    const tagEvidence: string[] = [];

    for (const log of logs) {
      const tags = tagsByDate.get(log.date);
      if (!tags) continue;

      if (tags.has(tag)) {
        withTagDays++;
        if (log.slipped) {
          withTagSlips++;
          tagEvidence.push(log.date);
        }
      } else {
        withoutTagDays++;
        if (log.slipped) withoutTagSlips++;
      }
    }

    if (withTagSlips < MIN_OCCURRENCES) continue;
    if (withTagDays === 0 || withoutTagDays === 0) continue;

    const pSlipWith = withTagSlips / withTagDays;
    const pSlipWithout = withoutTagSlips / withoutTagDays;
    const ratio = pSlipWithout > 0 ? pSlipWith / pSlipWithout : pSlipWith > 0 ? 3 : 0;
    const confidence = Math.min(ratio / 3, 1);

    if (confidence > bestConfidence) {
      bestTag = tag;
      bestConfidence = confidence;
      bestEvidenceDates = tagEvidence;
      bestCount = withTagSlips;
      const tagLabel = tag.replace(/_/g, ' ');
      bestDescription = `On days when you report being "${tagLabel}", you slip ${Math.round(pSlipWith * 100)}% of the time vs ${Math.round(pSlipWithout * 100)}% otherwise.`;
    }
  }

  if (!bestTag || bestConfidence < MIN_CONFIDENCE) return null;

  const now = new Date().toISOString();

  return {
    id: generateId(),
    type: 'context_slip_link',
    confidence: Math.round(bestConfidence * 100) / 100,
    description: bestDescription,
    evidenceDates: bestEvidenceDates,
    firstDetected: now,
    lastDetected: now,
    occurrenceCount: bestCount,
  };
}

/**
 * Detect correlation between low afternoon energy (EMA) and meal quality.
 * Low energy + low protein palms at lunch.
 */
function detectEnergyMealQuality(
  logs: DailyLog[],
  emaData: EMAResponse[]
): BehaviorPattern | null {
  // Get afternoon energy by date (EMA responses between 13-17)
  const afternoonEnergyByDate = new Map<string, number[]>();
  for (const r of emaData) {
    if (r.dismissed) continue;
    const hour = new Date(r.timestamp).getHours();
    if (hour >= 13 && hour <= 17) {
      const date = r.timestamp.split('T')[0];
      if (!afternoonEnergyByDate.has(date)) afternoonEnergyByDate.set(date, []);
      afternoonEnergyByDate.get(date)!.push(r.energy);
    }
  }

  const evidenceDates: string[] = [];

  for (const log of logs) {
    const energyReadings = afternoonEnergyByDate.get(log.date);
    if (!energyReadings) continue;

    const avgEnergy = energyReadings.reduce((a, b) => a + b, 0) / energyReadings.length;
    if (avgEnergy > 4) continue; // Only interested in low energy

    // Check if lunch had low protein
    const lunchMeals = log.meals.filter((m) => m.type === 'lunch');
    if (lunchMeals.length === 0) continue;

    const lunchProtein = lunchMeals.reduce((sum, m) => sum + m.proteinPalms, 0);
    if (lunchProtein < 1) {
      evidenceDates.push(log.date);
    }
  }

  if (evidenceDates.length < MIN_OCCURRENCES) return null;

  // Calculate confidence based on how consistent the pattern is
  const totalDaysWithBothData = logs.filter(
    (l) => afternoonEnergyByDate.has(l.date) && l.meals.some((m) => m.type === 'lunch')
  ).length;

  const confidence = Math.min(evidenceDates.length / totalDaysWithBothData * 2, 1);
  const now = new Date().toISOString();

  return {
    id: generateId(),
    type: 'energy_meal_quality',
    confidence: Math.round(confidence * 100) / 100,
    description: `Your afternoon energy tends to dip on days when lunch is low in protein — this happened on ${evidenceDates.length} days.`,
    evidenceDates,
    firstDetected: now,
    lastDetected: now,
    occurrenceCount: evidenceDates.length,
  };
}

// ─── Cycle Phase Patterns ────────────────────────────────

/**
 * Detect correlation between cycle phase (from EMA context tags) and slips.
 * Compares slip rate during luteal phase vs other phases.
 */
function detectCyclePhaseCorrelation(
  logs: DailyLog[],
  emaData: EMAResponse[]
): BehaviorPattern | null {
  // Build map of date → cycle phase from EMA context tags
  const cyclePhaseByDate = new Map<string, CyclePhase>();
  const cycleTagMap: Record<string, CyclePhase> = {
    cycle_menstrual: 'menstrual',
    cycle_follicular: 'follicular',
    cycle_ovulatory: 'ovulatory',
    cycle_luteal: 'luteal',
  };

  for (const r of emaData) {
    if (r.dismissed) continue;
    const date = r.timestamp.split('T')[0];
    for (const tag of r.contextTags) {
      const phase = cycleTagMap[tag];
      if (phase) {
        cyclePhaseByDate.set(date, phase);
        break;
      }
    }
  }

  if (cyclePhaseByDate.size < MIN_OCCURRENCES) return null;

  // Compare slip rates: luteal vs other phases
  let lutealSlips = 0;
  let lutealDays = 0;
  let otherSlips = 0;
  let otherDays = 0;
  const evidenceDates: string[] = [];

  for (const log of logs) {
    const phase = cyclePhaseByDate.get(log.date);
    if (!phase) continue;

    if (phase === 'luteal') {
      lutealDays++;
      if (log.slipped) {
        lutealSlips++;
        evidenceDates.push(log.date);
      }
    } else {
      otherDays++;
      if (log.slipped) otherSlips++;
    }
  }

  if (lutealSlips < MIN_OCCURRENCES) return null;
  if (lutealDays === 0 || otherDays === 0) return null;

  const pSlipLuteal = lutealSlips / lutealDays;
  const pSlipOther = otherSlips / otherDays;

  const ratio = pSlipOther > 0 ? pSlipLuteal / pSlipOther : pSlipLuteal > 0 ? 3 : 0;
  const confidence = Math.min(ratio / 3, 1);

  const now = new Date().toISOString();

  return {
    id: generateId(),
    type: 'cycle_phase_correlation',
    confidence: Math.round(confidence * 100) / 100,
    description: `During your luteal phase, your slip rate is ${Math.round(pSlipLuteal * 100)}% vs ${Math.round(pSlipOther * 100)}% in other phases. This is a normal physiological pattern — hunger increases are expected.`,
    evidenceDates,
    firstDetected: now,
    lastDetected: now,
    occurrenceCount: lutealSlips,
  };
}

// ─── Vulnerability Windows ────────────────────────────────

/**
 * Convert detected patterns into predicted vulnerability windows.
 * Used by JITAI scheduler to time pre-emptive notifications.
 */
export function getVulnerabilityWindows(patterns: BehaviorPattern[]): VulnerabilityWindow[] {
  const windows: VulnerabilityWindow[] = [];

  for (const pattern of patterns) {
    if (pattern.confidence < MIN_CONFIDENCE) continue;

    switch (pattern.type) {
      case 'slip_time_cluster': {
        // Extract peak day from description
        const dayNames = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
        const matchedDay = dayNames.findIndex((d) => pattern.description.includes(d));
        if (matchedDay >= 0) {
          windows.push({
            dayOfWeek: matchedDay,
            startHour: 11,
            endHour: 21,
            triggerType: 'slip_time_cluster',
            confidence: pattern.confidence,
          });
        }
        break;
      }
      case 'craving_time_map': {
        // Extract peak hour from description
        const hourMatch = pattern.description.match(/around (\d+):00/);
        if (hourMatch) {
          const peakHour = parseInt(hourMatch[1], 10);
          windows.push({
            dayOfWeek: -1, // All days
            startHour: Math.max(peakHour - 1, 0),
            endHour: Math.min(peakHour + 1, 23),
            triggerType: 'craving_time_map',
            confidence: pattern.confidence,
          });
        }
        break;
      }
      case 'energy_meal_quality': {
        // Afternoon window (13-17) on all days
        windows.push({
          dayOfWeek: -1,
          startHour: 13,
          endHour: 17,
          triggerType: 'energy_meal_quality',
          confidence: pattern.confidence,
        });
        break;
      }
      // Other pattern types don't map cleanly to time windows
      default:
        break;
    }
  }

  return windows.sort((a, b) => b.confidence - a.confidence);
}
