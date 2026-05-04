# ReturnMethod — Project Reference

> Last updated: 2026-04-04 — App Store readiness + design polish complete, v1.1.0, 887 tests / 50 suites, zero TS errors. Build 15 on TestFlight (EAS remote build number)

## What This Is
A React Native (Expo SDK 55) behavioral weight management app. Universal method distilled from the Carisma Slimming Guide (Malta clinic), stripped of all clinic/Malta-specific references. Science-backed, CBT-informed, no gimmicks. UK-first launch.

**Brand:** ReturnMethod — "Return at the next meal" is the core philosophy.

## Tech Stack
- **Framework:** React Native + Expo SDK 55 + TypeScript
- **Routing:** expo-router (file-based, tabs + modals)
- **Storage:** @react-native-async-storage/async-storage
- **Animations:** react-native-reanimated
- **Gradients:** expo-linear-gradient
- **Blur:** expo-blur (frosted glass tab bar on iOS)
- **Health Data:** react-native-health (iOS HealthKit) + react-native-health-connect (Android)
- **Entry point:** `expo-router/entry` (set in package.json `"main"`)

## Running the App
```bash
cd ~/Documents/ReturnMethod-transfer
npx expo start --web        # Browser preview
npx expo start              # Mobile (needs dev build, Expo Go has SDK version mismatch)
```

## Development Workflow — IMPORTANT

### TDD-First Approach
1. **Red:** Write a failing test BEFORE writing implementation code
2. **Green:** Write the minimum code to make the test pass
3. **Refactor:** Clean up both test and implementation code
4. Run single tests (`npx jest path/to/test`), NOT the full suite, for speed

### Plan → Build → Verify Cycle
1. Use Plan Mode (Shift+Tab) to explore the codebase before coding
2. Create a spec or plan before multi-file changes
3. ALWAYS provide verification — tests, screenshots, expected outputs
4. Run `npx tsc --noEmit` after making a series of code changes
5. Commit with descriptive messages after verified changes

### Context Management
- Use `/clear` between unrelated tasks
- Use subagents for research/investigation to keep main context clean
- Scope investigations narrowly — avoid reading hundreds of files
- After 2 failed corrections, `/clear` and rewrite the prompt

### Code Standards
- Use ES modules (import/export), NOT CommonJS (require)
- Destructure imports when possible
- Follow existing patterns — check similar files before creating new ones
- Use TypeScript strict mode — zero `any` types unless absolutely necessary
- Prefer `const` over `let`, never use `var`
- Use functional components with hooks, never class components
- Export types from `src/types/index.ts` — keep type system centralized

## HIPAA-Readiness Requirements

### Data Classification
- **PHI (Protected Health Information):** weight logs, BMR calculations, cycle data, stability scores — encrypt at rest and in transit
- **Non-PHI:** lesson progress, UI preferences, onboarding flags — standard storage acceptable

### Technical Safeguards (implement before production)
- AES-256 encryption for all PHI at rest (replace raw AsyncStorage for PHI)
- TLS 1.2+ for all API calls (Claude API proxy, future sync)
- Unique user IDs with role-based access control
- Automatic session timeout (15 min idle)
- Audit logging: who accessed what data, when, and what changed
- MFA for any admin/clinician access layer
- Data export and deletion ("Delete all my data" feature) — GDPR + HIPAA
- No PHI in console.log, error reports, or analytics

### Business Safeguards
- BAA (Business Associate Agreement) with all cloud providers handling PHI
- Regular third-party SDK audit — no non-compliant libraries touching health data
- Privacy policy: plain language, state how/where/how-long data is stored
- Collect only essential data — minimize PHI surface area

## Empathy-Centred UX Rules — CRITICAL

### Core Principle
Design for "a user opening the app while feeling overwhelmed" as the PRIMARY use case.

### Onboarding
- Validating language that acknowledges emotional states
- Progressive profiling: collect only essential data upfront
- Make optionality explicit — never overwhelm vulnerable users
- Brief, respectful, no pressure

### Emotional Interface
- Muted, grounding palette (warm off-white, teal-sage, terracotta — already established)
- WCAG 2.2 accessibility as baseline
- Voice input as alternative during high-stress moments
- Subtle, opt-in haptics for sensory grounding
- Lightweight voluntary personalization

### Retention WITHOUT Manipulation
- **NEVER:** streaks, broken-streak shame, time pressure, performance anxiety
- **NEVER:** paywalled emergency/core coping features
- **NEVER:** red/green food morality colors
- **INSTEAD:** forgiving engagement (earn every 3rd day, not daily)
- **INSTEAD:** "Return at the next meal" — inconsistency ≠ failure
- Satiety indicators: green/amber ONLY for fullness — never food morality

### Content Language
- No shame language, no urgency, no motivation pressure
- No "cheat day," "guilty pleasure," "clean eating," "bad food"
- Use: "return," "rhythm," "nourish," "notice," "choose"
- Identity-based framing: "I am someone who..."

## HealthKit / Health Connect Integration

### Architecture (requires custom dev client, NOT Expo Go)
- **iOS:** `react-native-health` — Apple HealthKit
- **iOS Alternative:** `@kingstinct/react-native-healthkit` (TypeScript-first)
- **Android:** `react-native-health-connect` — Google Health Connect (successor to Google Fit)
- **Unified service:** `src/services/health-data.ts` — abstract platform differences

### Data Types to Sync
- Weight (read/write)
- Steps (read)
- Active energy / calories burned (read)
- Sleep analysis (read)
- Heart rate (read, future)

### Permissions
- Request per-data-type (never bulk request)
- Explain WHY each permission is needed before requesting
- Gracefully handle denial — app must work without health data

### Config Requirements
- iOS: `NSHealthShareUsageDescription` + `NSHealthUpdateUsageDescription` in Info.plist
- Android: Health Connect permissions in AndroidManifest.xml
- Both: expo config plugin setup in app.json

## Project Structure
```
app/
  _layout.tsx              # Root Stack navigator (AuthProvider + ThemeProvider)
  index.tsx                # Branded splash screen — checks Supabase session
  sign-in.tsx              # Sign in / sign up (email + Apple Sign-In on iOS)
  auth.tsx                 # Biometric re-auth gate (15-min session timeout)
  privacy-policy.tsx       # In-app privacy policy screen
  onboarding/index.tsx     # 5-step onboarding
  (tabs)/
    _layout.tsx            # 5 tabs: Home, Learn, Eat, Coach, Progress
    index.tsx              # Home dashboard
    learn.tsx              # Lesson list + Decision Flows grid
    eat.tsx                # Plate Builder, Meal Logger, Craving Redirector, Restaurant Mode
    coach.tsx              # AI chat UI with quick prompts
    progress.tsx           # Consistency calendar, weight, stability, identity
  eat/
    barcode-scanner.tsx    # expo-camera CameraView, EAN/UPC/Code128, found/not-found/offline states

src/
  theme/
    tokens.ts              # Design tokens, lightColors, darkColors, AppColors type
    ThemeContext.tsx        # ThemeProvider, useTheme hook, ThemeMode persistence
  types/index.ts           # Full type system — includes FoodItem (with source?, barcode?), FoodSource, UserFood, CoachMessage, LessonReflection
  components/ui/           # Card, Button, Badge, ProgressRing, ProgressBar, Icon (23 components + Icon.tsx contains SVG icons, including 'barcode')
  context/
    AuthContext.tsx         # AuthProvider + useAuth() hook (session, user, loading, signOut)
    SubscriptionContext.tsx # SubscriptionProvider + useSubscription() hook (isPremium, status, loading, refresh)
  services/
    supabase.ts            # Supabase client (AsyncStorage session persistence)
    user-auth.ts           # signInWithEmail, signUpWithEmail, signInWithApple, signOut
    storage.ts             # AsyncStorage CRUD
    secure-storage.ts      # MMKV + SecureStore encrypted wrapper for PHI
    auth.ts                # Biometric auth, session timeout
    progressive-profile.ts # Days 2-7 deferred profile collection, "Your Why" anchoring
    onboarding-algorithm.ts # BMR, deficit, protein, timing
    coach.ts               # Claude API streaming + offline fallback
    coach-actions.ts       # Action block parser, suggestion chip generator
    food-database.ts       # Food search, filter, points calculation — merges user foods + 344 UK foods
    food-api.ts            # Open Food Facts API — lookupBarcode() → FoodItem, offline-safe
    user-foods.ts          # User-created foods CRUD (MMKV encrypted), userFoodToFoodItem()
    recipe-service.ts      # Recipe search, filter, grouping
    restaurant-service.ts  # Restaurant chain search, filter
    ema.ts                   # EMA collection (3-5 daily check-ins, 21-day baseline)
    pattern-recognition.ts   # Sliding-window co-occurrence, vulnerability windows
    insights.ts              # Pattern→insight conversion, observation-only tone
    notifications.ts         # expo-notifications wrapper, permissions
    jitai-scheduler.ts       # JITAI pre-emptive scheduling, frequency caps
    cycle.ts                 # Cycle phase calculation, coach context, period logging
    content-sharing.ts       # Share formatters for recipes, lessons, cravings + distribution strategy
    health-data.ts/.ios.ts/.android.ts  # Unified HealthKit/Health Connect service
    purchases.ts           # RevenueCat subscription management (init, status, purchase, restore)
    analytics.ts           # PostHog analytics
    audit-log.ts           # HMAC-chained audit logging
  data/
    lessons/               # Week 1-12 content (84 lessons)
    flows/                 # 4 decision flows
    content/               # Cravings (12), onboarding content
    foods/uk-foods.ts      # Barrel re-export — 344 UK foods across 9 category files
    recipes/uk-recipes.ts  # 25 UK recipes with plate formula
    restaurants/uk-chains.ts # 8 UK chains, 50 menu items

backend/
  server.js                # Express + Anthropic SDK proxy
  package.json
  .env.example

__tests__/                 # 887 tests across 50 suites
```

## Core Method (encoded in app)
- **4 Pillars:** WHEN to eat, WHAT to eat, HOW MUCH, WHICH ORDER
- **3 Anchors:** Pace (timing), Protein-first (satiety), Return at next meal (resilience)
- **4 Stability Scores:** Weight, Energy, Appetite, Emotional calm (each 1-5)
- **Points System:** 1 calorie = 1 point, non-starchy vegetables = free
- **Dual Track:** Fasting (4hr delay from waking) / Non-fasting (safety-based)
- **Plate Formula:** Protein first → Vegetables next → Carbs (one source) → Fats (purposeful)

## Design Philosophy (2026 Refresh)
- Calm, premium, shame-free — independent of slimming guide branding
- **Palette:** warm off-white (#F7F6F2 bg), deep teal-sage (#1A6B5A), warm terracotta (#E08A52), dusty blue (#5B7DB8)
- **Gradients:** Full gradient system in tokens.ts — 15 presets
- **Typography:** System font with letter-spacing and label hierarchy
- **Components:** Reusable Card (7 variants), Button, Badge, ProgressRing, ProgressBar, Icon (28 SVG)
- **Animations:** react-native-reanimated entrance animations, spring press feedback
- **Tab Bar:** Frosted glass (expo-blur on iOS), gradient active glow, dot indicator

## What's Built (v1.0 — Phases 0–5B)
- [x] Full Expo project scaffold with all dependencies
- [x] 5-tab navigation (Today, Learn, Eat, Coach, Progress)
- [x] 5-step onboarding with algorithm-based plan calculation
- [x] Today dashboard with gradient header, greeting, rhythm, lesson, points, protein
- [x] Micro-lesson engine with paginated viewer + 12 diagram types
- [x] 84 lessons (Weeks 1-12)
- [x] 4 interactive decision flows
- [x] Plate Builder, Meal Logger, Craving Redirector, Restaurant Mode
- [x] Progress screen (calendar, weight, stability, identity)
- [x] Coach chat UI with Claude API streaming + offline fallback
- [x] Full type system and AsyncStorage data layer
- [x] TypeScript compiles clean (zero errors)
- [x] Claude API backend proxy (Express + Anthropic SDK, SSE streaming)
- [x] EAS Build config with dev/preview/production profiles
- [x] Custom app icon + splash screen + branded launch screen
- [x] Premium tab bar with frosted glass + gradient active glow

## What's Built (Phase 6 — Post-Launch)
- [x] **737 tests** — Jest + React Native Testing Library, TDD workflow (36 suites)
- [x] **HealthKit / Health Connect** — iOS + Android weight read/write
- [x] **HIPAA-compliant encrypted storage** — MMKV + SecureStore for all PHI
- [x] **Analytics** — PostHog (privacy-first, zero PHI in events, opt-out toggle)
- [x] **Data export/deletion** — JSON export + "Delete All Data" in Settings
- [x] **Audit logging** — HMAC-chained entries, SHA-256 tamper evidence
- [x] **Biometric auth** — Face ID / Touch ID with 15-min session timeout
- [x] **Backend deployed** — Render (https://returnmethod-api.onrender.com)
- [x] **TestFlight live** — v1.0.1 Build 13 (2026-03-23). Build 12 = Community MVP. Build 13 = HealthKit crash fix.
- [x] **UK food database** — 344 foods across 9 category files (proteins, vegetables, carbs, fats, fruits, dairy, drinks, condiments, composite). ProcessingLevel classification, betterSwaps, UK alias coverage. Barrel re-export from `uk-foods.ts`. (43 tests)
- [x] **Recipe system** — 25 UK recipes + recipe service + recipe list/detail screens (29 tests)
- [x] **Coach actionable MVP** — Action block parser, suggestion chips, inline action cards (log meal, view recipe) (24 tests)
- [x] **Restaurant Mode UK** — 8 UK chains, 50 menu items + restaurant service + tab UI (22 tests)
- [x] **Plate builder favorites** — Save/load/delete plate templates
- [x] **Points explanation card** — Dismissable "How Points Work" card on Home + onboarding explanation
- [x] **Coach text input fix** — Input bar was hidden behind floating tab bar
- [x] **Dark mode infrastructure** — `lightColors`/`darkColors` palettes, ThemeContext, Settings toggle (8 tests).
- [x] **Dark mode screen migration** — All screens and components use dynamic `useTheme()` + `createStyles(colors)`. Zero remaining static `colors` imports.
- [x] **User flow rethink** — 10-screen conversational onboarding, "Your Why" anchoring, progressive profile, daily anchor (29 tests)
- [x] **Coach swap awareness** — Processing awareness in system prompt, `buildSwapSummary()` top-12 swaps in coach context
- [x] **EMA system** — Types, storage, collection service (3-5 daily check-ins, 21-day baseline, adaptive frequency)
- [x] **Pattern recognition** — Sliding-window co-occurrence analysis, temporal clustering, confidence scoring, vulnerability windows
- [x] **Insights engine** — Observation-only tone, freshness rules, coach context integration
- [x] **Notification infrastructure** — expo-notifications, permission flow, Android channels
- [x] **JITAI delivery engine** — Pre-emptive scheduling 15-30min before vulnerability, frequency caps, decay logic
- [x] **Notification content** — Curiosity-framed templates, zero prescriptive words, settings UI
- [x] **Smart food search** — FoodSearch component, plate builder/meal logger/coach integration, food detail sheet
- [x] **Women's cycle module** — Phase calculation, confidence decay, EMA context tags, pattern recognition (luteal correlation), coach context builder, period logging with weighted average (29 tests)
- [x] **Content distribution strategy** — Share service for recipes/lessons/cravings, 5 channel definitions, 7-day content calendar, 280-char social tips (25 tests)
- [x] **Per-user authentication** — Supabase Auth (eu-west-1, GDPR), email + Apple Sign-In, AsyncStorage session persistence (15 tests)
- [x] **AuthContext** — `AuthProvider` + `useAuth()` hook wraps entire app (session, user, loading, signOut)
- [x] **Sign-in screen** — email/password toggle + iOS-only Apple Sign-In, empathy-centred copy, error handling
- [x] **Session routing** — splash checks Supabase session before onboarding/biometric flow
- [x] **Settings Account section** — signed-in email display + sign out with confirmation
- [x] **Crisis detection in coach** — keyword intercept (17 keywords, 3 categories), CrisisResourceCard (UK: Samaritans 116 123, SHOUT 85258, 999), no API call on crisis (28 tests)
- [x] **Certificate pinning infrastructure** — pinnedFetch() wrapper, PINNED_PUBKEY_SHA256 constant, re-pin docs, HTTPS enforcement
- [x] **workSchedule → meal timing coaching** — shift-aware system prompt block (regular/shifts/flexible)
- [x] **Dietary prefs → coach context + food search** — preference in system prompt, searchFoods() dietaryPreference filter
- [x] **Cycle settings + period log UI** — Settings toggle + date/length inputs; Progress phase badge + "Log period start" button
- [x] **Water tracking** — daily log + EMA tag (6B.1 / P3.1)
- [x] **Vegetable tracking** — free-food logging, plate formula check (6B.2 / P3.2)
- [x] **Steps from HealthKit** — read-only display on Progress tab (6B.3 / P3.3)
- [x] **Day 2 timing prompt** — collectTimingField, inline card on Home (P3.4)
- [x] **Active calories from HealthKit** — iOS + Android + stub, Progress + Home display (6B.4)
- [x] **Coach search / history** — search icon → full-screen filtered ScrollView (6E.5)
- [x] **Decision flow unique icons** — return/restaurant/flame/heart per flow context (Sprint 10 P3)
- [x] **Rhythm timeline proportional scale** — flex weights from actual HH:MM wake/meal/dinner/sleep times (Sprint 10 P3)
- [x] **Gradient colors → tokens** — brandCard/secondaryDeep/warmDeep added, all hardcoded hex removed (Sprint 10 P3)
- [x] **Photo meal logging** — expo-image-picker, MealEntry.photoUri, camera + library picker, HIPAA-safe local storage (9 tests) (Sprint 10 P3)
- [x] **Week 9–12 lesson content** — 28 lessons completing the maintenance arc; 84 total (6C.1)

## What's Built (Phase 6 — Community MVP, Sprint 11)
- [x] **Community module** — anonymous peer support, forum-style (6.19a-e)
  - Supabase tables: community_users, community_threads, community_posts, community_reports + RLS
  - Service: getOrCreateCommunityUser, getThreads, getThread, getPosts (nested replies),
    createThread, createPost (crisis detection), reportPost, deletePost (soft-delete)
  - UI: thread list (weekly prompt card, empty state), thread view (1-level replies),
    new thread composer, guidelines screen
  - Coach tab: SegmentedControl Coach|Community toggle
  - 19 tests (TDD), 737 total / 36 suites

## What's Built (Phase 6 — Post-Sprint 11 Hotfixes, 2026-03-23)
- [x] **HealthKit crash fix** — all 4 native HealthKit calls (`getWeightSamples`, `saveWeight`, `getStepsToday`, `getActiveCaloriesToday`) wrapped in `try/catch` inside Promise executor. Prevents Home screen crash on fresh install before `initHealthKit` is called. (`src/services/health-data.ios.ts`)
- [x] **Supabase Apple Sign-In configured** — Client ID set to `com.returnmethod.app` in Supabase Auth → Providers → Apple. Fixes "Provider not enabled" error on sign-in screen.
- [x] **EAS remote build numbers** — Build 12 (Community MVP), Build 13 (HealthKit fix). Note: EAS remote auto-increments — `app.json` buildNumber is ignored when `appVersionSource: remote`.

## What's Built (Phase 6 — Sprint 12: Revenue Foundation, 2026-04-02)
- [x] **RevenueCat integration** — `react-native-purchases`, `src/services/purchases.ts` (init, status, offerings, purchase, restore, identify)
- [x] **SubscriptionContext** — `src/context/SubscriptionContext.tsx`, `SubscriptionProvider` + `useSubscription()` hook in `app/_layout.tsx`
- [x] **Feature gates** — `src/hooks/useFeatureGate.ts`, `useFeatureGate(feature)` hook, `PremiumFeature` type. Gates: Learn Week 5+, photo meal logging, Coach 10 msg/day
- [x] **Paywall screen** — `app/paywall.tsx`. Calm design, benefit rows, Monthly/Annual toggle, BEST VALUE badge, purchase + restore flow
- [x] **Revenue tests** — 13 tests in `__tests__/services/purchases.test.ts` (subscription status, purchase, restore, identify, init)
- [x] **RevenueCat dashboard** — `premium` entitlement, `default` offering, Monthly + Annual packages, API key configured

## What's Built (Phase 6 — Sprint 13: Investor Demo Readiness, 2026-04-02)
- [x] **Cold-start session fix** — `app/index.tsx` uses `useAuth()` to await AuthContext `loading` before routing; no sign-in flash on valid session
- [x] **Backend keep-alive** — `backend/server.js` self-pings `/health` every 14 min in production; prevents Render cold-start during demo
- [x] **Lesson reflections test suite** — `__tests__/services/lesson-reflections.test.ts` (4 tests)
- [x] **Subscription analytics** — `SubscriptionContext` tracks `subscription_status_loaded` + `subscription_activated` on transitions
- [x] **Feature gate analytics** — `useFeatureGate` tracks `feature_gate_shown` (on first display) + `feature_gate_tapped` (on paywall open)
- [x] **App Store metadata** — `docs-and-notes/app-store-metadata.md` updated with v1.1.0 description, keywords, privacy questionnaire, screenshot guide
- [x] **Dark mode OS-level support** — `app.json` `userInterfaceStyle: "automatic"` enables system dark mode at OS level
- [x] **All empty states verified** — Home (no meals), Progress (no weight), Coach (welcome message), Community (sprint 11), Eat (navigation-based, no state needed)
- [x] **859 tests / 48 suites** — all passing, zero TS errors

## What's Built (Phase 8 — Sprint 17: Food Database + Barcode, 2026-04-02)
- [x] **Open Food Facts API** — `src/services/food-api.ts`: `lookupBarcode()` → OFF product → `FoodItem`. Offline-safe (returns null on any error). 15 tests.
- [x] **Barcode scanner** — `app/eat/barcode-scanner.tsx`: `expo-camera` `CameraView`, EAN/UPC/Code128, found/not-found/offline states, permission flow. Wired into plate builder + meal logger via `scannedFoodJson` param.
- [x] **User-created foods** — `src/services/user-foods.ts`: CRUD (save/get/delete) in encrypted MMKV, `userFoodToFoodItem()` converter. 13 tests.
- [x] **Search integration** — `food-database.ts` merges user foods + local 344 UK foods. User foods appear first. `includeUserFoods` opt-out flag.
- [x] **Barcode icon** — added to `Icon.tsx` (`IconName: 'barcode'`). Barcode button in `FoodSearch` via `onBarcodePress` prop.
- [x] **FoodItem extended** — added `source?: FoodSource` and `barcode?: string` fields (backwards-compatible optional). `UserFood` type added.
- [x] **887 tests / 50 suites** — all passing, zero TS errors

## What's Built (App Store Readiness + Design Polish, 2026-04-04) — Build 15
- [x] **Medical disclaimer** — added to onboarding step 8 (ScreenReady) and above coach input bar in `app/(tabs)/coach.tsx`
- [x] **Backend delete-account endpoint** — `POST /api/auth/delete-account` in `backend/server.js`. Verifies JWT via Supabase, deletes auth account with service-role key. `backend/.env.example` updated with `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`.
- [x] **Settings delete-account flow** — `app/settings.tsx` `handleDeleteAllData()` calls backend before local wipe, handles network failure gracefully
- [x] **Age rating corrected** — `docs-and-notes/app-store-metadata.md` updated: 12+ (not 4+) with full questionnaire instructions
- [x] **Plate Builder redesign** — gradient header (`LinearGradient` + `SafeAreaView edges={['top']}`), Icon back/close buttons, Card variant="elevated" for review screen, `useEntranceAnimation()` entrance animations. `app/eat/plate-builder.tsx`
- [x] **Meal Logger redesign** — gradient header, Icon close button, entrance animation. `app/eat/meal-logger.tsx`
- [x] **Weekly Report redesign** — gradient extends behind notch, Card elevated, entrance animations, accessibility labels. Sub-components (`AdherenceRow`, `MiniStat`, `StabilityItem`) migrated from raw `fontSize` to `typography` tokens. `app/weekly-report.tsx`
- [x] **Community screens redesign** — `community/index.tsx` hardcoded hex → `colors.textInverse`; `community/new.tsx` + `community/thread/[id].tsx` gradient headers replacing plain/solid headers
- [x] **Craving Redirector redesign** — gradient header, `Icon name="close"` replacing text `✕`, full accessibility (`accessibilityRole` + `accessibilityLabel`) on close/back/craving cards. `app/eat/craving-redirector.tsx`
- [x] **Recipes screen redesign** — gradient header, `accessibilityRole="button"` on back button. `app/eat/recipes.tsx`
- [x] **Recipe Detail redesign** — gradient header on both error + main states, `accessibilityRole="button"` on all back buttons. `app/eat/recipe-detail.tsx`
- [x] **Restaurant Mode redesign** — gradient header wrapping title/close row + tab switcher, `Icon name="close"` replacing text `✕`, `accessibilityRole="button"` on close. `app/eat/restaurant-mode.tsx`
- [x] **887 tests / 50 suites** — all passing, zero TS errors. Build 15 on TestFlight (2026-04-04).

## What's NOT Built Yet (Phase 6 — Remaining)
- [ ] **BAA with Anthropic** — legal requirement for HIPAA coach API
- [ ] **SUPABASE_SERVICE_ROLE_KEY on Render** — manual: add to Render env vars for delete-account to work in production
- [ ] **My Foods management screen** — `app/my-foods.tsx` (service built in `user-foods.ts`, UI not yet created)

## Backend (backend/)
```bash
cd ~/Documents/ReturnMethod-transfer/backend
cp .env.example .env     # Add your ANTHROPIC_API_KEY
npm install
npm run dev              # Starts on port 3001
```
Then set EXPO_PUBLIC_API_URL=http://localhost:3001 for the app.

## Source Content
Original methodology extracted from `/Users/abcom/carisma-support/slimming/knowledge/`:
- slimming-guide.md, philosophy-and-structure.md, nutrition-fundamentals.md
- timing-strategy.md, meal-building-practical.md, troubleshooting-faq.md

## Development Roadmap
See **ROADMAP.md** for the full prioritized plan (Phases 0-6). Current state:
- Phases 0-5B: **COMPLETE** (70/70 core tasks)
- Phase 6: **COMPLETE** — Sprint 13 + Sprint 17 + App Store readiness + design polish done
- Phase 7: **NEXT** — Sprint 15 (Return Protocol + Transition Engine) is the next code sprint
- Active build: **Build 15** on TestFlight (2026-04-04)

## Key Decisions Made
- Brand name: **ReturnMethod**
- UK-first launch, then UAE → USA
- No connection to Carisma, no IP restrictions
- App is a **behavioral operating system**, NOT a diet/food app
- Coach uses Claude API — system prompt in src/services/coach.ts
- Identity-based change: "I am someone who..."
- No forbidden foods, no morality colours, no shame language
- TDD workflow for all new features
- HIPAA-ready architecture from the start
- Empathy-centred UX — design for vulnerable users first
