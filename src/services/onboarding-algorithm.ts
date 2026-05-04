import type { UserProfile, SafetyExclusion } from '../types';

/**
 * Calculate personalized plan from onboarding answers.
 *
 * Based on the ReturnMethod behavioral system:
 * - Points budget derived from TDEE with moderate deficit
 * - Protein target: 1.6g/kg target body weight (default midpoint)
 * - Timing: 4hr delay from waking, 3hr before sleep
 * - Track: fasting unless safety exclusions apply
 */

const FASTING_EXCLUSIONS: SafetyExclusion[] = [
  'pregnant',
  'breastfeeding',
  'type1_diabetes',
  'insulin_dependent',
  'eating_disorder_history',
  'under_18',
  'doctor_advised_no_fasting',
  'dizzy_without_breakfast',
];

export function calculatePlan(
  answers: Partial<UserProfile>
): Pick<
  UserProfile,
  'track' | 'pointsBudget' | 'proteinTargetG' | 'firstMealTime' | 'dinnerCutoffTime'
> {
  const {
    currentWeight = 80,
    targetWeight = 70,
    height = 165,
    age = 35,
    gender = 'female',
    activityLevel = 'light',
    wakeTime = '07:00',
    sleepTime = '23:00',
    exclusions = [],
  } = answers;

  // Determine track
  const hasFastingExclusion = exclusions.some((e) =>
    FASTING_EXCLUSIONS.includes(e)
  );
  const track = hasFastingExclusion ? 'non_fasting' : 'fasting';

  // Calculate BMR (Mifflin-St Jeor)
  let bmr: number;
  if (gender === 'male') {
    bmr = 10 * currentWeight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * currentWeight + 6.25 * height - 5 * age - 161;
  }

  // Activity multiplier
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
  };
  const tdee = bmr * activityMultipliers[activityLevel];

  // Points budget: moderate deficit (20-25%)
  const deficit = 0.22;
  const pointsBudget = Math.round(tdee * (1 - deficit));

  // Protein target: 1.6g per kg of target body weight
  const proteinTargetG = Math.round(targetWeight * 1.6);

  // Timing: 4hr delay from waking
  const [wakeH, wakeM] = wakeTime.split(':').map(Number);
  const firstMealH = wakeH + 4;
  const firstMealTime = `${String(firstMealH).padStart(2, '0')}:${String(wakeM).padStart(2, '0')}`;

  // Dinner cutoff: 3hr before sleep
  const [sleepH, sleepM] = sleepTime.split(':').map(Number);
  const cutoffH = sleepH - 3;
  const dinnerCutoffTime = `${String(cutoffH < 0 ? cutoffH + 24 : cutoffH).padStart(2, '0')}:${String(sleepM).padStart(2, '0')}`;

  return {
    track,
    pointsBudget,
    proteinTargetG,
    firstMealTime,
    dinnerCutoffTime,
  };
}

/**
 * Check if any exclusion makes fasting unsafe.
 */
export function shouldUsNonFastingTrack(
  exclusions: SafetyExclusion[]
): boolean {
  return exclusions.some((e) => FASTING_EXCLUSIONS.includes(e));
}
