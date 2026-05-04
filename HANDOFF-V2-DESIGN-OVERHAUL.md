# ReturnMethod v2.0 — Design System Overhaul

> Paste this entire document into a fresh Claude Code conversation. It contains everything needed to execute the redesign. Zero prior context required.

---

## WHO YOU ARE

You are rebuilding the design system and UX architecture of ReturnMethod, a React Native (Expo SDK 55) behavioral weight management app. The app exists and works — 887 tests, 50 suites, zero TS errors, Build 15 on TestFlight. You are not starting from scratch. You are transforming how it looks, feels, and adapts to each user.

**Read CLAUDE.md first** — it has the full technical context, file paths, and project structure.

---

## THE THREE DESIGN PRINCIPLES

Every micro-decision in this app flows from these three ideas:

**1. THE APP IS A MIRROR OF THE SKY**
The interface reflects the world outside. Morning light, afternoon warmth, evening quiet, night stillness. The color palette shifts with the user's local time of day. When the UI matches the environment, the nervous system doesn't need to "switch contexts." This reduces cognitive load below conscious thought.

**2. THE APP KNOWS WHO YOU ARE**
If you have PCOS, the app doesn't show generic advice — it shows what matters for your body. If you're building muscle, the language shifts. If you're managing diabetes, the timing advice changes. Every irrelevant screen or recommendation is a tiny betrayal of trust. The user should never see something that isn't for them.

**3. THE APP DOES THINGS FOR YOU**
A wellness app that requires effort to use will be abandoned. The coach logs meals from voice. The home screen tells you what's next without asking. The monthly report synthesizes insights you didn't know you had. The user's only job is to live their life — the app observes, supports, and reflects.

---

## WHAT WAS DECIDED (Complete Design Spec)

### 1. CIRCADIAN UI — Time-of-Day Adaptive Gradients

The ENTIRE app background is a soft gradient that shifts with the user's local time. This is the DEFAULT and ONLY mode. There is no light/dark toggle. The circadian system IS the app. (If users want permanent darkness, they use iOS/Android system dark mode which overrides at the OS level.)

**7 Time States with Gradient Definitions (top → mid → bottom):**

```
DAWN (5:00–7:59)
  Top:    #C8D6E5  (soft sky blue)
  Mid:    #DFE6ED  (misty lavender-grey)
  Bottom: #EDE8E2  (warm cream)
  Text primary:   #2C3E50
  Text secondary:  #5C6B7A
  Surface: rgba(255, 255, 255, 0.75)

MORNING (8:00–10:59)
  Top:    #F5E6D3  (warm peach cream)
  Mid:    #FAF0E6  (linen)
  Bottom: #FFFBF5  (near-white warm)
  Text primary:   #2C3E50
  Text secondary:  #5C6B7A
  Surface: rgba(255, 255, 255, 0.80)

MIDDAY (11:00–13:59)
  Top:    #FFF3D6  (soft gold)
  Mid:    #FFFAED  (warm white-gold)
  Bottom: #FFFDF7  (brightest warm white)
  Text primary:   #2D2810
  Text secondary:  #7A7050
  Surface: rgba(255, 255, 255, 0.82)

AFTERNOON (14:00–16:59)
  Top:    #F7DFC3  (amber warmth)
  Mid:    #FAE8D4  (golden cream)
  Bottom: #FDF4EB  (warm cream)
  Text primary:   #302418
  Text secondary:  #7A6548
  Surface: rgba(255, 255, 255, 0.78)

EVENING (17:00–19:59)
  Top:    #E8A87C  (soft terracotta-sunset)
  Mid:    #F0C4A8  (peach-rose)
  Bottom: #F5DDD0  (blush cream)
  Text primary:   #3A2020
  Text secondary:  #7A5050
  Surface: rgba(255, 255, 255, 0.72)

NIGHT-EARLY (20:00–22:59)
  Top:    #2A2040  (deep violet)
  Mid:    #3A2850  (dusty purple)
  Bottom: #2D2040  (warm dark)
  Text primary:   #E8E0F0
  Text secondary:  #A898B8
  Surface: rgba(255, 255, 255, 0.08)

NIGHT-DEEP (23:00–4:59)
  Top:    #1A1428  (deep indigo)
  Mid:    #201830  (near-black warm)
  Bottom: #1A1428  (deep indigo)
  Text primary:   #D8D0E8
  Text secondary:  #8878A0
  Surface: rgba(255, 255, 255, 0.06)
```

**Transition rule:** Gradients interpolate smoothly over 30 minutes at each boundary using `react-native-reanimated` `interpolateColor`. At 7:45am = 75% DAWN + 25% MORNING. By 8:15am = fully MORNING. Update calculation every 5 minutes (not every frame — battery).

**Component readability:** Content sits on frosted glass surfaces (semi-transparent cards with blur), NOT directly on the gradient. Text on the gradient itself (large headlines only) uses the phase-specific `textPrimary` — all combinations exceed WCAG AA (4.5:1 contrast ratio).

**Architecture:**
- The gradient is a full-screen `LinearGradient` (expo-linear-gradient, already installed) rendered at the root layout level, behind all tab content
- New `CircadianProvider` wraps the app, exposes `useCircadian()` hook
- Uses `Intl.DateTimeFormat().resolvedOptions().timeZone` for timezone detection
- The existing `ThemeContext` is simplified: no more light/dark/system toggle. It reads from CircadianProvider.

### 2. CONDITION-AWARE PERSONALIZATION (Profile Engine)

A pure function `buildPersonalizationConfig(profile: UserProfile)` that reads the user's health conditions and outputs a configuration object consumed by every screen. No backend branching — pure TypeScript derivation.

**Supported Conditions (Tier 1 — full app adaptation):**

| Condition | Type Key | Affects |
|---|---|---|
| PCOS | `pcos` | Food (iron-rich, anti-inflammatory, low-GI), coach (cycle-aware, hormonal empathy), notifications (iron reminders), progress (cycle regularity) |
| PCOD | `pcod` | Similar to PCOS with ovarian-specific context |
| Type 2 Diabetes | `type2_diabetes` | Food (low-GI only, portion control), coach (blood sugar framing, timing-critical), notifications (pre-meal reminders), progress (glucose stability) |
| Insulin Resistance | `insulin_resistance` | Food (low-GI, protein-first), coach (metabolic health framing), notifications (fasting window), progress (energy + weight) |
| High Cholesterol | `high_cholesterol` | Food (reduce sat fat, emphasize omega-3, fiber), coach (heart-health), notifications (omega-3 meal ideas), progress (heart-healthy meal count) |
| Hypothyroidism | `hypothyroidism` | Food (iodine-aware, selenium-rich), coach (energy-compassionate, metabolism patience), notifications (gentle pacing), progress (energy primary, weight secondary) |
| Hyperthyroidism | `hyperthyroidism` | Food (calorie-sufficient, calcium), coach (weight stability framing), notifications (regular meal reminders), progress (weight stability) |
| Anemia / Iron Deficiency | `anemia` | Food (iron-rich prioritized, vitamin C pairing), coach (energy empathy), notifications (iron-rich meal ideas), progress (energy tracking) |
| Menopause / Perimenopause | `menopause` | Food (calcium, D3, phytoestrogens), coach (hormonal change validation), notifications (sleep-aware), progress (energy + symptom score) |
| IBS / Digestive | `ibs` | Food (FODMAP-aware, trigger avoidance), coach (gut-health framing), notifications (gentle foods), progress (symptom-free days) |
| Celiac Disease | `celiac` | Food (strict gluten-free), coach (cross-contamination awareness), notifications (safe meal ideas), progress (adherence) |
| Hypertension | `hypertension` | Food (low sodium, DASH-aligned), coach (blood pressure awareness), notifications (sodium-aware swaps), progress (heart health) |
| Lean / Muscle Building | `lean_building` | Food (calorie surplus, 2g/kg protein), coach (performance language), notifications (post-workout protein), progress (lean mass + weight gain) |

**Tier 2 — Content + coach adaptation (safety gates):**

| Condition | Adaptation |
|---|---|
| Pregnancy (`pregnant`) | SAFETY GATE: No weight loss advice. Redirects to prenatal nutrition. Coach purely supportive. |
| Breastfeeding (`breastfeeding`) | Increased calorie floor (no deficit below 1800), hydration emphasis |
| Eating Disorder History (`eating_disorder_history`) | Removes ALL numerical displays (points, calories, weight). No logging pressure. Coach checks relationship with food. |

**Data model extension to UserProfile:**

```typescript
// Add to UserProfile in src/types/index.ts:
healthConditions: HealthCondition[];
primaryGoal: 'weight_loss' | 'weight_maintenance' | 'muscle_gain' | 'health_management';

export interface HealthCondition {
  type: HealthConditionType;
  severity?: 'mild' | 'moderate' | 'managed';
  medication?: boolean;
  details?: Record<string, string | number | boolean>;
}

export type HealthConditionType =
  | 'pcos' | 'pcod' | 'type2_diabetes' | 'insulin_resistance'
  | 'high_cholesterol' | 'hypothyroidism' | 'hyperthyroidism'
  | 'anemia' | 'menopause' | 'ibs' | 'celiac' | 'hypertension'
  | 'lean_building' | 'food_allergy';
```

**PersonalizationConfig output:**

```typescript
interface PersonalizationConfig {
  foodScoreModifiers: FoodScoreModifier[];     // Boost/penalize foods per condition
  coachContextBlocks: string[];                // Appended to coach system prompt
  homeMessageVariants: TimeAwareMessage[];     // Condition-specific home cards
  notificationVariants: NotificationTemplate[];// Condition-specific JITAI rules
  progressMetrics: MetricConfig[];             // What to show in progress/wrapped
  onboardingExtensions: OnboardingScreen[];    // Extra onboarding questions per condition
  hiddenFeatures: string[];                    // Features to hide (e.g., weight display for ED history)
  emphasizedFeatures: string[];                // Features to make prominent
}
```

**Onboarding branching:**
After basic info (name, gender, age, weight), Screen 4 asks:
> "Is there anything we should know about your body?"
Multi-select condition cards. Each selected condition adds 1-2 follow-up questions (medication, severity). Max 2 extra screens per condition.

### 3. GENDER-AWARE FEATURE ROUTING

Based on `UserProfile.gender` (`'female' | 'male' | 'other'`), the PersonalizationConfig adjusts feature visibility:

| Feature | female | male | other |
|---|---|---|---|
| Cycle tracking | Prominent | Hidden | Opt-in |
| Period logging | Visible | Hidden | Opt-in |
| Cycle-phase notifications | Active | Never | Opt-in |
| Workout/strength emphasis | Available | Prominent | Available |
| Protein target display | Standard | Elevated (larger) | Standard |
| Progress framing | Holistic (energy + weight + stability + cycle) | Performance (weight + protein + activity) | Custom (user chooses) |
| Monthly wrapped sections | Includes cycle analysis | Includes workout/protein analysis | User-selected |
| Coach default tone | Empathetic | Direct (encouraging, not toxic) | Empathetic |

Screens never check `profile.gender` directly — they read from PersonalizationConfig. One derivation, consumed everywhere.

### 4. VOICE COACH (Talk-to-Log)

The AI Coach is the universal entry point. Users can voice-log meals and the coach can launch any tool.

**Voice meal logging flow:**
1. User taps mic icon (on Coach screen or floating on Home)
2. Bottom sheet with waveform: "Listening..."
3. Speech-to-text converts in real-time (native on-device STT)
4. Text sent to Claude API with meal parsing instruction → returns structured JSON
5. App shows confirmation card with parsed items + estimated points
6. User taps "Log these" → saved to DailyLog.meals
7. Coach responds naturally: "Nice — protein first. Return continues."

**Coach-launchable tools:**
- "I'm eating at Nando's" → Restaurant Mode opens, pre-filtered to Nando's
- "I want to build a plate" → Plate Builder opens
- "What should I cook?" → Recipes open, filtered by history + condition
- "I'm craving chocolate" → Craving Redirector opens with chocolate selected

**Technical stack:**
- Speech-to-text: `@react-native-voice/voice` (native, free, offline) — requires dev build
- Meal parsing: New endpoint on existing backend proxy, or Claude tool_use in existing coach flow
- Tool launching: Extend existing `coach-actions.ts` with intent detection + router.push()

### 5. 3-TAB NAVIGATION

**Old:** Home | Learn | Eat | Coach | Progress (5 tabs)
**New:** Now | Journey | You (3 tabs)

**Now (Home):**
- Full circadian gradient background
- Personalized greeting + contextual card (time + condition + gender aware)
- Quick actions row: Voice Log, Plate Builder, Recipes, Eating Out (order shifts by time of day)
- Today's rhythm / stats below
- Mic button floating bottom-right

**Journey (Learn + Progress + Tools merged):**
- Top: 30-day rhythm dot visualization (condition-aware: PCOS users see cycle phase bands)
- Middle: Current lesson + lesson list
- Tools grid: Plate Builder, Recipe Library, Eating Out, Craving Helper, My Foods
- Bottom: Progress stats (condition-specific metrics)
- Monthly Wrapped card (appears day 1-3 of each month)

**You (Coach + Settings):**
- Coach (reflective space, not chatbot aesthetic)
- Voice input prominent
- Settings accessible via gear icon in header
- Account, conditions management, theme, notifications, data export

### 6. MONTHLY WRAPPED ("Your Month in Return")

Generated on the 1st of each month. 8-slide swipeable story. Evening circadian gradient as background (most beautiful state).

**Slide 1 — The Open:** "Your [Month] in Return." + days active count
**Slide 2 — Return Rate (hero):** Large circular progress ring. "You returned X of Y times."
**Slide 3 — Your Rhythm:** 30-day dot strip, each dot = a day, size = meals logged
**Slide 4 — Your Plate:** Top 5 foods as proportional circles (Harmony-inspired organic chart style)
**Slide 5 — Condition-Specific:** PCOS → cycle + iron. Diabetes → GI adherence. Bulk → protein. Gender-aware.
**Slide 6 — Energy:** Smoothed line graph of stability scores (Harmony-style: bezier curves, gradient fills, no grid lines, rounded endpoints)
**Slide 7 — Coach Highlights:** 3 key coach interactions summarized
**Slide 8 — The Close:** Affirmation + [Share] button (1080x1920 shareable image, no PHI)

**Graph style (Harmony-inspired):** Smooth bezier curves, gradient fill under lines, rounded endpoints, muted pastel colors, no grid lines, labels outside chart, generous whitespace. Built with `react-native-svg` + `react-native-reanimated`.

### 7. ACTION TOOLS — Where They Live

No dedicated "Eat" tab. Tools are accessed through three channels:

**Channel A — Home Quick Actions Row (Now tab):**
Time-aware ordering. Near meal times: Voice Log, Plate Builder, Restaurant Mode. Morning: Recipes (planning). Evening: Voice Log (retroactive). Night: nothing.

**Channel B — Coach-Launchable:**
Coach detects intent from user message and can open any tool, pre-filtered.

**Channel C — Journey Tab Tools Grid:**
For the explorer personality. Browse the full toolbox: Plate Builder, Recipe Library, Eating Out, Craving Helper, My Foods, Barcode Scanner, Decision Flows.

### 8. PROGRESSIVE FEATURE DISCOVERY

New users can't ask for what they don't know exists. Over the first 7 days, the coach introduces one tool per day, in context:

| Day | Feature Introduced | How |
|---|---|---|
| 1 | Plate Builder | Coach suggests at first meal time: "Want to build your first plate?" |
| 2 | Craving Redirector | Coach responds to evening: "Craving something? I've got a trick." |
| 3 | Restaurant Mode | Coach suggests: "Eating out? Tell me where." |
| 4 | Recipes | Coach notices patterns: "You've been logging chicken — want recipe ideas?" |
| 5 | Decision Flows | Coach suggests when user logs a struggle |
| 6 | Voice Logging | Coach prompts: "Next time, just tell me what you ate — I'll log it." |
| 7 | Monthly Wrapped preview | Coach: "At the end of this month, I'll show you your patterns." |

Tracked in profile as `discoveredFeatures: string[]`. Coach never re-introduces a used feature. Home quick action icons are always visible with labels — first tap on each shows a one-line hint.

---

## TECHNICAL CONTEXT

### Project Structure
```
app/
  _layout.tsx              # Root layout — wraps with providers
  index.tsx                # Splash → session check → routing
  sign-in.tsx              # Auth screen
  onboarding/index.tsx     # Onboarding flow (currently 9 steps)
  (tabs)/
    _layout.tsx            # Tab layout (CURRENTLY 5 tabs — changing to 3)
    index.tsx              # Home / Now tab
    learn.tsx              # Learn tab (merging into Journey)
    eat.tsx                # Eat tab (REMOVING — tools distributed)
    coach.tsx              # Coach tab (moving into You)
    progress.tsx           # Progress tab (merging into Journey)

src/
  theme/
    tokens.ts              # Design tokens — lightColors, darkColors, gradients, typography, spacing
    ThemeContext.tsx        # ThemeProvider — currently supports system/light/dark
  types/index.ts           # Full type system — UserProfile, MealEntry, FoodItem, etc.
  services/
    coach.ts               # Claude API streaming + crisis detection
    coach-actions.ts       # Action block parser, suggestion chips
    food-database.ts       # Food search, 344 UK foods
    recipe-service.ts      # 25 UK recipes
    restaurant-service.ts  # 8 UK chains, 50 menu items
    cycle.ts               # Cycle phase calculation + coach context
    pattern-recognition.ts # Sliding-window analysis
    insights.ts            # Pattern → insight conversion
    jitai-scheduler.ts     # JITAI notification scheduling
    health-data.ts         # HealthKit / Health Connect
    storage.ts             # AsyncStorage CRUD
    secure-storage.ts      # MMKV encrypted storage for PHI
    onboarding-algorithm.ts# BMR, deficit, protein calculation
    progressive-profile.ts # Deferred field collection
  components/ui/           # 23 reusable components + Icon.tsx (28 SVGs)
  context/
    AuthContext.tsx         # Auth state
    SubscriptionContext.tsx # RevenueCat subscription state
```

### Key Technical Facts
- React Native + Expo SDK 55 + TypeScript (strict)
- expo-router (file-based routing)
- react-native-reanimated (already installed — use for gradient transitions)
- expo-linear-gradient (already installed — use for circadian background)
- expo-blur (already installed — use for frosted glass surfaces)
- react-native-svg (already installed — use for wrapped charts)
- @react-native-async-storage/async-storage (standard storage)
- MMKV + SecureStore (encrypted PHI storage)
- Claude API via backend proxy at backend/server.js
- 887 tests / 50 suites / zero TS errors
- Existing food database: 344 UK foods, 25 recipes, 8 restaurant chains
- Existing coach: streaming responses, crisis detection, action parsing
- Existing cycle module: phase calculation, coach context, period logging

### What the Founder Will Provide (NOT YET AVAILABLE)
- Logo/wordmark SVG + PNG
- App icon 1024x1024
- 6 hex brand colors (primary, secondary, text dark, text light, accent warm, accent cool)
- 2 font names (serif/display + sans-serif)
- Mood board (8-12 images)
- 3 brand descriptor words
- 3 anti-reference brands

**Proceed with the circadian hex values specified above.** When brand colors arrive, the circadian palette will be adjusted to harmonize. The structure won't change.

---

## PHASED IMPLEMENTATION ROADMAP

### Phase 1: Circadian Canvas (The Visual Transformation)
**Goal:** Replace the static background with time-of-day adaptive gradients. Instantly transforms how every screen looks.

**Dependencies:** None. Can start immediately.

**Files to CREATE:**
- `src/theme/circadian-palette.ts` — 7 gradient state definitions, interpolation function, `getCircadianState(hour, minute)` → gradient colors + text colors + surface opacity
- `src/theme/CircadianContext.tsx` — CircadianProvider, `useCircadian()` hook (exposes `{ gradientColors, textColors, surfaceColor, timeState, isNight }`)
- `src/theme/useCircadianColors.ts` — convenience hook that merges circadian colors with existing AppColors type

**Files to MODIFY:**
- `src/theme/ThemeContext.tsx` — Remove light/dark/system toggle. ThemeMode becomes internal to circadian. Dark-mode detection only for OS-level override.
- `src/theme/tokens.ts` — Keep existing tokens for component-level styling (spacing, typography, borderRadius, shadows). Remove `lightColors`/`darkColors` as primary exports — replace with circadian-derived colors. Keep them as fallbacks for tests.
- `app/_layout.tsx` — Wrap app with CircadianProvider. Add root-level `<LinearGradient>` behind tab navigator.
- `app/(tabs)/_layout.tsx` — Tab bar uses circadian surface color + blur (already has frosted glass — adapt to circadian palette).
- Every screen that currently uses `useTheme().colors` — these continue to work but now get circadian-derived colors instead of static light/dark.

**Tests to WRITE:**
- `__tests__/theme/circadian-palette.test.ts` — Test all 7 time states return correct gradients. Test boundary interpolation (7:45am = blended). Test timezone handling.
- `__tests__/theme/CircadianContext.test.ts` — Test provider exposes correct palette for mocked times. Test 5-minute update interval.

**Verification:**
- `npx tsc --noEmit` — zero errors
- `npx jest` — all 887+ tests pass
- Visual check: open app at different simulated times, verify gradient changes
- WCAG contrast check: verify text readability on each gradient state

**Estimated scope:** ~15-20 files modified, 2-3 new files, 20-30 new tests.

---

### Phase 2: Profile Engine + Condition Matrix
**Goal:** Build the PersonalizationConfig system that makes every user's app different.

**Dependencies:** None (can parallel with Phase 1).

**Files to CREATE:**
- `src/services/profile-engine.ts` — `buildPersonalizationConfig(profile: UserProfile): PersonalizationConfig`. Pure function. Maps conditions + gender + goals → config.
- `src/types/personalization.ts` — PersonalizationConfig, HealthCondition, HealthConditionType, FoodScoreModifier, MetricConfig, TimeAwareMessage types.
- `src/services/condition-contexts.ts` — Coach system prompt blocks per condition. Each condition has a string template injected into the coach system prompt.
- `src/context/PersonalizationContext.tsx` — Provider that runs profile-engine on profile changes, exposes `usePersonalization()` hook.

**Files to MODIFY:**
- `src/types/index.ts` — Add `healthConditions`, `primaryGoal`, `discoveredFeatures` to UserProfile.
- `app/onboarding/index.tsx` — Add condition selection screen (Screen 4) + per-condition follow-up screens. Branch logic.
- `src/services/coach.ts` — Inject condition context blocks from PersonalizationConfig into system prompt.
- `src/services/food-database.ts` — Add `conditionFilter` parameter to `searchFoods()` that applies food score modifiers.
- `src/services/jitai-scheduler.ts` — Use condition-specific notification templates from PersonalizationConfig.

**Tests to WRITE:**
- `__tests__/services/profile-engine.test.ts` — Test every condition produces correct config. Test multi-condition combinations. Test gender routing. Test safety gates (pregnancy, ED history).
- `__tests__/services/condition-contexts.test.ts` — Test each condition's coach context block is well-formed.
- `__tests__/onboarding/condition-branching.test.ts` — Test onboarding flow adds correct screens per condition selection.

**Verification:**
- `npx tsc --noEmit` — zero errors
- `npx jest` — all tests pass
- Manual test: onboard with PCOS → verify coach mentions iron, food search surfaces iron-rich items, home card references cycle

**Estimated scope:** 4-5 new files, 6-8 modified files, 40-60 new tests.

---

### Phase 3: Navigation Restructure (5 Tabs → 3 Tabs + Action Layer)
**Goal:** Consolidate from 5 tabs to 3 (Now / Journey / You) and distribute action tools.

**Dependencies:** Phase 1 (circadian canvas should be in place for the new layouts to look right).

**Files to CREATE:**
- `app/(tabs)/journey.tsx` — New Journey tab (merges Learn + Progress + Tools grid)
- `app/(tabs)/you.tsx` — New You tab (Coach + Settings access)
- `src/components/QuickActionsRow.tsx` — Time-aware action icons for Home screen
- `src/components/ToolsGrid.tsx` — Static tools grid for Journey tab
- `src/hooks/useTimeAwareActions.ts` — Returns ordered quick actions based on current time

**Files to MODIFY:**
- `app/(tabs)/_layout.tsx` — Change from 5 tabs to 3 tabs. Rename index.tsx to Now. Remove eat.tsx tab, learn.tsx tab, progress.tsx tab as tab entries.
- `app/(tabs)/index.tsx` — Becomes the "Now" tab. Add QuickActionsRow below the contextual card.
- `app/(tabs)/coach.tsx` — Content moves into You tab (or becomes a modal launched from You).

**Files to KEEP (but re-route):**
- `app/eat/plate-builder.tsx` — Still exists as a modal/stack screen, launched from QuickActionsRow or Coach
- `app/eat/meal-logger.tsx` — Same
- `app/eat/recipes.tsx` — Same
- `app/eat/restaurant-mode.tsx` — Same
- `app/eat/craving-redirector.tsx` — Same
- All eat/* screens become stack screens pushed from the new tab structure, not tab children.

**Tests to WRITE:**
- `__tests__/navigation/tab-structure.test.ts` — Test 3 tabs render correctly. Test quick actions appear on Now. Test tools grid appears on Journey.
- `__tests__/components/QuickActionsRow.test.ts` — Test time-aware ordering (morning vs evening vs night).

**Verification:**
- `npx tsc --noEmit` — zero errors
- `npx jest` — all tests pass
- Visual check: navigate all 3 tabs, verify all tools accessible from both Home quick actions and Journey tools grid
- Verify all existing eat/* screens still open correctly via navigation

**Estimated scope:** 3-4 new files, 5-8 modified files, 15-25 new tests.

---

### Phase 4: Voice Coach (Speech-to-Text + Meal Parsing + Tool Launching)
**Goal:** Let users log meals by speaking and let the coach open tools.

**Dependencies:** Phase 3 (navigation must be restructured for tool launching to work).

**Files to CREATE:**
- `src/services/voice-recognition.ts` — Wrapper around `@react-native-voice/voice`. Start/stop listening, partial results, final result.
- `src/services/meal-parser.ts` — Sends transcribed text to Claude API with structured output instruction. Returns `ParsedMeal[]`.
- `src/components/VoiceInput.tsx` — Bottom sheet with waveform animation, live transcription display, done button.
- `src/components/MealConfirmationCard.tsx` — Shows parsed meals with points, edit/confirm buttons.
- `src/services/coach-tool-router.ts` — Intent detection from coach messages. Maps intents to `router.push()` calls. Extends existing `coach-actions.ts`.

**Files to MODIFY:**
- `app/(tabs)/you.tsx` (or coach screen) — Add VoiceInput component, MealConfirmationCard.
- `app/(tabs)/index.tsx` — Add floating mic button.
- `src/services/coach.ts` — Add meal parsing tool definition for Claude tool_use. Add tool-launching intent detection.
- `src/services/coach-actions.ts` — Extend with tool-launch action types (open_plate_builder, open_recipes, open_restaurant_mode, open_craving_redirector).
- `backend/server.js` — Add `POST /api/parse-meal` endpoint (or handle via existing coach endpoint with tool_use).
- `package.json` — Add `@react-native-voice/voice` dependency.

**Tests to WRITE:**
- `__tests__/services/meal-parser.test.ts` — Test parsing "chicken salad and a coffee" → structured output. Test edge cases (ambiguous food, multiple meals, corrections).
- `__tests__/services/coach-tool-router.test.ts` — Test intent detection ("I'm at Nando's" → restaurant_mode intent).
- `__tests__/components/VoiceInput.test.ts` — Test states (idle, listening, processing, result).
- `__tests__/components/MealConfirmationCard.test.ts` — Test display, edit flow, confirm saves to DailyLog.

**Verification:**
- `npx tsc --noEmit` — zero errors
- `npx jest` — all tests pass
- Real-device test: speak a meal, verify parsing, verify logging
- Test: say "I'm eating at Nando's" to coach, verify Restaurant Mode opens

**Estimated scope:** 5-6 new files, 5-6 modified files, 30-40 new tests. New dependency: `@react-native-voice/voice`.

---

### Phase 5: Monthly Wrapped
**Goal:** Build the end-of-month recap system.

**Dependencies:** Phase 2 (needs PersonalizationConfig for condition-aware slides). Phase 1 (needs circadian palette for visual presentation).

**Files to CREATE:**
- `src/services/monthly-wrapped.ts` — `generateMonthlyWrapped(month, profile, personalizationConfig)` → `WrappedData`. Pulls from meal logs, weight logs, stability scores, cycle data, coach sessions.
- `src/types/wrapped.ts` — WrappedData, WrappedSlide, WrappedChart types.
- `app/wrapped.tsx` — Full-screen swipeable story. 8 slides. Evening gradient background. Animated entrance for each slide.
- `src/components/wrapped/` — Directory with: `ReturnRateRing.tsx`, `RhythmDots.tsx`, `PlateCircles.tsx`, `EnergyChart.tsx`, `ShareCard.tsx`
- `src/hooks/useWrappedTrigger.ts` — Checks if day 1-3 of month AND wrapped not yet viewed. Triggers modal.

**Files to MODIFY:**
- `app/(tabs)/journey.tsx` — Add wrapped banner card (appears day 1-3).
- `app/(tabs)/index.tsx` — Add wrapped notification card on Home.
- `src/services/storage.ts` — Add wrapped data storage/retrieval functions.

**Tests to WRITE:**
- `__tests__/services/monthly-wrapped.test.ts` — Test data generation from mock logs. Test condition-specific slides included for PCOS user. Test gender-specific slides. Test empty month handling.
- `__tests__/components/wrapped/*.test.ts` — Test each chart component renders with mock data.

**Verification:**
- `npx tsc --noEmit` — zero errors
- `npx jest` — all tests pass
- Visual check: trigger wrapped manually, verify all 8 slides render, verify share generates image

**Estimated scope:** 7-10 new files, 3-4 modified files, 25-35 new tests.

---

### Phase 6: Progressive Feature Discovery
**Goal:** Coach introduces tools over first 7 days.

**Dependencies:** Phase 3 (tools must be in their new locations). Phase 4 (voice logging must exist to be introduced).

**Files to CREATE:**
- `src/services/feature-discovery.ts` — Tracks `discoveredFeatures` in profile. `getNextFeatureToIntroduce(profile, daysSinceOnboarding)` → feature name + introduction message. `markFeatureDiscovered(feature)`.
- `src/components/FirstOpenHint.tsx` — One-line contextual hint shown at top of a tool on first open. Dismisses on tap.

**Files to MODIFY:**
- `src/services/coach.ts` — Before generating coach response, check if there's a feature to introduce today. Inject introduction into coach's response.
- `src/types/index.ts` — Add `discoveredFeatures: string[]` to UserProfile.
- `app/eat/plate-builder.tsx` — Add FirstOpenHint wrapper.
- `app/eat/recipes.tsx` — Add FirstOpenHint wrapper.
- `app/eat/restaurant-mode.tsx` — Add FirstOpenHint wrapper.
- `app/eat/craving-redirector.tsx` — Add FirstOpenHint wrapper.

**Tests to WRITE:**
- `__tests__/services/feature-discovery.test.ts` — Test day 1 → plate builder, day 2 → craving, etc. Test already-discovered features are skipped. Test after day 7 nothing new is introduced.

**Verification:**
- `npx tsc --noEmit` — zero errors
- `npx jest` — all tests pass
- Manual test: simulate day 1-7, verify coach introduces one feature per day

**Estimated scope:** 2-3 new files, 6-8 modified files, 15-20 new tests.

---

## EXECUTION ORDER SUMMARY

```
Phase 1 ─── Circadian Canvas ──────────────── WEEK 1-2
Phase 2 ─── Profile Engine ────────────────── WEEK 1-2 (parallel with Phase 1)
Phase 3 ─── Navigation Restructure ────────── WEEK 3
Phase 4 ─── Voice Coach ──────────────────── WEEK 4
Phase 5 ─── Monthly Wrapped ──────────────── WEEK 5
Phase 6 ─── Progressive Discovery ─────────── WEEK 5 (parallel with Phase 5)
```

Phases 1 and 2 can run in parallel (independent). Phase 3 depends on Phase 1. Phase 4 depends on Phase 3. Phase 5 depends on Phases 1 + 2. Phase 6 depends on Phases 3 + 4.

## WORKFLOW FOR EACH PHASE

Follow this cycle for every phase:

1. **Explore** — Read all files listed in "Files to MODIFY" before changing anything
2. **Plan** — Use plan mode to confirm approach. Check for conflicts with existing code.
3. **TDD** — Write failing tests FIRST, then implement until tests pass
4. **Verify** — `npx tsc --noEmit` + `npx jest` after each phase. Zero errors required.
5. **Commit** — Descriptive message per phase: "feat: add circadian canvas (v2.0 Phase 1)"

## CRITICAL RULES

- **No light/dark toggle.** Circadian gradients are the only mode. Period.
- **No "Eat" tab.** Tools are distributed across Home quick actions, Coach, and Journey tools grid.
- **PersonalizationConfig is a pure function.** No backend calls for personalization derivation.
- **Coach is the universal entry point.** Any tool should be launchable from the coach.
- **Shame-free language always.** No streaks, no broken-streak shame, no morality colors, no "cheat day."
- **HIPAA-safe.** No PHI in analytics, logs, or wrapped share images.
- **All existing 887 tests must continue to pass** after each phase.
- **Use existing libraries** (reanimated, expo-linear-gradient, expo-blur, react-native-svg) before adding new ones. Only new dependency expected: `@react-native-voice/voice` in Phase 4.
