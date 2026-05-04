# ReturnMethod — Phase 7: Behavioral Moat + Lightweight Tracking (Sprints 14-16)

> Paste this entire prompt into a new Claude Code chat.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first for full project reference.
> Complete Sprint 13 (Investor Demo) before starting this phase.

---

## Ground Truth (Phase 7 entry state — Sprint 13 + Sprint 17 complete)

| Item | Value |
|------|-------|
| Tests | 887 / 50 suites ✅ |
| TypeScript | Zero errors ✅ |
| Sprint 13 | Investor demo ready, cold-start fix, backend keep-alive, analytics events, App Store metadata ✅ |
| Sprint 17 | Open Food Facts API, barcode scanner, user-created foods, search merge ✅ |
| Version | v1.1.0 |
| TestFlight | Build 13 live (new build needed for Sprint 13/17 changes) |
| Auth | Supabase Auth + Apple Sign-In ✅ |
| Revenue | RevenueCat, SubscriptionContext, useFeatureGate, paywall screen ✅ |
| Behavioral | EMA, pattern recognition, insights engine, JITAI delivery, vulnerability windows ✅ |
| Health | HealthKit weight read/write, steps, active calories ✅ |
| Food | 344 UK foods + user-created foods + OFF barcode API ✅ |
| Backend | https://returnmethod-api.onrender.com (keep-alive ping active) ✅ |

### Codebase anchors

| What | Where |
|------|-------|
| Type system | `src/types/index.ts` |
| Theme | `useTheme()` from `src/theme/ThemeContext.tsx` |
| Storage service | `src/services/storage.ts` (CRUD for DailyLog, Profile, etc.) |
| Secure storage | `src/services/secure-storage.ts` (MMKV + SecureStore for PHI) |
| Pattern recognition | `src/services/pattern-recognition.ts` (sliding-window co-occurrence) |
| Insights engine | `src/services/insights.ts` (pattern -> observation-only text) |
| HealthKit service | `src/services/health-data.ts` / `.ios.ts` / `.android.ts` |
| Notifications | `src/services/notifications.ts` (expo-notifications wrapper) |
| JITAI scheduler | `src/services/jitai-scheduler.ts` |
| Coach service | `src/services/coach.ts` (Claude API streaming) |
| Feature gate | `src/hooks/useFeatureGate.ts` |
| Analytics | `src/services/analytics.ts` (PostHog) |
| DailyLog type | `src/types/index.ts:82` — date, pointsConsumed, proteinPalms, meals, stabilityScores, weight |
| UserProfile type | `src/types/index.ts:1` — currentWeight, targetWeight, pointsBudget, proteinTargetG |

---

## Phase 7 Goal

**Deepen what makes ReturnMethod unique.** Build the features no competitor has — plateau intelligence, return protocol, weekly insights, lean mass protection — while adding lightweight tracking (progress photos) that feeds the behavioral engine.

This phase has three sprints:

```
Sprint 14 — Plateau Intelligence + Weekly Report (~3 weeks)
Sprint 15 — Return Protocol + Transition Engine (~2 weeks)
Sprint 16 — Progress Photos + Rate-of-Loss Protection (~2 weeks)
```

**Phase 7 exit criteria:** 60+ new tests, all gaps G2/G6/G7 addressed, weekly report and plateau detection live.

---

## Critical Design Rules (carry forward)

1. **TDD-first** — write failing test before each service function
2. **No shame language** — no urgency, no pressure, no dark patterns
3. **Empathy-first UX** — design for overwhelmed users
4. **HIPAA-ready** — weight data is PHI, encrypt at rest, no PHI in analytics/logs
5. **Zero `any` types** — TypeScript strict mode throughout
6. **Observation-only tone** — insights say "You tend to..." never "You should..."
7. Run `npx tsc --noEmit` after every set of changes
8. Run `npx jest --no-coverage` after every sub-task

---

## SPRINT 14 — Plateau Intelligence + Weekly Report

### 14.1 — Plateau Detection Types

Add to `src/types/index.ts`:

```typescript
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
```

**Test first:** `__tests__/services/plateau-detection.test.ts` — verify type imports compile.

---

### 14.2 — Plateau Detection Algorithm

Create `src/services/plateau-detection.ts`:

**Core logic:**
1. Takes an array of weight entries (date + kg) from the last 28 days
2. Rolling 21-day window analysis
3. **Possible plateau:** weight variance ≤ 0.3kg over 10+ days
4. **Confirmed plateau:** weight variance ≤ 0.2kg over 14+ days with ≥70% logging consistency
5. Multi-variable diagnostics: check points adherence, protein adequacy, EMA stress/sleep data
6. Returns `PlateauDetection` with diagnostics

**Functions to implement:**

```typescript
// Core detection
export function detectPlateau(
  weightEntries: Array<{ date: string; weight: number }>,
  dailyLogs: DailyLog[],
  profile: UserProfile,
  emaResponses?: EMAResponse[]
): PlateauDetection;

// Protocol recommendations
export function getPlateauRecommendations(
  detection: PlateauDetection,
  profile: UserProfile
): PlateauRecommendation[];

// Helper: calculate weight variance over a window
export function calculateWeightVariance(
  entries: Array<{ date: string; weight: number }>,
  windowDays: number
): { min: number; max: number; change: number; stdDev: number };

// Helper: build diagnostics from logs
export function buildDiagnostics(
  dailyLogs: DailyLog[],
  profile: UserProfile,
  emaResponses?: EMAResponse[]
): PlateauDiagnostics;
```

**Protocol selection logic:**
- If points adherence < 0.7 → `timing_shift` (they're not following plan closely enough for a protocol change)
- If protein adequacy < 0.6 → `protein_increase`
- If weight within 2kg of target AND losing for 8+ weeks → `celebrate_maintenance`
- Otherwise → `diet_break` (the metabolic adaptation response)

**Tests (TDD — write FIRST):** `__tests__/services/plateau-detection.test.ts`
- No plateau when losing consistently (weight dropping week over week)
- Possible plateau at 10 days of ≤0.3kg change
- Confirmed plateau at 14 days of ≤0.2kg change
- No plateau when logging < 70% of days (insufficient data)
- Correct diagnostics: high adherence + high protein = diet break
- Correct diagnostics: low protein = protein increase
- Correct diagnostics: near target weight = celebrate maintenance
- Edge: fewer than 5 weight entries returns `status: 'none'`
- Edge: all entries on same day
- Variance calculation accuracy

Target: **12+ tests**

---

### 14.3 — Plateau Integration with Coach + Insights

**Coach context:** In `src/services/coach.ts`, extend the system prompt builder to include plateau status when detected:

```
[PLATEAU CONTEXT]
User has been in a weight plateau for {X} days.
Weight has been between {min}kg and {max}kg.
Diagnostics: points adherence {X}%, protein {X}%, logging {X}%.
Recommended protocol: {protocol description}.
Frame this conversationally — "I noticed your weight has been steady..." 
Do not alarm. A plateau is normal and can be positive.
```

**Insights integration:** In `src/services/insights.ts`, add a plateau insight template that surfaces the observation-only message: "Your weight has been steady for about 3 weeks. That can mean a lot of things — and most of them are fine."

**Tests:** 3 tests — coach context includes plateau, insight generated for confirmed plateau, no insight for possible plateau.

---

### 14.4 — Weekly Report Service

Create `src/services/weekly-report.ts`:

**Functions:**

```typescript
// Generate report from the last 7 days of data
export async function generateWeeklyReport(
  weekStartDate: string  // YYYY-MM-DD, should be a Monday
): Promise<WeeklyReport>;

// Auto-detect wins from the week's data
export function detectWins(
  dailyLogs: DailyLog[],
  profile: UserProfile,
  previousReport?: WeeklyReport
): string[];

// Determine focus area from patterns
export function determineFocus(
  patterns: BehaviorPattern[],
  insights: PatternInsight[]
): string | null;

// Calculate weight trend from entries
export function calculateWeightTrend(
  entries: Array<{ date: string; weight: number }>
): 'down' | 'stable' | 'up' | 'insufficient_data';
```

**Win detection rules (auto-detect up to 3):**
- "Logged meals every day this week" (if loggingDays === 7)
- "Hit your protein target X out of 7 days" (if proteinConsistency > 0.7)
- "Stayed within your points budget most days" (if pointsAdherence > 0.8)
- "Ate vegetables with most meals" (if vegetableServings > 10)
- "Returned to structure after a slip" (if any day has `returnedToStructure: true`)
- "Weight trending in the right direction" (if weightTrend === 'down' and user has weight loss goal)
- "Stability scores improving" (if average stability > previous week)
- Pick the 3 most impactful/relevant

**Focus determination:**
- Use the most recent unacknowledged pattern insight
- If none, use the weakest adherence metric ("This week, protein was your lowest area — no pressure, just something to notice")
- Observation-only tone, always

**Tests (TDD — write FIRST):** `__tests__/services/weekly-report.test.ts`
- Generates complete report from 7 days of logs
- Weight trend: down when losing
- Weight trend: stable when ±0.2kg
- Weight trend: up when gaining
- Weight trend: insufficient data when < 2 entries
- Win detection: perfect logging week
- Win detection: high protein consistency
- Win detection: returned to structure after slip
- Focus: picks weakest metric
- Focus: null when everything is great
- Handles empty week (no logs)
- Points adherence calculation

Target: **12+ tests**

---

### 14.5 — Weekly Report Screen

Create `app/weekly-report.tsx`:

**Design:**
- Full-screen modal (pushed from Progress tab or notification tap)
- Calm gradient header with week date range
- Weight trend arrow (↓ green, → grey, ↑ amber — NOT red, no shame)
- Adherence bars: points, protein, logging days (horizontal bars, muted colors)
- Stability score mini-chart (4 metrics, sparkline or small gauge)
- "3 Wins" section — green checkmarks, celebration tone
- "1 Focus" section — amber dot, observation tone
- Plateau status card (if plateau detected) — links to coach for discussion
- "Share" button — exports as image card (use `react-native-view-shot` if available, or simple text share via `content-sharing.ts`)

**Color rules:**
- Green = positive/achieved
- Amber = attention/focus
- NEVER red = failure/shame
- Use theme colors from `useTheme()`

**No premium gate** — weekly reports should be available to all users to demonstrate value.

---

### 14.6 — Weekly Report Notification

Add to notification infrastructure:

```typescript
// Schedule every Sunday at 7pm local time
export async function scheduleWeeklyReportNotification(): Promise<void>;
```

- Title: "Your week in review"
- Body: "Your weekly report is ready. See how your week went."
- Tap action: opens `app/weekly-report.tsx`
- Respects notification preferences toggle
- Only schedules if user has completed at least 1 week of logging

**Tests:** 2 tests — notification scheduled correctly, not scheduled if < 7 days of data.

---

### Sprint 14 Checkpoint

After completing 14.1–14.6:
- [ ] Run `npx tsc --noEmit` — zero errors
- [ ] Run `npx jest --no-coverage` — all pass, 25+ new tests
- [ ] Plateau detection works for confirmed/possible/none scenarios
- [ ] Weekly report generates from real data structure
- [ ] Report screen renders with theme support

---

## SPRINT 15 — Return Protocol + Transition Engine

### 15.1 — Lapse Detection Service

Create `src/services/lapse-detection.ts`:

**Functions:**

```typescript
export type LapseStatus = 'active' | 'gentle_nudge' | 'return_protocol' | 'unknown';

export interface LapseInfo {
  status: LapseStatus;
  daysWithoutLogging: number;
  lastLogDate: string | null;
  lastWeight: number | null;
}

// Check how many consecutive days without meal logging
export async function detectLapse(): Promise<LapseInfo>;

// Determine if Return Protocol should trigger on next app open
export async function shouldTriggerReturnProtocol(): Promise<boolean>;
```

**Logic:**
- 0-2 days without logging → `active` (normal — weekends, busy days)
- 3-6 days → `gentle_nudge` (coach message opportunity: "No pressure — whenever you're ready")
- 7+ days → `return_protocol` (trigger welcome-back flow on next open)
- Cannot determine → `unknown`

**Notification integration:**
- At 3 days: schedule a gentle notification (if notifications enabled): "No pressure at all. Whenever you're ready, the app is here."
- At 7 days: no notification — wait for them to open the app. Chasing is anti-pattern.

**Tests (TDD):** `__tests__/services/lapse-detection.test.ts`
- Active when logged yesterday
- Active when logged 2 days ago
- Gentle nudge at 3 days
- Return protocol at 7 days
- Unknown when no logs exist at all
- Correct lastLogDate and lastWeight
- shouldTriggerReturnProtocol returns true at 7+ days

Target: **8+ tests**

---

### 15.2 — Return Protocol Screen

Create `app/return-protocol.tsx`:

**Design principles:**
- This is the MOST empathy-critical screen in the entire app
- Zero shame, zero guilt, zero "where have you been"
- Warm, welcoming, celebratory that they returned
- "You're here. That's the method working."

**Flow:**
1. **Welcome back** — "Hey. You're here. That's what matters."
   - Show days away (but not prominently — small text)
   - Show last logged weight if available
2. **3-step re-ramp** (presented as gentle suggestions, not requirements):
   - Day 1: "Just log one meal. That's it."
   - Day 2: "Try to hit your protein target."
   - Day 3: "Back to your full rhythm whenever it feels right."
3. **Adjust if needed** — If weight has changed by >2kg since last log:
   - "Your body may have shifted. Want to update your starting point?"
   - Button to recalculate points budget from new weight (uses onboarding algorithm)
4. **Skip option** — "I'm good, take me to the app" — always available, prominent
5. **Coach prompt** — "Want to talk through what happened?" → opens Coach tab

**Storage:**
- Save `rm_return_protocol_shown` with date to avoid showing again within same lapse
- Track re-ramp progress: Day 1/2/3 completion

**No premium gate.** This is a core coping feature.

---

### 15.3 — Goal-Achieved Transition

Add to `src/services/goal-tracking.ts` (new file):

```typescript
export interface GoalStatus {
  achieved: boolean;
  withinRange: boolean;      // within 1kg of target
  currentWeight: number;
  targetWeight: number;
  difference: number;        // kg
  achievedDate?: string;
}

export async function checkGoalStatus(): Promise<GoalStatus>;

export type GoalTransition = 'new_target' | 'maintenance' | 'body_composition';

export function getTransitionOptions(status: GoalStatus): GoalTransition[];
```

**UI:** Surface a card on the Home screen when `withinRange` is true:
- "You're within 1kg of your target. Amazing."
- Three options: "Set a new target" / "Enter maintenance rhythm" / "Focus on body composition"
- Coach congratulates and explains the transition
- Tapping an option triggers the appropriate profile update

**Tests:** `__tests__/services/goal-tracking.test.ts`
- Goal achieved when weight ≤ target
- Within range at +0.5kg
- Not within range at +1.5kg
- Correct transition options offered

Target: **5+ tests**

---

### 15.4 — Program Completion Transition

When `lessonProgress` shows Week 12 Day 7 complete:

**Home card:** "You've completed the 12-week program."
- "This isn't an ending — it's a shift."
- Options: "Revisit favourite lessons" / "Enter maintenance rhythm" / "Explore community"
- Card is dismissable but reappears once per week until an option is chosen

**Implementation:** Check lesson completion in Home screen's data loading. Simple conditional card — no new service needed.

**Tests:** 2 tests — card shown when W12D7 complete, not shown when incomplete.

---

### Sprint 15 Checkpoint

After completing 15.1–15.4:
- [ ] Run `npx tsc --noEmit` — zero errors
- [ ] Run `npx jest --no-coverage` — all pass, 20+ new tests
- [ ] Lapse detection correctly identifies 3-day and 7-day thresholds
- [ ] Return Protocol screen renders with empathetic copy
- [ ] Goal-achieved card shows when weight is within target range

---

## SPRINT 16 — Progress Photos + Rate-of-Loss Protection

### 16.1 — Progress Photo Service

Create `src/services/progress-photos.ts`:

```typescript
export interface ProgressPhoto {
  id: string;
  date: string;              // YYYY-MM-DD
  type: 'front' | 'side';
  uri: string;               // Local file URI
  weight?: number;           // Weight at time of photo
  note?: string;
  createdAt: string;
}

// CRUD
export async function saveProgressPhoto(photo: Omit<ProgressPhoto, 'id' | 'createdAt'>): Promise<ProgressPhoto>;
export async function getProgressPhotos(): Promise<ProgressPhoto[]>;
export async function getPhotosByMonth(yearMonth: string): Promise<ProgressPhoto[]>; // "2026-04"
export async function deleteProgressPhoto(id: string): Promise<void>;

// Comparison
export function getComparisonPair(
  photos: ProgressPhoto[],
  type: 'front' | 'side'
): { earliest: ProgressPhoto; latest: ProgressPhoto } | null;
```

**Storage:** Use `secure-storage.ts` (encrypted) — progress photos are PHI-adjacent body data.
- Store photo metadata in MMKV
- Photos stay as local files (expo-image-picker saves to app directory)
- NO cloud upload — HIPAA compliance

**Photo capture:** Use `expo-image-picker` (already installed):
- Camera and library options
- Compress to reasonable size (max 1200px width)
- Prompt monthly: "Would you like to take a progress photo this month?" (notification, dismissable)

**Tests (TDD):** `__tests__/services/progress-photos.test.ts`
- Save and retrieve photo
- Get photos by month
- Delete photo
- Comparison pair: returns earliest and latest of same type
- Comparison pair: null when fewer than 2 photos
- Photo metadata encrypted in storage

Target: **7+ tests**

---

### 16.2 — Progress Photos UI

Add to Progress tab (`app/(tabs)/progress.tsx`):

**Section:** "Your Journey" — below weight chart, above stability scores
- Monthly thumbnail grid (most recent month expanded, older months collapsed)
- Tap thumbnail → full-screen view with date, weight, note
- "Compare" button → side-by-side earliest vs latest (same type)
- "Take Photo" FAB or button → expo-image-picker (camera or library)
- Empty state: "Photos help you see changes the scale can't measure. Completely private — never uploaded."

**Privacy emphasis:**
- Badge: "Private — stored only on your device"
- No share button for photos (unlike weekly report)
- Encrypted storage indicator

---

### 16.3 — Rate-of-Loss Alert Service

Create `src/services/rate-of-loss.ts`:

```typescript
export interface RateOfLoss {
  weeklyRate: number;          // kg/week (positive = losing)
  isRapid: boolean;            // >1kg/week
  consecutiveRapidWeeks: number;
  shouldAlert: boolean;        // true when 2+ consecutive rapid weeks
  message: string | null;
}

export function calculateRateOfLoss(
  weightEntries: Array<{ date: string; weight: number }>,
  windowWeeks?: number         // default 4
): RateOfLoss;
```

**Alert logic:**
- Calculate weekly rate from exponential moving average (not raw day-to-day)
- Rapid = >1kg/week average
- Alert when 2+ consecutive weeks of >1kg/week loss
- Message (observation tone): "You're losing weight quite quickly — around {X}kg per week. Rapid loss can include muscle alongside fat. You might consider increasing your protein or easing your deficit slightly."

**Coach integration:** When `shouldAlert`, add to coach context:
```
[RATE OF LOSS ALERT]
User is losing weight rapidly (~{X}kg/week for {N} consecutive weeks).
Gently mention this if relevant. Emphasize protein importance.
Do not alarm — frame as information to consider.
```

**Tests (TDD):** `__tests__/services/rate-of-loss.test.ts`
- Normal rate (0.5kg/week): no alert
- Rapid rate (1.2kg/week for 1 week): no alert yet
- Rapid rate (1.2kg/week for 2 weeks): should alert
- Rapid rate (1.5kg/week for 3 weeks): should alert, correct message
- Insufficient data: no alert
- Rate calculation with noisy data (daily fluctuations smoothed)

Target: **7+ tests**

---

### 16.4 — Lean Mass Protection Score v1

Create `src/services/lean-mass-score.ts`:

```typescript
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

export function calculateLeanMassScore(
  dailyLogs: DailyLog[],
  profile: UserProfile,
  weightEntries: Array<{ date: string; weight: number }>,
  windowDays?: number          // default 14
): LeanMassScore;
```

**Scoring:**
- **Protein adequacy (0-40):** % of days hitting protein target × 40
- **Rate of loss (0-30):** 30 points if ≤0.5kg/week, sliding down to 0 if ≥1.5kg/week
- **Meal consistency (0-30):** % of days with 3+ logged meals × 30

**Ratings:**
- 80-100: "excellent" — "Your lean mass protection looks strong"
- 60-79: "good" — "You're doing well at protecting lean mass"
- 40-59: "attention" — "Your lean mass score could use some attention — protein and consistency help"
- 0-39: "concern" — "Consider increasing protein and slowing your rate of loss"

**UI:** Add to Progress tab as a gauge/ring with score, rating label, and description. Tap to expand component breakdown.

**Coach integration:** Include score in coach context when < 60.

**Tests (TDD):** `__tests__/services/lean-mass-score.test.ts`
- Perfect score (100): high protein, slow loss, consistent meals
- Excellent range (80+)
- Attention range: low protein drags score down
- Concern range: rapid loss + low protein
- Edge: no weight entries = 30/30 for rate (no penalty)
- Edge: no daily logs = 0 score
- Component breakdown adds up to total

Target: **8+ tests**

---

### Sprint 16 Checkpoint

After completing 16.1–16.4:
- [ ] Run `npx tsc --noEmit` — zero errors
- [ ] Run `npx jest --no-coverage` — all pass, 15+ new tests
- [ ] Progress photos save/load/delete with encryption
- [ ] Rate-of-loss alerts trigger correctly at 2+ rapid weeks
- [ ] Lean mass score calculates with correct component weighting

---

## Phase 7 Final Verification

After all three sprints:

```bash
npx tsc --noEmit          # Must be zero errors
npx jest --no-coverage    # All tests pass, 60+ new tests total
```

### New files created:
- `src/services/plateau-detection.ts`
- `src/services/weekly-report.ts`
- `src/services/lapse-detection.ts`
- `src/services/goal-tracking.ts`
- `src/services/progress-photos.ts`
- `src/services/rate-of-loss.ts`
- `src/services/lean-mass-score.ts`
- `app/weekly-report.tsx`
- `app/return-protocol.tsx`
- `__tests__/services/plateau-detection.test.ts`
- `__tests__/services/weekly-report.test.ts`
- `__tests__/services/lapse-detection.test.ts`
- `__tests__/services/goal-tracking.test.ts`
- `__tests__/services/progress-photos.test.ts`
- `__tests__/services/rate-of-loss.test.ts`
- `__tests__/services/lean-mass-score.test.ts`

### Modified files:
- `src/types/index.ts` — PlateauDetection, WeeklyReport, ProgressPhoto, LeanMassScore types
- `src/services/coach.ts` — plateau context, rate-of-loss context, lean mass context
- `src/services/insights.ts` — plateau insight template
- `src/services/storage.ts` — weekly report + progress photo + plateau storage keys
- `src/services/notifications.ts` — weekly report notification, lapse nudge, photo reminder
- `app/(tabs)/progress.tsx` — progress photos section, lean mass score gauge
- `app/(tabs)/index.tsx` — goal-achieved card, program-completion card, plateau insight card

### Coverage by gap/opportunity:
- **G2 Plateau Detection:** FULL — algorithm + diagnostics + protocols + coach integration
- **G6 Crash Diet Prevention:** FULL — rate-of-loss alerts + lean mass protection score
- **G7 Transition Moments:** CORE — lapse detection + return protocol + goal-achieved + program completion
- **G9 Maintenance:** PARTIAL — goal-achieved transition seeds maintenance mode
- **O2 Plateau Detection:** FULL
- **O4 Return Protocol:** FULL
- **O5 Lean Mass Score:** v1
- **O6 Transitions:** CORE
- **O8 Weekly Report:** FULL
- **M4 Progress Photos:** FULL
- **M5 Weekly Summary:** FULL

### Premium gates:
- Weekly report: **FREE** (demonstrates value, drives upgrades)
- Return protocol: **FREE** (core coping feature, never paywalled)
- Progress photos: **PREMIUM** (storage + comparison features)
- Plateau detection: **FREE** (insight generation), **PREMIUM** (protocol recommendations)
- Lean mass score: **PREMIUM** (advanced metric)
- Rate-of-loss alerts: **FREE** (safety feature)
