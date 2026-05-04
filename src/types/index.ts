// ─── User & Profile ─────────────────────────────────────

export interface UserProfile {
  id: string;
  createdAt: string;

  // Demographics
  country: string;
  region: string;
  language: string;
  firstName?: string;

  // Body
  currentWeight: number;    // kg
  targetWeight: number;     // kg
  height: number;           // cm
  age: number;
  gender: 'female' | 'male' | 'other';
  weightUnit?: 'kg' | 'lbs';

  // Lifestyle
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active';
  socialEatingFrequency: 'rarely' | 'weekly' | 'several' | 'daily';
  workSchedule: 'regular' | 'shifts' | 'flexible';

  // Method configuration
  track: 'fasting' | 'non_fasting';
  pointsBudget: number;
  proteinTargetG: number;

  // Timing
  wakeTime: string;         // HH:MM
  sleepTime: string;        // HH:MM
  firstMealTime: string;    // HH:MM
  dinnerCutoffTime: string; // HH:MM

  // Dietary
  dietaryPreference: 'omnivore' | 'vegetarian' | 'vegan' | 'pescatarian' | 'halal' | 'kosher';

  // Safety exclusions
  exclusions: SafetyExclusion[];

  // Onboarding
  onboardingCompleted: boolean;

  // Motivation (6.4)
  yourWhy?: YourWhyOption | string;

  // Progressive profile (6.4)
  profileVersion?: number;
  deferredFields?: DeferredField[];
  profileCompletedAt?: string;   // ISO 8601
}

export type SafetyExclusion =
  | 'pregnant'
  | 'breastfeeding'
  | 'type1_diabetes'
  | 'insulin_dependent'
  | 'eating_disorder_history'
  | 'under_18'
  | 'doctor_advised_no_fasting'
  | 'dizzy_without_breakfast';

export type YourWhyOption =
  | 'feel_better_in_body'
  | 'more_energy'
  | 'sustainable_habits'
  | 'health_concern'
  | 'feel_in_control';

export interface DeferredField {
  field: keyof UserProfile;
  promptDay: number;
  promptContext: 'morning' | 'after_logging' | 'evening';
  collected: boolean;
  collectedAt?: string;
}

// ─── Daily Tracking ─────────────────────────────────────

export interface DailyLog {
  date: string;             // YYYY-MM-DD
  pointsConsumed: number;
  proteinPalms: number;     // 0-6
  vegetableFists: number;   // 0-6
  waterGlasses: number;

  // Meals
  meals: MealEntry[];

  // Stability self-scores (1-5)
  stabilityScores?: {
    weight: number;
    energy: number;
    appetite: number;
    emotionalCalm: number;
  };

  // Behavioral markers
  returnedToStructure: boolean;
  ateOut: boolean;
  slipped: boolean;
  slipTrigger?: SlipTrigger;

  // Weight (optional)
  weight?: number;
}

export interface MealEntry {
  id: string;
  type: 'lunch' | 'dinner' | 'snack' | 'breakfast';
  time: string;             // HH:MM
  proteinSource: string;
  vegetables: boolean;
  carbSource?: string;
  fatSource?: string;
  estimatedPoints: number;
  proteinPalms: number;
  notes?: string;
  foodId?: string;
  processingLevel?: ProcessingLevel;
  photoUri?: string;   // Local URI from expo-image-picker (not uploaded, stays on device)
}

// ─── LEARN Module ───────────────────────────────────────

export interface MicroLesson {
  id: string;
  week: number;             // Which week this unlocks
  day: number;              // Day within the week
  title: string;
  category: LessonCategory;
  content: LessonContent;
  tryThisToday: string;     // The action prompt
  whyThisWorks?: string;    // 1-2 sentence science callout
  readTimeSeconds: number;  // Target: <120
}

export type LessonCategory =
  | 'structure'       // Week 1-2: timing, plate, points
  | 'habits'          // Week 3-4: loops, defaults, decisive moments
  | 'emotions'        // Week 5-6: triggers, CBT reframes, comfort eating
  | 'identity'        // Week 7-8: "I am someone who..."
  | 'advanced';       // Week 9+: cycle, batch, social mastery

export interface LessonContent {
  // One idea per screen, visual-first
  screens: LessonScreen[];
}

export interface LessonScreen {
  type: 'text' | 'diagram' | 'reflection' | 'action';
  headline?: string;
  body?: string;
  diagram?: DiagramType;
  prompt?: string;          // For reflection screens
}

export type DiagramType =
  | 'plate_formula'
  | 'timing_rhythm'
  | 'habit_loop'
  | 'decisive_moment'
  | 'emotional_interruption'
  | 'glucose_curve'
  | 'identity_layers'
  | 'return_rule'
  | 'batch_cooking'
  | 'identity_evidence'
  | 'stability_dashboard'
  | 'perfectionism_spectrum';

// ─── Decision Flows ─────────────────────────────────────

export interface DecisionFlow {
  id: string;
  title: string;
  trigger: string;          // "Lunch went off track"
  icon: import('../components/ui/Icon').IconName;
  steps: FlowStep[];
}

export interface FlowStep {
  id: string;
  type: 'question' | 'action' | 'reassurance' | 'reflection';
  text: string;
  options?: { label: string; nextStepId: string }[];
  nextStepId?: string;      // For non-branching steps
}

// ─── Craving Redirector ─────────────────────────────────

export interface CravingRedirect {
  craving: string;          // "Chocolate"
  youNeed: string;          // "Magnesium"
  eatThisInstead: string;   // "Dark chocolate square, nuts, spinach"
  whyThisWorks: string;
}

// ─── Food Database ──────────────────────────────────────

export type FoodLocale = 'GB' | 'IN' | 'MT';

export type FoodCategory =
  | 'protein'
  | 'vegetable'
  | 'carb'
  | 'fat'
  | 'fruit'
  | 'dairy'
  | 'drink'
  | 'condiment'
  | 'composite';    // Ready meals, sandwiches, etc.

export type ProcessingLevel =
  | 'minimally_processed'  // Raw/cooked whole foods
  | 'processed'            // Some transformation (tinned, bread, yoghurt)
  | 'ultra_processed';     // Factory-made, multiple additives

export type FoodSource = 'local' | 'user_created' | 'open_food_facts';

export interface FoodItem {
  id: string;
  name: string;
  locale: FoodLocale;
  category: FoodCategory;
  pointsPer100g: number;       // 1 cal = 1 point
  proteinPer100g: number;      // grams
  fibrePer100g: number;        // grams
  typicalServingG: number;     // grams
  typicalServingLabel: string; // "1 breast", "1 cup", "2 slices"
  pointsPerServing: number;    // Pre-calculated for convenience
  isFreeVeg: boolean;          // Non-starchy vegetables = 0 points
  dietaryTags: DietaryTag[];
  subcategory?: string;        // "poultry", "root veg", "bread", etc.
  aliases?: string[];          // Search terms: "chips" → "French fries"
  processingLevel?: ProcessingLevel;  // NOVA-inspired classification
  betterSwaps?: string[];      // Food IDs of healthier alternatives
  source?: FoodSource;         // Origin of the food item
  barcode?: string;            // EAN/UPC barcode if scanned
}

/** A food item created or customised by the user — stored in encrypted local storage */
export interface UserFood {
  id: string;
  name: string;
  brand?: string;
  barcode?: string;
  pointsPer100g: number;
  proteinPer100g: number;
  fibrePer100g: number;
  typicalServingG: number;
  typicalServingLabel: string;
  source: 'user_created';
  createdAt: string;           // ISO 8601
}

export type DietaryTag =
  | 'vegetarian'
  | 'vegan'
  | 'pescatarian'
  | 'halal'
  | 'kosher'
  | 'gluten-free'
  | 'dairy-free';

// ─── Recipes & Meals ────────────────────────────────────

export interface Recipe {
  id: string;
  title: string;
  locale: FoodLocale;
  region: string;              // "England", "Scotland", "Mediterranean", etc.
  category: 'quick' | 'family' | 'batch' | 'social' | 'light';
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  proteinG: number;
  totalPoints: number;
  servings: number;
  prepTimeMin: number;
  cookTimeMin: number;
  satiety: 'high' | 'medium' | 'light';
  isQuick: boolean;         // Binary badge: <20 min
  isBatchFriendly: boolean;
  dietaryTags: DietaryTag[];
  ingredients: Ingredient[];
  method: string[];
  whyThisWorks?: string;
  swaps?: string[];         // "If you don't have X, use Y"
}

export interface Ingredient {
  name: string;
  amount: string;
  points: number;
  isProtein: boolean;
  isFreeVeg: boolean;
}

// ─── Health Data Integration ────────────────────────────

export interface HealthWeightSample {
  value: number;       // Always stored in kg
  date: string;        // ISO 8601
  source: string;      // 'HealthKit' | 'Health Connect' | 'manual'
}

export interface HealthPermissions {
  weight: boolean;
  steps?: boolean;
  activeCalories?: boolean;
}

// ─── Progress & Identity ────────────────────────────────

export interface WeeklyCheckIn {
  weekNumber: number;
  date: string;
  weight?: number;
  stabilityScores: {
    weight: number;         // 1-5
    energy: number;
    appetite: number;
    emotionalCalm: number;
  };
  reflection?: string;
  identityStatement?: string; // "I am someone who..."
}

// ─── Coach Response Types ─────────────────────────────

export type CoachResponseType = 'normal' | 'crisis';

// ─── Coach Actions ────────────────────────────────────

export type CoachActionType =
  | 'log_meal'
  | 'suggest_recipe'
  | 'lookup_food'
  | 'set_reminder';

export interface CoachAction {
  type: CoachActionType;
  label: string;
  data: CoachActionData;
}

export type CoachActionData =
  | LogMealActionData
  | SuggestRecipeActionData
  | LookupFoodActionData
  | SetReminderActionData;

export interface LogMealActionData {
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  proteinSource: string;
  vegetables: boolean;
  carbSource?: string;
  fatSource?: string;
  estimatedPoints: number;
  proteinPalms: number;
}

export interface SuggestRecipeActionData {
  recipeId: string;
  recipeName: string;
  totalPoints: number;
  proteinG: number;
}

export interface LookupFoodActionData {
  foodName: string;
  pointsPerServing: number;
  servingLabel: string;
  category: FoodCategory;
}

export interface SetReminderActionData {
  time: string;        // HH:MM
  message: string;
}

export interface SuggestionChip {
  label: string;
  prompt: string;
}

export type CoachActionResult =
  | { success: true; message: string }
  | { success: false; error: string };

// ─── Restaurant Chains ──────────────────────────────────

export type RestaurantCategory =
  | 'chicken'
  | 'asian'
  | 'pizza_pasta'
  | 'bakery_cafe'
  | 'pub'
  | 'carvery'
  | 'fast_food';

export interface RestaurantMenuItem {
  id: string;
  name: string;
  totalPoints: number;         // 1 cal = 1 point
  proteinG: number;
  isRecommended: boolean;      // Aligns with plate formula
  plateFormulaNotes?: string;  // e.g. "Add a side salad for vegetables"
  menuCategory: 'starter' | 'main' | 'side' | 'drink' | 'dessert';
}

export interface RestaurantChain {
  id: string;
  name: string;
  locale: FoodLocale;
  category: RestaurantCategory;
  menuItems: RestaurantMenuItem[];
  orderTip: string;
  watchOut: string;
}

// ─── Plate Favorites ──────────────────────────────────
export interface PlateTemplate {
  id: string;
  name: string;
  selections: {
    protein: string[];
    vegetables: string[];
    carbs: string[];
    fats: string[];
  };
  palmPortions: number;
  createdAt: string;
}

// ─── Slip Trigger (shared) ─────────────────────────────

export type SlipTrigger = 'social' | 'stress' | 'skipped_structure' | 'craving' | 'other';

// ─── EMA (Ecological Momentary Assessment) ─────────────

export type EMAContextTag =
  | 'at_home'
  | 'at_work'
  | 'commuting'
  | 'social'
  | 'alone'
  | 'exercising'
  | 'tired'
  | 'bored'
  | 'stressed'
  | 'cycle_menstrual'
  | 'cycle_follicular'
  | 'cycle_ovulatory'
  | 'cycle_luteal'
  | 'well_hydrated'
  | 'veg_rich'
  | 'active'
  | 'sedentary';

export interface EMAResponse {
  id: string;
  timestamp: string; // ISO 8601
  mood: number; // 1-10
  hunger: number; // 1-10
  energy: number; // 1-10
  stress: number; // 1-10
  contextTags: EMAContextTag[];
  cravingPresent: boolean;
  cravingTrigger?: SlipTrigger;
  notes?: string;
  dismissed: boolean;
}

export interface EMAPromptSlot {
  id: string;
  label: string;
  defaultHour: number;
  enabled: boolean;
}

export interface EMASchedule {
  slots: EMAPromptSlot[];
  frequency: 3 | 5;
  lastModified: string;
}

// ─── Behavior Patterns ─────────────────────────────────

export type BehaviorPatternType =
  | 'slip_time_cluster'
  | 'meal_timing_drift'
  | 'craving_time_map'
  | 'mood_food_correlation'
  | 'context_slip_link'
  | 'energy_meal_quality'
  | 'cycle_phase_correlation';

export interface BehaviorPattern {
  id: string;
  type: BehaviorPatternType;
  confidence: number; // 0-1
  description: string;
  evidenceDates: string[]; // YYYY-MM-DD
  firstDetected: string; // ISO 8601
  lastDetected: string; // ISO 8601
  occurrenceCount: number;
}

export interface PatternInsight {
  id: string;
  patternId: string;
  observationText: string;
  generatedAt: string; // ISO 8601
  shownAt?: string;
  acknowledgedAt?: string;
  dismissedAt?: string;
}

export interface VulnerabilityWindow {
  dayOfWeek: number; // 0-6, 0=Sunday
  startHour: number; // 0-23
  endHour: number; // 0-23
  triggerType: BehaviorPatternType;
  confidence: number; // 0-1
}

// ─── Notifications ───────────────────────────────────────

export type NotificationCategory =
  | 'pattern_alert'
  | 'meal_reminder'
  | 'evening_reflection'
  | 'morning_briefing'
  | 'weekly_report';

export interface NotificationPreferences {
  enabled: boolean;
  quietHoursStart: string; // HH:MM (default "22:00")
  quietHoursEnd: string; // HH:MM (default "07:00")
  categoryToggles: Record<NotificationCategory, boolean>;
  frequencyCap: number; // max per day (default 2)
}

export interface NotificationLogEntry {
  id: string;
  category: NotificationCategory;
  title: string;
  sentAt: string; // ISO 8601
  tappedAt?: string; // ISO 8601
  patternId?: string; // link to triggering pattern
}

// ─── Cycle Module ───────────────────────────────────────

export type CyclePhase =
  | 'menstrual'      // Day 1-5: period
  | 'follicular'     // Day 6-13: rising energy
  | 'ovulatory'      // Day 14-16: peak energy
  | 'luteal';        // Day 17-28: hunger increases, energy dips

export interface CycleLog {
  id: string;
  date: string; // YYYY-MM-DD
  periodStart: boolean;
  symptoms?: CycleSymptom[];
  notes?: string;
}

export type CycleSymptom =
  | 'cramps'
  | 'bloating'
  | 'fatigue'
  | 'headache'
  | 'mood_changes'
  | 'breast_tenderness'
  | 'increased_hunger'
  | 'low_energy'
  | 'irritability'
  | 'difficulty_sleeping';

export interface CyclePreferences {
  enabled: boolean;
  averageCycleLength: number; // days (default 28)
  averagePeriodLength: number; // days (default 5)
  lastPeriodStart?: string; // YYYY-MM-DD
  sourcePreference: 'manual' | 'healthkit';
}

export interface CyclePhaseInfo {
  phase: CyclePhase;
  dayInCycle: number;
  cycleLength: number;
  nutritionNote: string; // Observation-only, e.g. "Hunger tends to increase in this phase — this is normal"
  exerciseNote: string; // Phase-appropriate movement suggestion
  confidence: number; // 0-1 (lower when far from last period start)
}

// ─── Content Sharing ───────────────────────────────────

export interface ShareContent {
  title: string;
  message: string;
  hashtags?: string[];
}

export type ContentChannelName =
  | 'instagram'
  | 'tiktok'
  | 'email'
  | 'blog'
  | 'community';

export type ContentType =
  | 'recipe'
  | 'lesson_tip'
  | 'craving_redirect'
  | 'behavioral_insight'
  | 'weekly_tip';

export interface ContentChannel {
  name: ContentChannelName;
  format: string;
  cadence: string;
}

export interface ContentCalendarDay {
  dayOfWeek: number; // 0=Sunday
  contentType: ContentType;
  source: string;
}

// ─── Community ────────────────────────────────────────────

export interface CommunityUser {
  id: string;
  displayName: string;
  createdAt: string;
}

export interface CommunityThread {
  id: string;
  title: string;
  authorId: string | null;
  authorDisplayName?: string;
  isWeeklyPrompt: boolean;
  isPinned: boolean;
  createdAt: string;
  lastPostAt: string;
  postCount?: number;
}

export interface CommunityPost {
  id: string;
  threadId: string;
  authorId: string | null;
  authorDisplayName?: string;
  content: string;
  parentId: string | null;
  isDeleted: boolean;
  createdAt: string;
  replies?: CommunityPost[];
}

export interface CreatePostResult {
  post: CommunityPost;
  crisisDetected: boolean;
}

// ─── Subscription / Revenue ────────────────────────────────

export interface SubscriptionStatus {
  isPremium: boolean;
  entitlement: 'free' | 'premium';
  expiresAt?: string; // ISO date
}

export interface PurchaseResult {
  success: boolean;
  cancelled: boolean;
  error?: string;
}

export type PremiumFeature =
  | 'lessons_extended'
  | 'photo_meal_logging'
  | 'coach_unlimited'
  | 'healthkit_sync'
  | 'pattern_insights'
  | 'cycle_tracking'
  | 'plateau_protocols'
  | 'lean_mass_score'
  | 'progress_photos';

// ─── Plateau Detection ──────────────────────────────────

export type PlateauStatus = 'none' | 'possible' | 'confirmed' | 'resolved';

export interface PlateauDetection {
  status: PlateauStatus;
  startDate: string;           // ISO date when plateau began
  durationDays: number;
  weightRange: {
    min: number;               // kg
    max: number;               // kg
    change: number;            // max - min
  };
  diagnostics: PlateauDiagnostics;
  detectedAt: string;          // ISO timestamp
  resolvedAt?: string;
}

export interface PlateauDiagnostics {
  pointsAdherence: number;    // 0-1 (% of days on target)
  proteinAdequacy: number;    // 0-1 (% of days hitting protein target)
  loggingConsistency: number; // 0-1 (% of days with meal logs)
  sleepStress?: 'ok' | 'flagged'; // from EMA data if available
}

export type PlateauProtocol =
  | 'diet_break'              // Maintenance calories for 1 week
  | 'timing_shift'            // Adjust meal timing
  | 'protein_increase'        // Bump protein target
  | 'celebrate_maintenance';  // "This IS maintenance — congratulations"

export interface PlateauRecommendation {
  protocol: PlateauProtocol;
  title: string;
  description: string;
  durationDays: number;
  adjustments?: {
    pointsBudget?: number;    // New temporary budget
    proteinTargetG?: number;  // New temporary target
  };
}

// ─── Weekly Report ──────────────────────────────────────

export interface WeeklyReport {
  weekStartDate: string;       // YYYY-MM-DD (Monday)
  weekEndDate: string;         // YYYY-MM-DD (Sunday)
  generatedAt: string;         // ISO timestamp

  // Weight
  weightTrend: 'down' | 'stable' | 'up' | 'insufficient_data';
  weightStart?: number;        // kg, start of week
  weightEnd?: number;          // kg, end of week
  weightChange?: number;       // kg, negative = loss

  // Adherence
  pointsAdherence: number;     // 0-1
  proteinConsistency: number;  // 0-1
  loggingDays: number;         // 0-7
  vegetableServings: number;   // total for week
  waterGlasses: number;        // total for week

  // Stability
  stabilityTrend: {
    weight: number;            // average 1-5
    energy: number;
    appetite: number;
    emotionalCalm: number;
  } | null;

  // Behavioral
  topInsight?: string;         // Best pattern insight of the week
  plateauStatus: PlateauStatus;

  // Wins + Focus
  wins: string[];              // Auto-detected, max 3
  focus: string | null;        // From patterns, max 1
}

// ─── Progress Photos ────────────────────────────────────

export interface ProgressPhoto {
  id: string;
  date: string;              // YYYY-MM-DD
  type: 'front' | 'side';
  uri: string;               // Local file URI
  weight?: number;           // Weight at time of photo
  note?: string;
  createdAt: string;
}

// ─── Lean Mass Protection ───────────────────────────────

export interface LeanMassScore {
  score: number;               // 0-100
  components: {
    proteinAdequacy: number;   // 0-40 points
    rateOfLoss: number;        // 0-30 points
    mealConsistency: number;   // 0-30 points
  };
  rating: 'excellent' | 'good' | 'attention' | 'concern';
  description: string;
}

// ─── Rate of Loss ───────────────────────────────────────

export interface RateOfLoss {
  weeklyRate: number;          // kg/week (positive = losing)
  isRapid: boolean;            // >1kg/week
  consecutiveRapidWeeks: number;
  shouldAlert: boolean;        // true when 2+ consecutive rapid weeks
  message: string | null;
}

// ─── Lapse Detection ────────────────────────────────────

export type LapseStatus = 'active' | 'gentle_nudge' | 'return_protocol' | 'unknown';

export interface LapseInfo {
  status: LapseStatus;
  daysWithoutLogging: number;
  lastLogDate: string | null;
  lastWeight: number | null;
}

// ─── Goal Tracking ──────────────────────────────────────

export interface GoalStatus {
  achieved: boolean;
  withinRange: boolean;      // within 1kg of target
  currentWeight: number;
  targetWeight: number;
  difference: number;        // kg
  achievedDate?: string;
}

export type GoalTransition = 'new_target' | 'maintenance' | 'body_composition';
