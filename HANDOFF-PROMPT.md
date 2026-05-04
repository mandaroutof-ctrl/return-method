# ReturnMethod — Developer Handoff (Current State)

> Last updated: 2026-04-02 — Sprint 17 complete.
> This is the canonical handoff document. For historical sprint handoffs see HANDOFF-SPRINT4.md and HANDOFF-SPRINT7.md.

---

## What Is ReturnMethod?

A React Native (Expo SDK 55) behavioral weight management app. The method is distilled from the Carisma Slimming Guide (Malta clinic) but is entirely independent — no clinic branding, no IP restrictions. UK-first launch, then UAE → USA.

**Core philosophy:** "Return at the next meal." No bad days, no shame, no streaks. Inconsistency is normal; the method is designed for real life.

**Brand positioning:** A behavioral operating system, NOT a diet/food app. Science-backed, CBT-informed, empathy-centred.

---

## Current State (as of 2026-04-02)

| Item | Value |
|------|-------|
| Version | v1.1.0 |
| Tests | **887 / 50 suites** — all passing |
| TypeScript | Zero errors |
| TestFlight | v1.0.1 Build 13 (new build needed for Sprint 13/17 changes) |
| Backend | https://returnmethod-api.onrender.com (keep-alive ping active) |
| Supabase | eu-west-1 (GDPR), project `deunadlbnpbzupsdydrv` |
| EAS Project | `@radly_0907/return-method` |
| App Store Connect ID | `6760593361` |
| Bundle ID | `com.returnmethod.app` |
| Apple Team | `L83Y83A2G2` (Mandar Talele, Individual) |

---

## How to Run

```bash
cd ~/Documents/ReturnMethod-transfer
npx expo start --web        # Browser preview
npx expo start              # Mobile (requires custom dev build — Expo Go has SDK version mismatch)
```

### Backend (local dev)
```bash
cd ~/Documents/ReturnMethod-transfer/backend
cp .env.example .env        # Add ANTHROPIC_API_KEY
npm install
npm run dev                 # Starts on port 3001
```
Then set `EXPO_PUBLIC_API_URL=http://localhost:3001` in your local `.env`.

### Tests
```bash
npx jest --no-coverage                    # Full suite
npx jest path/to/test --no-coverage      # Single file (faster)
npx tsc --noEmit                          # TypeScript check
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native + Expo SDK 55 |
| Language | TypeScript (strict, zero `any`) |
| Routing | expo-router (file-based, tabs + modals) |
| Storage (non-PHI) | @react-native-async-storage/async-storage |
| Storage (PHI) | react-native-mmkv + expo-secure-store (encrypted wrapper in `secure-storage.ts`) |
| Animations | react-native-reanimated |
| Health Data | react-native-health (iOS) + react-native-health-connect (Android) |
| Auth | Supabase Auth — email + Apple Sign-In |
| Subscriptions | RevenueCat (react-native-purchases) |
| Analytics | PostHog (privacy-first, zero PHI) |
| Camera/Barcode | expo-camera (CameraView, BarcodeScanner) |
| AI Coach | Claude API via Express backend proxy (SSE streaming) |
| Community | Supabase tables (RLS) |

---

## Architecture Overview

```
app/
  _layout.tsx              # Root Stack — AuthProvider + SubscriptionProvider + ThemeProvider
  index.tsx                # Branded splash — awaits AuthContext loading, then routes
  sign-in.tsx              # Email/password + Apple Sign-In
  auth.tsx                 # Biometric re-auth gate (15-min session timeout)
  privacy-policy.tsx       # In-app privacy policy
  paywall.tsx              # RevenueCat paywall (Monthly/Annual, calm design)
  onboarding/index.tsx     # 10-step conversational onboarding
  eat/
    barcode-scanner.tsx    # expo-camera CameraView, EAN/UPC/Code128, found/not-found/offline
  (tabs)/
    _layout.tsx            # 5 tabs: Home, Learn, Eat, Coach, Progress
    index.tsx              # Home dashboard
    learn.tsx              # 84 lessons (Weeks 1–12) + 4 decision flows
    eat.tsx                # Plate Builder, Meal Logger, Restaurant Mode, Food Search
    coach.tsx              # AI coach (Claude API) + Community SegmentedControl
    progress.tsx           # Consistency calendar, weight, stability scores
  community/               # Thread list, thread view, composer, guidelines

src/
  theme/tokens.ts          # Design tokens: lightColors, darkColors, 15 gradient presets
  theme/ThemeContext.tsx   # ThemeProvider + useTheme() hook
  types/index.ts           # Full type system — FoodItem (source?, barcode?), FoodSource, UserFood,
                           #   CoachMessage, LessonReflection, PremiumFeature, etc.
  context/
    AuthContext.tsx         # useAuth() → { session, user, loading, signOut }
    SubscriptionContext.tsx # useSubscription() → { isPremium, status, loading, refresh }
  hooks/
    useFeatureGate.ts      # useFeatureGate(feature) → { allowed, showPaywall }
  services/
    supabase.ts            # Supabase client
    user-auth.ts           # signInWithEmail, signUpWithEmail, signInWithApple, signOut
    storage.ts             # AsyncStorage CRUD helpers
    secure-storage.ts      # MMKV + SecureStore encrypted wrapper (for all PHI)
    auth.ts                # Biometric auth, session timeout
    coach.ts               # Claude API streaming + offline fallback + system prompt
    coach-actions.ts       # Action block parser, suggestion chip generator
    food-database.ts       # searchFoods() — merges user foods + 344 UK foods
    food-api.ts            # lookupBarcode() via Open Food Facts API (offline-safe, returns null)
    user-foods.ts          # saveUserFood / getUserFoods / deleteUserFood (MMKV encrypted)
    recipe-service.ts      # Recipe search, filter, grouping
    restaurant-service.ts  # Restaurant chain search, filter
    purchases.ts           # RevenueCat: init, status, offerings, purchase, restore
    analytics.ts           # PostHog track/identify (zero PHI guarantee)
    audit-log.ts           # HMAC-chained audit log (SHA-256 tamper evidence)
    health-data.ts         # Unified HealthKit/Health Connect service (platform files: .ios.ts, .android.ts)
    ema.ts                 # EMA collection (3-5 check-ins/day, 21-day baseline)
    pattern-recognition.ts # Sliding-window co-occurrence, vulnerability windows
    insights.ts            # Pattern→insight, observation-only tone
    jitai-scheduler.ts     # Pre-emptive JITAI scheduling (15-30min before vulnerability)
    cycle.ts               # Cycle phase calculation, coach context, period logging
    notifications.ts       # expo-notifications wrapper, Android channels
    progressive-profile.ts # Days 2-7 deferred profile collection
    onboarding-algorithm.ts# BMR, deficit, protein, timing
    content-sharing.ts     # Share formatters for recipes/lessons/cravings
    community.ts           # Supabase community service (threads, posts, reports)
  data/
    lessons/               # 84 lessons (Weeks 1–12)
    flows/                 # 4 decision flows
    content/               # 12 craving redirects, onboarding content
    foods/uk-foods.ts      # Barrel re-export — 344 UK foods (9 category files)
    recipes/uk-recipes.ts  # 25 UK recipes
    restaurants/uk-chains.ts # 8 UK chains, 50 menu items

backend/
  server.js                # Express + Anthropic SDK proxy, /health keep-alive (14-min ping)
  package.json

__tests__/                 # 887 tests across 50 suites (TDD — all new code has tests first)
```

---

## Key Architectural Decisions

1. **TDD-first** — every service function has tests written before implementation. Run `npx jest path/to/test` (not full suite) while developing.

2. **HIPAA-ready storage** — PHI (weight, BMR, cycle, stability scores, coach messages) stored in MMKV + SecureStore encrypted wrapper (`secure-storage.ts`), NOT raw AsyncStorage. Non-PHI (lesson progress, UI prefs, onboarding flags) use AsyncStorage.

3. **AuthContext loading gate** — `app/index.tsx` awaits `useAuth().loading === false` before routing. This prevents the sign-in flash on cold start (fixed in Sprint 13).

4. **Theme system** — all screens use `useTheme()` hook + `createStyles(colors)` pattern. Zero hardcoded hex colors in screens. Dark mode supported at OS level (`userInterfaceStyle: "automatic"` in app.json).

5. **Food search merge** — `food-database.ts` `searchFoods()` merges `getUserFoods()` (user-created, appear first) with 344 UK local foods. `includeUserFoods: false` opt-out flag available.

6. **Barcode scanner** — `app/eat/barcode-scanner.tsx` uses `expo-camera` CameraView. On scan: calls `lookupBarcode()` → OFF API → maps to `FoodItem`. Context param routes back to caller (plate-builder or meal-logger) via `scannedFoodJson`.

7. **Feature gating** — `useFeatureGate(feature)` returns `{ allowed, showPaywall }`. Gates: Learn Week 5+, photo meal logging, Coach 10 msg/day. Analytics events fire on gate shown and paywall tap.

8. **Backend keep-alive** — `backend/server.js` self-pings `/health` every 14 min in production (uses `RENDER_EXTERNAL_URL` env var). Prevents Render free-tier cold starts during demo.

---

## What's Been Built (Summary)

### Core App (Phases 0–5B)
5-tab navigation, 10-step onboarding, 84 lessons (Weeks 1–12), 4 decision flows, plate builder, meal logger, restaurant mode, food search, AI coach (Claude API), progress screen, full type system, encrypted storage, biometric auth, audit logging, analytics, data export/deletion, HealthKit/Health Connect.

### Phase 6 (Sprints 1–13)
Test suite (887 tests), dark mode, community (Supabase), RevenueCat subscriptions, paywall, feature gates, crisis detection in coach, certificate pinning, EMA system, pattern recognition, JITAI delivery, women's cycle module, content sharing, Supabase auth (email + Apple), per-user data isolation.

### Sprint 17 (Food Database + Barcode)
- Open Food Facts API (`food-api.ts`) — `lookupBarcode()`, offline-safe
- Barcode scanner screen (`app/eat/barcode-scanner.tsx`) — expo-camera, EAN/UPC/Code128
- User-created foods (`user-foods.ts`) — CRUD in MMKV encrypted storage
- Food search now merges user foods + local 344 UK foods
- `FoodItem` type extended with `source?: FoodSource` and `barcode?: string`
- `FoodSource` type: `'local' | 'user_created' | 'open_food_facts'`
- Barcode icon added to `Icon.tsx`
- `onBarcodePress` prop added to `FoodSearch` component

---

## What's NOT Built Yet

| Item | Status |
|------|--------|
| BAA with Anthropic | Legal — required for HIPAA-compliant coach API |
| "My Foods" management screen | UI to view/edit user-created foods (user-foods.ts exists) |
| Plateau detection (Sprint 14) | Algorithm + protocol recommendations |
| Weekly summary report (Sprint 14) | Weekly digest screen |
| Return Protocol (Sprint 15) | Formal comeback flow for 7+ day lapse |
| Progress photos (Phase 8) | Monthly prompted photos, encrypted storage, timeline |
| Workout logging (Phase 9) | Exercise database, set/rep/weight, PR tracking |

See **ROADMAP-STRATEGIC.md** for full Phase 7+ roadmap.

---

## EAS Secrets Required for Production Build

```bash
eas secret:list
```

| Secret | Source |
|--------|--------|
| `EXPO_PUBLIC_REVENUECAT_API_KEY` | RevenueCat dashboard → iOS app → API key |
| `EXPO_PUBLIC_POSTHOG_API_KEY` | PostHog project settings |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project settings |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase project settings |

---

## Account Context

- **ReturnMethod work** → mr.mandartalele@gmail.com (personal Apple/EAS/RevenueCat)
- **Carisma work** → separate — never mix these contexts
- See `docs-and-notes/user_accounts.md` for full account reference

---

## Next Sprint: Phase 7 (Sprint 14 — Plateau Intelligence + Weekly Report)

See **BUILD-PROMPT-PHASE7.md** for full spec. Key tasks:
- Plateau detection algorithm (21-day rolling window)
- Plateau protocol recommendations
- Weekly summary report screen
- Weekly report notification (Sunday)
- 25+ new tests

Build command: `eas build --platform ios --profile production`
