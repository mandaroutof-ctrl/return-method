# ReturnMethod — Development Roadmap

> Generated 2026-03-09 from full codebase analysis. Updated 2026-04-04 — App Store readiness + design polish complete (887 tests / 50 suites, zero TS errors). Build 15 on TestFlight. Phase 7 Sprint 15 next.

---

## Progress Dashboard

```
Phase 0  Bugs          ████████████████████  100%  ✅ COMPLETE
Phase 1  Tests         ████████████████████  100%  ✅ COMPLETE
Phase 2  Security      ████████████████████  100%  ✅ COMPLETE
Phase 3  UX Polish     ████████████████████  100%  ✅ COMPLETE
Phase 4  HealthKit     ████████████████████  100%  ✅ COMPLETE
Phase 5  Production    ████████████████████  100%  ✅ COMPLETE
Phase 5B Immersion     ████████████████████  100%  ✅ COMPLETE
Phase 6  Future        ████████████████████  100%  ✅ COMPLETE (Sprint 13 done)
Sprint 11 Content+Comm ████████████████████  100%  ✅ COMPLETE
Sprint 12 Revenue      ████████████████████  100%  ✅ COMPLETE
Sprint 13 Demo Ready   ████████████████████  100%  ✅ COMPLETE (2026-04-02)
Sprint 17 Food+Barcode ████████████████████  100%  ✅ COMPLETE (2026-04-02)
Design Polish Build 15 ████████████████████  100%  ✅ COMPLETE (2026-04-04)
Phase 7  Behavioral    ░░░░░░░░░░░░░░░░░░░░    0%  Next (Sprint 15)
```

**Overall: 70/70 core tasks complete (100%) — v1.0.1 Build 13 on TestFlight!**
**Phase 6: 63/63 post-launch tasks complete — Sprints 1–13 + Sprint 17 complete**
**Next: Phase 7 (Sprint 14) — Plateau Intelligence + Weekly Report**

---

## What's Next — Remaining Tasks

### TestFlight — LIVE ✅

**v1.1.0 (Build 15) on TestFlight 2026-04-04.** ← current
- EAS Build ID: `f6dbb2f5-3c8a-4b3e-b57f-135765d1200d` (Build 12, Community MVP)
- Build 13 = HealthKit crash fix (all 4 native calls wrapped in try/catch)
- App Store Connect ID: `6760593361`
- Backend: https://returnmethod-api.onrender.com (Render free tier)
- Supabase Apple Sign-In: configured (Client ID = `com.returnmethod.app`)
- Note: EAS `appVersionSource: remote` — `app.json` buildNumber ignored; EAS auto-increments

**v1.0.1 (Build 10) — 2026-03-20** (superseded — pre-Community MVP)
- EAS Build ID: `537edcc1-95f4-4ff6-92f5-ca5c78acb17f`

**v1.0.0 (Build 5) — 2026-03-14** (superseded)
- EAS Build ID: `292aa245-e9cb-4e3d-8d27-8d06da04b0da`

### Business Decisions Required

| # | Decision | Dependency |
|---|----------|------------|
| C2 | Per-user authentication (email/social login) | Requires auth provider selection |
| C3 | BAA with Anthropic for coach API | Requires legal/commercial agreement |

---

## Pre-TestFlight Blockers

> These must be resolved before task 5.10 (TestFlight submission).

| # | Blocker | Status |
|---|---------|--------|
| B1 | Deploy backend to Render | ✅ DONE — https://returnmethod-api.onrender.com |
| B2 | Generate `rmApiKey` and set in app.json + backend | ✅ DONE |
| B3 | Set `apiUrl` in app.json pointing to Render backend | ✅ DONE |
| B4 | Create PostHog project and set EAS secret | ✅ DONE — EAS secret `EXPO_PUBLIC_POSTHOG_API_KEY` set |
| B5 | Fix privacy policy date placeholders | ✅ DONE — 14 March 2026 |
| B6 | Fix domain mismatch → returnmethod.app everywhere | ✅ DONE |
| B7 | Fix 3 remaining `any` types + health-data types | ✅ DONE |
| B8 | Verify on physical iPhone: biometrics, HealthKit, haptics, coach | ✅ DONE — TestFlight build tested |

---

## Current State Summary

| Category | Score | Status |
|----------|:-----:|--------|
| Type Safety | 10/10 | Zero `any` types, zero TS errors |
| Content Quality | 10/10 | 84 lessons (12 weeks), 4 flows, 12 cravings, 344 UK foods — zero shame language |
| UI/UX Polish | 9/10 | Animations, gradients, frosted glass — premium feel |
| Architecture | 8/10 | Clean. Lesson viewer split into diagram sub-components |
| Error Handling | 8/10 | Error boundaries, try/catch on async, input validation |
| Security | 9/10 | Encrypted storage, biometric auth, audit logging, HMAC chains |
| Test Coverage | 9/10 | 887 tests across 50 suites (services, components, data, theme, intelligence, cycle, content-sharing, auth, community, purchases, food-api, user-foods, barcode) |
| Backend | 8/10 | API key auth, rate limiting, CORS restricted, HTTPS enforced |
| HIPAA Readiness | 9/10 | PHI encrypted at rest, auth gating, audit trail, data rights |

---

## Completed Phases

<details>
<summary><strong>Phase 0: Critical Bugs</strong> — 5/5 ✅</summary>

- [x] **0.1** Fix `as any` type assertion → `app/index.tsx:67`
- [x] **0.2** Replace `Date.now()` user ID with UUID
- [x] **0.3** Add input validation (age 13-120, weight 30-300kg, height 100-250cm)
- [x] **0.4** Wrap all `useFocusEffect` async calls in try/catch
- [x] **0.5** Add error boundary component → `src/components/ErrorBoundary.tsx`

</details>

<details>
<summary><strong>Phase 1: Test Infrastructure</strong> — 7/7 ✅</summary>

- [x] **1.1** Install Jest + React Native Testing Library + jest-expo
- [x] **1.2** Configure Jest with TypeScript, module mocking
- [x] **1.3** Tests for `onboarding-algorithm.ts`
- [x] **1.4** Tests for `storage.ts` (mock AsyncStorage)
- [x] **1.5** Tests for `coach.ts` (mock fetch, offline fallback)
- [x] **1.6** Data integrity tests (all 56 lessons have required fields)
- [x] **1.7** Component tests for Card, Button

</details>

<details>
<summary><strong>Phase 2: Security Hardening — HIPAA Critical</strong> — 14/14 ✅</summary>

- [x] **2.1** Encrypted storage with `react-native-mmkv` + `expo-secure-store`
- [x] **2.2** `src/services/secure-storage.ts` — encrypted wrapper for PHI
- [x] **2.3** Migrate all PHI storage calls to encrypted storage
- [x] **2.4** Biometric/PIN authentication on app open
- [x] **2.5** 15-min idle session timeout with re-auth
- [x] **2.6** Audit logging service with HMAC tamper-evidence
- [x] **2.7** "Delete All My Data" feature in Settings
- [x] **2.8** "Export My Data" feature (JSON) in Settings
- [x] **2.9** Backend: API key authentication middleware
- [x] **2.10** Backend: rate limiting (100 req/15min)
- [x] **2.11** Backend: input validation middleware
- [x] **2.12** Backend: CORS restricted to app origin
- [x] **2.13** Backend: HTTPS enforcement via `helmet`
- [x] **2.14** Strip all `console.*` in prod builds

</details>

<details>
<summary><strong>Phase 3: UX Polish & Missing Features</strong> — 10/10 ✅</summary>

- [x] **3.1** Persist coach conversations to storage
- [x] **3.2** Persist lesson reflection text
- [x] **3.3** Timezone-aware greeting
- [x] **3.4** Split lesson viewer into diagram sub-components
- [x] **3.5** Weight unit toggle (kg/lbs) in onboarding + progress
- [x] **3.6** Meal time editing
- [x] **3.7** Duplicate meal detection
- [x] **3.8** Accessibility: VoiceOver labels on all interactive elements
- [x] **3.9** Reduced motion support (respects system preference)
- [x] **3.10** Dynamic type / font scaling support

</details>

<details>
<summary><strong>Phase 4: HealthKit / Health Connect</strong> — 10/10 ✅</summary>

- [x] **4.1** Install `react-native-health` (iOS) + `react-native-health-connect` (Android)
- [x] **4.2** Update `app.json` with health permissions + descriptions
- [x] **4.3** `src/services/health-data.ios.ts` — HealthKit read/write
- [x] **4.4** `src/services/health-data.android.ts` — Health Connect read/write
- [x] **4.5** `src/services/health-data.ts` — web stub
- [x] **4.6** Platform-specific module resolution (ios/android/web)
- [x] **4.7** "Connect Health Data" optional card in Settings
- [x] **4.8** Auto-sync weight from HealthKit to Progress screen
- [x] **4.9** Tests for unified health data service
- [x] **4.10** Run `npx expo prebuild` + test on physical device

</details>

---

## Active Phases

### Phase 5: Analytics & Production Prep — 10/10 ✅

- [x] **5.1** Install PostHog (privacy-first, no PHI in events)
- [x] **5.2** Analytics events (screen views, lesson completion, feature usage)
- [x] **5.3** Audit: NO PHI in analytics events — PASS (21 calls, 0 PHI)
- [x] **5.4** Run `eas init` to link to Expo account
- [x] **5.5** Configure Apple Developer credentials in `eas.json`
- [x] **5.6** Build preview profile + test on physical device
- [x] **5.7** Privacy policy (plain language, GDPR + HIPAA)
- [x] **5.8** Privacy policy screen in app Settings
- [x] **5.9** Security review on full codebase — 4 critical fixed
- [x] **5.10** Build production + submit to TestFlight (2026-03-14, Build 5)

<details>
<summary><strong>Security Fixes Applied (from 5.9 review)</strong></summary>

| Severity | Fix | Detail |
|----------|-----|--------|
| CRITICAL | C1 | Replaced `Math.random()` with expo-crypto CSPRNG for encryption keys |
| CRITICAL | C4 | HTTPS enforcement for coach API URL in production |
| HIGH | H1 | Export file cleaned up after sharing (prevents PHI on disk) |
| HIGH | H2 | Default biometric auth to ON during onboarding |
| HIGH | H3 | Replaced `Math.random()` UUID with expo-crypto `randomUUID()` |
| HIGH | H4 | Session timeout timestamp moved to expo-secure-store |
| MEDIUM | M1 | 30s AbortController timeout on coach API fetch calls |
| MEDIUM | M4 | Request logging middleware (timestamp, hashed IP, endpoint, status) |
| MEDIUM | M5 | HMAC chain on audit log entries (SHA-256, keyed secret) |
| MEDIUM | M6 | Data deletion clears SecureStore keys + export files |
| LOW | L1 | Babel config strips ALL console methods in production |
| — | — | Analytics opt-out toggle with PostHog teardown/reinit |

**Remaining:** C2 (per-user auth) + C3 (BAA with Anthropic) — requires business decisions.

</details>

---

## Phase 5B: Visual Immersion — 14/14 ✅

**Philosophy: "The app should feel like a warm room, not a control panel."**

Three principles: **Breathe** (gentle ambient motion), **Float** (layered spatial depth), **Disappear** (UI gets out of the way).

**Constraint:** Every change must REDUCE cognitive load. No new UI elements, labels, or controls. All animations respect `useReducedMotion()`. New dependency: `expo-haptics` only.

### Layer 1: Ambient Life (Highest Impact)

- [x] **5B.1** Breathing gradient background — time-of-day ambient color shift (morning warm cream, afternoon cool sage, evening golden, night dim). `LinearGradient` with 60s `withTiming` opacity cycle 0.3→0.6→0.3. Subconscious, not noticeable.
- [x] **5B.2** Soft parallax on scroll — header gradients shift at 0.3x scroll speed using `useSharedValue` + `interpolate`. Creates depth without performance cost.
- [x] **5B.3** Haptic feedback — `expo-haptics` on: lesson complete (Success), meal logged (Light), "Return" press (Medium), weekly save (Success). Zero visual change, pure sensory.

### Layer 2: Micro-Interactions (High Delight)

- [x] **5B.4** Staggered spring card entry — replace uniform `FadeInDown` with `FadeIn` + subtle scale (0.95→1), each card 80ms apart. `springify().damping(18).stiffness(120)`. Cards "breathe in" rather than drop.
- [x] **5B.5** Points ring glow pulse — Home `ProgressRing` gets glow: <50% static, 50-99% subtle pulse (2s cycle, opacity 0.08→0.15), 100% single warm pulse + haptic then static.
- [x] **5B.6** Rhythm timeline active glow — current time block gets soft brand glow shadow + scale 1.02. Past blocks show dot opacity shift. Future blocks stay neutral. Zero new UI.
- [x] **5B.7** Coach message animations — user messages `SlideInRight.springify()`, assistant messages `FadeIn` + translateY 8→0. Typing indicator: 3 dots with staggered opacity pulse (200ms offset each).
- [x] **5B.8** Tab switch crossfade — outgoing tab content opacity 1→0 (150ms), incoming 0→1 (200ms). Removes "jump cut" feeling.

### Layer 3: Spatial Depth

- [x] **5B.9** Floating action cards — Home quick actions ("Log Meal", "Build Plate", "I Slipped") get subtle idle `translateY` oscillation (0→-2→0, 4s cycle). Stops during scroll.
- [x] **5B.10** Glass depth on iOS — enhance `glass` card variant with `blur(2)` backdrop. Solid fallback on Android. Makes overlapping elements feel 3D.
- [x] **5B.11** Progress calendar transitions — day dot state changes animate: empty→logged scales 0→1 with spring. Color transitions smooth, not instant.

### Layer 4: Cognitive Load Reduction

- [x] **5B.12** Smart defaults — meal logger pre-selects time based on hour (before 10am→Breakfast, 10am-2pm→Lunch, etc.). Weight entry shows last weight as placeholder. Coach quick prompts adapt to time-of-day + recent activity.
- [x] **5B.13** Progressive disclosure on Learn — only current week expanded, previous weeks collapsed, next week shows title + "unlocks in X days", future weeks hidden entirely (not locked at 40% opacity — just absent). Cuts visible content ~70%.
- [x] **5B.14** Progress screen grouping — reorganize into 2 clear zones: "This Week" (calendar + stability scores side-by-side) and "My Journey" (weight trend + identity statement). Reduce sections from 5 to 2.

### What NOT to Do (Guardrails)

| Temptation | Why it fails |
|------------|-------------|
| Dark mode overhaul | Adds toggle decision. Ship later (Phase 6E.3) |
| Lottie animations | Heavy dependency, overkill for calm app |
| Custom fonts | System font = familiar = calm |
| Bottom sheets/modals | Every modal is a decision interruption |
| Notification badges/counts | Creates urgency = opposite of calm |
| Gamification (streaks/XP) | App explicitly avoids shame/competition |

---

## Phase 6: Post-Launch Roadmap

> Reprioritized 2026-03-15 from TestFlight feedback, user testing, and research across 6 domains:
> health app UX, AI coach interfaces, food behavior psychology, women's cycle apps, body type science, UK food databases.

**55 tasks across 7 sprints + legacy backlog. 15 new from feedback, 31 carried forward, 1 deep expansion, 8 from intelligence decomposition (6.10→6, 6.11→4).**

### Research Findings (Informing Priorities)

<details>
<summary><strong>Key Research Decisions</strong></summary>

| Topic | Finding | Impact |
|-------|---------|--------|
| **Health App UX** | Model onboarding on Noom's conversational quiz, daily loop on Calm's single-anchor, tone on Rise's async coaching. No streaks, no data walls. | Informs #6.4 user flow rethink |
| **AI Coach** | Chat = command surface. Lark is gold standard for NL actions. Intent detection + tool execution + inline confirmation cards. Suggestion chips + context memory. | Informs #6.5 coach actionable |
| **Food Psychology** | JITAI framework. Cravings peak 3-5PM & 8-11PM. 14-21 days EMA data per user. Proactive nudges 15-30min before vulnerability. Max 1-2/day, curiosity-framed. | Informs #6.10 pattern recognition |
| **Women's Cycle** | Be behavioral layer, NOT tracker. Integrate via HealthKit. Luteal +100-300kcal most evidence-backed. Anonymous mode, opt-in, no fertility features. | Informs #6.14 cycle module |
| **Body Types** | **REJECTED.** Somatotypes are pseudoscience (Sheldon 1940s). Image analysis = legal/ethical/bias risk. Personalize via validated inputs. | #13 dropped |
| **UK Food DB** | Seed from COFID (gov.uk McCance & Widdowson). Open Food Facts UK for branded. Add `locale` field to India schema. ~50 priority UK meals. | Informs #6.8 UK food DB |

</details>

### Dependency Map

```
#6.1 Coach Input ←── DONE ✅
#6.2 Coach Speed ←── DONE ✅

#6.8 UK Food DB ←── DONE ✅
 ├─→ #6.20 Food System Expansion ←── DONE ✅ (Sprint 2B)
 │    ├─→ #6.21 Processing Level + Swap Intelligence ←── DONE ✅
 │    ├─→ #6.22 Coach Swap Awareness ←── DONE ✅
 │    └─→ #6.23 Deep Expansion 140→344 ←── DONE ✅ (Sprint 2C)
 └─→ #6.7 Recipe System ←── DONE ✅
      ├─→ #6.5 Coach Actions ←── DONE ✅
      │    └─→ #6.10 Pattern Recognition ←── DONE ✅ (Sprint 5, 6 sub-tasks)
      │         └─→ #6.11 Tailored Notifications ←── DONE ✅ (Sprint 5, 4 sub-tasks)
      └─→ #6.9 Restaurant Mode UK ←── DONE ✅

#6.24 FoodSearch Component ←── DONE ✅
 ├─→ #6.25 Plate Builder Integration ←── DONE ✅
 ├─→ #6.26 Meal Logger Integration ←── DONE ✅
 ├─→ #6.27 Food Detail Bottom Sheet ←── DONE ✅
 └─→ #6.28 FoodSearch Tests ←── DONE ✅

#6.3 Points Explained ←── DONE ✅
#6.16 Plate Favorites ←── DONE ✅
#6.17 Elevator Pitch ←── Skipped (deferred by user)
#6.4 User Flow Rethink ←── DONE ✅
#6.15 Dark Mode ←── DONE ✅ (infrastructure + all screen migration complete)

#6.10a EMA Types + Storage ←── DONE ✅
 ├─→ #6.10b EMA Collection Service ←── DONE ✅
 │    └─→ #6.10e EMA UI + Insights Display ←── DONE ✅
 └─→ #6.10c Pattern Recognition Engine ←── DONE ✅
      ├─→ #6.10d Insights Engine + Coach Context ←── DONE ✅
      │    └─→ #6.10e Insights Display ←── DONE ✅
      └─→ #6.11a Notification Infrastructure ←── DONE ✅
           └─→ #6.11b JITAI Delivery Engine ←── DONE ✅
                └─→ #6.11c Content Templates + Settings UI ←── DONE ✅
#6.10f EMA + Pattern Tests ←── DONE ✅
#6.11d Notification Tests ←── DONE ✅

#6.14 Cycle Module ←── DONE ✅ (types + service + pattern recognition + coach + 29 tests)
#6.19 Community ←── DONE ✅ (Sprint 11)
```

---

### Sprint 1: Fix the Broken (Week 1-2) — 4/5 ✅ (1 skipped)

> P0 bugs + quick wins. Unblock coach, clarify points, prepare for App Store.

| # | Task | Category | Effort | Status |
|---|------|----------|:------:|:------:|
| 6.1 | **Fix coach text input** — input bar was hidden behind floating tab bar. Fixed: added `flex: 1` to FlatList + `paddingBottom: insets.bottom + 64` to input bar. | Bug | S | [x] |
| 6.2 | **Fix coach speed** — keeping Sonnet for quality. Render upgrade to Starter ($7/mo) needed to eliminate cold starts. See upgrade steps below. | Infra | M | [x] |
| 6.3 | **Explain points system** — dismissable "How Points Work" card on Home + explanation section in onboarding StepPlan. Added `info`/`close` icons. | UX | S | [x] |
| 6.16 | **Plate builder favorites** — `PlateTemplate` type, CRUD storage, Save as Favorite on review, horizontal favorites bar on step 1, long-press to delete. | Enhancement | S | [x] |
| 6.17 | **Elevator pitch** — define user-facing positioning for App Store description, onboarding, marketing. Not internal "behavioral operating system" — human language. | Business | S | skipped |

**Sprint 1 total: 3S + 1M = ~2 weeks**

#### Render Upgrade Steps (for 6.2)

1. Go to [Render Dashboard](https://dashboard.render.com) → `returnmethod-api` service
2. Change plan from **Free** to **Starter** ($7/mo)
3. This eliminates the 50-60s cold start — service stays warm
4. No code changes needed. Model stays as Sonnet for coaching quality.

---

### Sprint 2: Food Foundation (Week 3-5) — 2/2 ✅ COMPLETE

> The critical chain. Recipes make the points system tangible. Without this, points are abstract.

| # | Task | Category | Effort | Status |
|---|------|----------|:------:|:------:|
| 6.8 | **UK food database** — 52 COFID-based food items (now 344 after Sprint 2C) in `src/data/foods/uk-foods.ts` (barrel). Food database service with search, filter, points calculation in `src/services/food-database.ts`. Types: `FoodItem`, `FoodLocale`, `FoodCategory`, `DietaryTag`, `ProcessingLevel`. 48 tests. | Content | L | [x] |
| 6.7 | **Recipe system** — 25 UK recipes (5 breakfast, 8 lunch, 8 dinner, 4 snack) in `src/data/recipes/uk-recipes.ts`. Recipe service in `src/services/recipe-service.ts`. Recipe list + detail screens. 29 tests. | Feature | L | [x] |

**Sprint 2 total: 2L = ~3 weeks. Note: effort reduced from XL due to existing India architecture.**

---

### Sprint 2B: Food System Expansion (Week 12-13) — 3/3 ✅ COMPLETE

> Strengthen the UK food foundation with concepts from the Indian food system architecture.
> Processing awareness, swap intelligence, alias coverage, and 3x food expansion.

| # | Task | Category | Effort | Status |
|---|------|----------|:------:|:------:|
| 6.20 | **UK food expansion** — Expanded from 52 to 140 UK foods (now 344 after Sprint 2C). Split `uk-foods.ts` into 9 category files (uk-proteins, uk-vegetables, uk-carbs, uk-fats, uk-fruits, uk-dairy, uk-drinks, uk-condiments, uk-composite) with barrel re-export preserving import path. Added takeaway staples (fish & chips, tikka masala, kebab, pizza, burger), pub food (steak pie, Sunday roast, scampi, ploughman's), 16 drinks (lager, wine, spirits, cola, tea, coffee, protein shake), 10 condiments, 8+ snacks, breakfast items (bacon, sausage, hash brown, Weetabix, cornflakes, full English). COFID + Open Food Facts UK sources. | Content | L | [x] |
| 6.21 | **Processing level + swap intelligence** — Added `ProcessingLevel` type and `betterSwaps` field to `FoodItem`. All 140 foods classified (100% coverage). 20+ foods with betterSwaps. `getBetterSwaps()` and `getFoodsByProcessingLevel()` service functions. `processingLevel` filter on `searchFoods()`. 60%+ alias coverage with UK colloquial terms. 17 new tests (43 total). | Enhancement | M | [x] |
| 6.22 | **Coach swap awareness** — Added PROCESSING AWARENESS section to coach system prompt. `buildSwapSummary()` generates top 12 swaps by points saved, injected as BETTER SWAPS block in `buildFoodContext()`. Coach informed to suggest swaps calmly when user mentions ultra-processed food. No shame — just inform and offer. | Enhancement | S | [x] |

**Sprint 2B total: 1L + 1M + 1S = ~2 weeks**

---

### Sprint 2C: Food Database Deep Expansion (Week 13-14) — 1/1 ✅ COMPLETE

> Every food a UK resident might mention to the AI coach should return accurate points.
> Multicultural British eating: British-Indian, British-Chinese, Turkish/Middle Eastern, Caribbean, ready meals, sandwiches, desserts.

| # | Task | Category | Effort | Status |
|---|------|----------|:------:|:------:|
| 6.23 | **Deep food expansion 140→344** — Added 204 new foods across all 9 category files. British-Indian (20): chicken tikka masala, lamb korma, saag paneer, dal, samosa, pakora, biryani, etc. British-Chinese (15): sweet & sour chicken, chow mein, crispy duck, egg fried rice, etc. Turkish/Middle Eastern (7): doner kebab, falafel wrap, shawarma, hummus plate, etc. Caribbean (8): jerk chicken, rice & peas, ackee & saltfish, plantain, etc. Ready meals (15): microwave lasagne, chicken kiev, fish fingers, pot noodle, etc. Sandwiches/wraps (12): BLT, club sandwich, chicken wrap, cheese toastie, etc. Breakfast (10): porridge, pain au chocolat, croissant, Coco Pops, etc. Desserts (15): sticky toffee pudding, Bakewell tart, treacle sponge, rice pudding, etc. Plus additional proteins (+10), carbs (+9), vegetables (+5), fruits (+6), fats (+8), drinks (+10), condiments (+15), dairy (+2). All foods have ≥2 aliases, processingLevel, COFID-sourced kcal values. 48 tests passing (4 new Sprint 2C coverage tests). | Content | L | [x] |

**Sprint 2C total: 1L = ~1 week**

---

### Sprint 3: Smart Coach (Week 6-8) — 2/2 ✅ COMPLETE

> Coach becomes an intelligent assistant that controls the app, not just a chatbot.
> Research basis: Lark (NL actions), Noom (behavior change), Youper (CBT), Woebot (therapeutic UX).

| # | Task | Category | Effort | Status |
|---|------|----------|:------:|:------:|
| 6.5 | **Coach actionable MVP** — Action types, block parser, suggestion chip generator in `src/services/coach-actions.ts`. Enhanced system prompt with food/recipe context. Inline action cards in coach (log meal → daily log, recipe → detail screen). 24 tests. | Feature | L | [x] |
| 6.9 | **Restaurant Mode UK** — 8 UK chains (Nando's, Wagamama, Pizza Express, Greggs, Pret, Costa, Wetherspoons, Toby Carvery) with 50 menu items in `src/data/restaurants/uk-chains.ts`. Restaurant service with search/filter. Tab switcher UI (UK Chains / Cuisine Guide). Coach prompt updated. 22 tests. | Enhancement | M | [x] |

**Sprint 3 total: 1L + 1M = ~3 weeks**

---

### Sprint 4: Flow & Polish (Week 9-11) — 3/3 ✅ COMPLETE

> Redesign the user journey based on research. Add dark mode.
> Research basis: Noom onboarding, Calm daily anchor, Rise coaching tone, Bearable correlation insights.

| # | Task | Category | Effort | Status |
|---|------|----------|:------:|:------:|
| 6.4 | **User flow rethink** — 10-screen conversational onboarding (Noom model). "Your Why" emotional anchoring (5 options + custom, with affirmation screen). Single daily anchor on home (priority: slipped → rhythm → lesson → done). Progressive profile (Days 2-7: activityLevel, socialEating, dietary, workSchedule). Immediate personalized rhythm within 90 seconds. New `progressive-profile.ts` service with 29 tests. Coach system prompt includes `yourWhy`. Migration for existing v1 profiles. | UX | L | [x] |
| 6.15 | **Dark mode** — `lightColors` + `darkColors` palettes in `src/theme/tokens.ts`. `ThemeContext.tsx` with ThemeProvider, useTheme hook, ThemeMode persistence. Root/tab layouts theme-aware. Settings appearance toggle (System/Light/Dark). 8 tests. | Enhancement | M | [x] |
| 6.15-migrate | **Dark mode screen migration** — All screens and components migrated to dynamic `useTheme()` + `createStyles(colors)`. 13 UI components, 4 diagram components (DiagramRenderer, DiagramNode, PlateSection, RhythmBlock), all tab screens (coach, progress), all other screens (auth, privacy-policy, onboarding with 9 sub-components), learn screens (flows, lessons). Every file uses `useTheme()` — zero remaining static `colors` imports. | Migration | M | [x] |

**Sprint 4 total: 1L + 2M = ~3 weeks**

---

### Sprint 4B: Smart Food Search (Week 14-15) — 5/5 ✅ COMPLETE

> Surface the 344-food intelligence in existing UI flows. Users never see the food database today —
> the plate builder uses hard-coded lists, the meal logger accepts free text, and the coach only references foods in conversation.
> This sprint wires the database into 3 existing flows via a reusable `FoodSearch` component.

| # | Task | Category | Effort | Status |
|---|------|----------|:------:|:------:|
| 6.24 | **FoodSearch component** — `src/components/ui/FoodSearch.tsx`. Reusable search + results: debounced 300ms input, calls `searchFoods()`, results with food name + serving label, points badge (brand pill), processing dot (green/amber/gray — no red), dietary tag chips (V, VN, GF). Multi-select mode for veg/fat steps. Ultra-processed swap suggestions ("Try instead?" in accent, not error). "Something else..." free text fallback. Empty state shows 6 popular foods. Dark mode, FadeIn animation, haptic feedback, reduced motion support. Added `search` icon to Icon component. Exported from `ui/index.ts`. | Component | M | [x] |
| 6.25 | **Plate builder integration** — Replaced hard-coded chip lists in `app/eat/plate-builder.tsx` with `<FoodSearch>`. Protein step (single select), vegetables (multi-select), carbs (single), fats (multi). Selected foods shown as removable chips with points. Review step shows actual points from database + processing level dots + section subtotals + total estimated points card. Favorites load and resolve food items for points display. "None this meal" / "None added" buttons for carbs/fats. Free text fallback. `estimatedPoints` param passed to meal logger. | Integration | M | [x] |
| 6.26 | **Meal logger integration** — Replaced free text `proteinSource` input in `app/eat/meal-logger.tsx` with `<FoodSearch>`. Auto-fills `estimatedPoints` from `food.pointsPerServing`, sets `proteinSource` to `food.name`, stores `food.id` as `foodId` and `processingLevel`. Ultra-processed foods show "Try instead?" swap suggestions (up to 3, with "Saves X" badges). Points remain manually editable after auto-fill. Free text fallback via "Something else...". Accepts `estimatedPoints` param from plate builder. Updated `MealEntry` type with `foodId?: string` and `processingLevel?: ProcessingLevel`. | Integration | M | [x] |
| 6.27 | **Food detail bottom sheet** — `src/components/ui/FoodDetailSheet.tsx`. Custom animated slide-up sheet using `react-native-reanimated` (`SlideInDown`/`SlideOutDown`, spring animation, backdrop fade). Triggered by coach `lookup_food` action card and plate builder review. Shows: food name + category badge, points per serving (large, prominent), serving size (`130g · 1 breast`), processing level with plain-English label + colored dot (green/amber/gray — no red), protein per serving, dietary tags row, better swaps section ("You could also try:" with "Saves X" badges, tappable to replace). "Log this meal" button navigates to meal logger with food pre-filled. Integrated in `plate-builder.tsx` (review screen) and `coach.tsx` (`lookup_food` action handler resolves food from database → opens sheet). Exported from `ui/index.ts`. | Component | M | [x] |
| 6.28 | **FoodSearch tests** — `__tests__/components/FoodSearch.test.tsx`. 12 tests: renders input with placeholder, default placeholder, debounced `searchFoods` call, displays results with name/points/serving, calls `onSelect` on tap, shows "Something else..." free text fallback, calls `onFreeText` on press, filters by category, supports multi-select mode, shows popular foods empty state, clear button works, respects dark mode theme. Updated `jest.setup.js` reanimated mock: added `Animated.View`/`Text` on default export, `FadeIn.delay().duration()` chain, `SlideInDown.springify().damping().stiffness()` chain, `SlideOutDown.duration()`. All 395 tests pass (17 suites). | Tests | S | [x] |

**Sprint 4B total: 4M + 1S = ~2 weeks**

---

### Sprint 5: Intelligence (Week 15-19) — 10/10 ✅ COMPLETE

> The differentiator. Psychology-driven pattern recognition, not gamification.
> Research basis: JITAI framework (Nahum-Shani), EMA methodology, COM-B model (Michie).
>
> Task 6.10 (XL) decomposed into 6 sub-tasks. EMA data collection feeds pattern recognition,
> which feeds insight generation, which feeds coach context. Notifications (6.11) are separate —
> this sprint builds the intelligence layer; 6.11 builds the delivery mechanism.

| # | Task | Category | Effort | Status |
|---|------|----------|:------:|:------:|
| 6.10a | **EMA types + storage** — Add types to `src/types/index.ts`: `EMAResponse` (timestamp, mood 1-10, hunger 1-10, energy 1-10, stress 1-10, context tags, craving present, notes), `EMAPromptSchedule` (time slots, enabled, last shown), `BehaviorPattern` (type, confidence, description, evidence dates, first/last detected), `PatternInsight` (pattern ref, observation text, generated date, shown, dismissed), `VulnerabilityWindow` (day-of-week, time range, trigger type, confidence). Storage keys: `rm_ema_YYYY-MM-DD` (encrypted, array of EMA responses per day), `rm_patterns` (detected patterns), `rm_insights` (generated insights), `rm_ema_schedule` (prompt schedule config). Add CRUD helpers to `storage.ts`: `saveEMAResponse()`, `getEMAResponses(date)`, `getEMAResponsesForRange(start, end)`, `savePatterns()`, `getPatterns()`, `saveInsights()`, `getInsights()`. | Foundation | M | [x] |
| 6.10b | **EMA collection service** — `src/services/ema.ts`. Prompt scheduling engine: 3-5 check-ins daily at contextually appropriate times (morning after wake, mid-morning, post-lunch, late afternoon 3-5PM craving window, evening). Time-aware: no prompts during sleep hours (from profile), no prompts within 30min of last response, respect `useReducedMotion`. 21-day baseline period: `getBaselineDaysRemaining(profile)`, `isBaselineComplete(profile)`, `getDataSufficiency()` (min 3 responses/day, 14 of 21 days). Prompt content: mood/hunger/energy/stress sliders (1-10, labeled anchors at 1/5/10), context chips (at_home, at_work, commuting, social, alone, exercising, tired, bored, stressed), craving boolean + optional trigger tag. `getCurrentEMAPrompt(profile, hour, todayResponses)` returns prompt or null. Adaptive frequency: reduce to 3x/day after baseline if engagement drops below 60%. | Service | L | [x] |
| 6.10c | **Pattern recognition engine** — `src/services/pattern-recognition.ts`. Sliding-window co-occurrence analysis over 7/14/21-day windows. **Temporal patterns:** slip time clustering (which hours/days slips occur), meal timing drift detection (comparing actual vs planned rhythm), craving time mapping (peak vulnerability hours from EMA data). **Co-occurrence patterns:** mood→food correlations (low mood + ultra-processed, high stress + snacking), context→slip links (social eating + overshoot, alone + craving), energy→meal quality (low energy afternoon + skipped protein at lunch). **Statistical rigor:** minimum 5 occurrences before surfacing pattern, confidence scoring (0-1 based on consistency), Bayesian-inspired: P(slip | context) vs P(slip | no context). **Output:** `detectPatterns(logs, emaData, profile)` returns `BehaviorPattern[]` sorted by confidence. `getVulnerabilityWindows(patterns)` returns predicted risk times. Run on daily log save (debounced, not real-time). | Service | L | [x] |
| 6.10d | **Insights engine + coach context** — `src/services/insights.ts`. Convert `BehaviorPattern[]` to human-readable `PatternInsight[]`. **Tone rules:** observations only ("You tend to...", "On days when you...", "Interesting — your Tuesdays..."), NEVER prescriptions ("You should...", "Try to...", "Stop doing..."). Template system with pattern-type→template mapping. **Freshness:** same pattern insight not shown within 7 days, max 1-2 new insights per day, dismissed insights not repeated for 30 days. **Coach integration:** `buildPatternContext(patterns, insights)` generates PATTERN OBSERVATIONS block for coach system prompt — coach can reference patterns conversationally but doesn't lecture. Add to `buildCoachRequest()` in `coach.ts`. **Insight lifecycle:** generated → shown → acknowledged/dismissed → cooldown. | Service | M | [x] |
| 6.10e | **EMA UI + insights display** — In-app EMA prompt cards following `progressive-profile.ts` pattern (non-blocking, dismissable). **EMA prompt card:** appears on Home screen when prompt is due, quick-tap sliders (thumb-friendly, haptic on select), context chips (multi-select), "Not now" dismiss (counts as skip, not failure). FadeIn + slide animation, respects reduced motion. **Insights card on Home:** "Pattern spotted" card below daily anchor when new insight available. Tap to expand observation text. Calm presentation (no urgency, no badges). **Baseline progress:** subtle "Learning your patterns — Day X/21" indicator during baseline period (not a progress bar — a quiet note). **Settings:** EMA frequency preference (3x or 5x daily), quiet hours override. | UI | M | [x] |
| 6.10f | **EMA + pattern tests** — `__tests__/services/ema.test.ts`: prompt scheduling (time-aware, frequency, sleep hours, baseline detection, data sufficiency, adaptive frequency). `__tests__/services/pattern-recognition.test.ts`: sliding window calculation, co-occurrence detection (mood→food, context→slip), temporal clustering (slip times, meal drift), confidence scoring, minimum occurrence threshold, vulnerability window generation. `__tests__/services/insights.test.ts`: template generation, tone validation (no prescriptive language), freshness rules (7-day cooldown, 30-day dismiss), coach context building, insight lifecycle. Target: 40+ tests across 3 suites. | Tests | S | [x] |
| 6.11a | **Notification infrastructure** — Install `expo-notifications`. `src/services/notifications.ts`: permission request flow (iOS provisional → explicit, Android channel setup), `requestNotificationPermissions()`, `getNotificationPermissionStatus()`. Notification types in `src/types/index.ts`: `NotificationCategory` (pattern_alert, meal_reminder, evening_reflection, morning_briefing), `NotificationPreferences` (enabled, quiet hours start/end, category toggles, frequency cap). Storage: `rm_notification_prefs`, `rm_notification_log_YYYY-MM-DD` (track what was sent to enforce frequency caps). `scheduleLocalNotification(title, body, trigger, category)`, `cancelScheduledNotifications(category?)`, `getScheduledNotifications()`. Android notification channels: "Pattern Insights" (default), "Meal Reminders" (optional), "Daily Briefing" (optional). | Infrastructure | M | [x] |
| 6.11b | **JITAI delivery engine** — `src/services/jitai-scheduler.ts`. Consumes `VulnerabilityWindow[]` from pattern recognition (6.10c). **Pre-emptive scheduling:** calculates notification times 15-30min before each vulnerability window, schedules via `expo-notifications` local triggers. **Frequency management:** hard cap 2 notifications/day, minimum 2-hour gap between notifications, no notifications during quiet hours. **Decay logic:** track per-pattern exposure count in `rm_notification_log`, after 3 exposures to same pattern type without user engagement (tap/open) → suppress for 14 days. Re-surface if pattern confidence increases >0.15 or new evidence. **Morning briefing:** optional daily notification at wake time + 15min summarizing yesterday ("4 meals logged, protein on target, returned after afternoon slip"). `rescheduleAllNotifications(patterns, preferences)` — called when patterns update or prefs change. | Engine | M | [x] |
| 6.11c | **Notification content + settings UI** — **Content templates** in `src/data/notification-templates.ts`: curiosity-framed messages per pattern type. Pattern alerts: "Noticed something about your [day]s around [time]...", "Your [context] moments tend to shift things — just a heads-up", "Interesting — [observation]". Morning briefing: "[name], yesterday: [points] points, [protein] palms protein. [highlight]." Evening reflection: "How did today feel? Quick check-in inside." **Tone validation:** zero prescriptive words (should, must, don't, stop, avoid, try). **Settings UI** in existing Settings screen: notification master toggle, category toggles (pattern alerts, meal reminders, morning briefing, evening reflection), quiet hours picker (default 10 PM–7 AM), "Preview" button to see sample notification. | Content + UI | M | [x] |
| 6.11d | **Notification tests** — `__tests__/services/notifications.test.ts`: permission handling, schedule/cancel, Android channel creation. `__tests__/services/jitai-scheduler.test.ts`: vulnerability window → notification timing (15-30min before), frequency cap (max 2/day, 2h gap), quiet hours enforcement, decay logic (3 exposures → suppress), decay reset on confidence increase, morning briefing generation, reschedule on preference change. `__tests__/data/notification-templates.test.ts`: all templates render without prescriptive language, pattern type coverage (every `BehaviorPatternType` has template), morning briefing formats correctly. Target: 30+ tests across 3 suites. | Tests | S | [x] |

**Sprint 5 total: 2L + 5M + 2S = ~5 weeks**

#### Sprint 5 Dependency Chain

```
6.10a Types + Storage
  ├─→ 6.10b EMA Collection Service
  │    └─→ 6.10e EMA UI (needs service to schedule prompts)
  └─→ 6.10c Pattern Recognition (needs types + storage helpers)
       └─→ 6.10d Insights Engine (needs patterns to convert)
       │    └─→ 6.10e Insights Display (needs insights to show)
       └─→ 6.11a Notification Infrastructure
            └─→ 6.11b JITAI Delivery Engine (needs VulnerabilityWindow[] from 6.10c)
                 └─→ 6.11c Content Templates + Settings UI
                      └─→ 6.11d Tests (written alongside, finalized last)

6.10f Tests — written alongside each service (TDD)
```

#### Recommended Build Order

```
Week 1:  6.10a (types + storage) → 6.10f starts (test stubs)
Week 2:  6.10b (EMA service) + 6.10c starts (pattern engine)
Week 3:  6.10c (pattern engine) + 6.10d (insights engine)
Week 4:  6.10e (EMA + insights UI) + 6.11a (notification infra)
Week 5:  6.11b (JITAI scheduler) + 6.11c (content + settings) + 6.11d (tests)
```

#### Design Principles (Sprint 5)

| Principle | Implementation |
|-----------|---------------|
| **Observations, not prescriptions** | "You tend to snack after 9 PM on weekdays" — never "Stop snacking at night" |
| **Curiosity, not judgment** | "Interesting — your energy dips on days without morning protein" — never "You should eat protein" |
| **Earn the right to speak** | 21-day baseline before ANY insight. Minimum 5 occurrences before pattern. Confidence threshold 0.6+ |
| **Respect attention** | Max 1-2 insights/day. Max 2 notifications/day. Dismissed = 30-day cooldown. EMA prompts always dismissable |
| **Notification decay** | 3 exposures without engagement → suppress 14 days. Re-surface only if pattern confidence jumps >0.15 |
| **Privacy by design** | All pattern analysis runs on-device. No EMA data in analytics. Encrypted storage only. Notification content never contains PHI |
| **Graceful degradation** | If user skips EMA prompts, system still detects patterns from meal logs + daily stability scores. If notifications denied, insights still surface in-app |

---

### Sprint 6: Personalization (Week 17-20)

> Women's cycle behavioral layer + content strategy.
> Research basis: Flo (phase content), Clue (science-first), post-Roe privacy standards.

| # | Task | Category | Effort | Status |
|---|------|----------|:------:|:------:|
| 6.14 | **Women's cycle module** — Phase calculation, confidence decay, EMA context tags, pattern recognition (luteal correlation), coach context builder, period logging with weighted average. Types + service + tests (29). | Feature | L | [x] |
| 6.18 | **Content distribution strategy** — Share service (`src/services/content-sharing.ts`) for recipes/lessons/cravings. 5 channels (Instagram, TikTok, email, blog, community). 7-day content calendar. 280-char social tips. Types in `src/types/index.ts`. 25 tests. | Marketing | M | [x] |

**Sprint 6 total: 1L + 1M = ~4 weeks**

---

### Sprint 7: Platform (Week 21+)

> Auth + community. Requires business decisions.

| # | Task | Category | Effort | Status |
|---|------|----------|:------:|:------:|
| 6E.1 | **Per-user authentication** — Supabase Auth. Email/password + Apple Sign-In. AuthContext, sign-in screen, session-gated splash flow, Settings account section. 15 tests. | Platform | L | [x] ✅ 2026-03-19 |
| 6E.2 | **BAA with Anthropic** — legal requirement for full HIPAA compliance with coach. | Legal | — | [ ] |
| 6.19 | **Community module** — moderated, anonymous peer support. Forum-style threads, weekly prompt, report flow, crisis routing. Supabase RLS. 19 tests. | Feature | XL | [x] ✅ Sprint 11 |

**Sprint 7 total: 1L + 1XL + legal = ~5+ weeks**

---

## Sprint 8: Tracking+ (Week 25+)

**Goal:** Close the data loop — contextual tracking inputs that feed the EMA + pattern engine.

| ID | Item | Size | Status |
|----|------|------|--------|
| 6D.3 | Crisis detection in coach | M | ✅ DONE — 28 tests, CrisisResourceCard, UK resources |
| 6E.10 | Certificate pinning for API | S | ✅ DONE — pinnedFetch(), hash constant, re-pin docs |
| 6A.1 | workSchedule → meal timing coaching | S | ✅ DONE — shift-aware system prompt |
| 6A.2 | Dietary preference coaching | S | ✅ DONE — system prompt + searchFoods() filter |
| 6.14-UI | Cycle settings + period log UI | M | ✅ DONE — Settings section + Progress badge/button |
| 6B.1 | Water tracking | S | ✅ DONE — Sprint 9/P3.1 |
| 6B.2 | Vegetable tracking | S | ✅ DONE — Sprint 9/P3.2 |
| 6B.3 | Steps from HealthKit | M | ✅ DONE — Sprint 9/P3.3 |
| 6B.4 | Active calories from HealthKit | M | ✅ DONE — Sprint 9/P3 |
| 6E.5 | Coach search / history | M | ✅ DONE — Sprint 9/P3 |
| 6C.1 | Week 9–12 lesson content | L | ✅ DONE — Sprint 11 |

**Sprint 8–11 complete: 11/11 done + Sprint 11 Community MVP — 737 tests, zero TypeScript errors**

### Sprint 8–10 Bonus (UX Audit P3):
| ID | Item | Size | Status |
|----|------|------|--------|
| P3.4 | Day 2 timing prompt (collectTimingField + Home inline card) | S | ✅ DONE |
| P3-UX | Decision flow unique icons (return/restaurant/flame/heart) | XS | ✅ DONE — Sprint 10 |
| P3-UX | Rhythm timeline proportional scale (flex from HH:MM) | XS | ✅ DONE — Sprint 10 |
| P3-UX | Gradient colors → tokens (brandCard/secondaryDeep/warmDeep) | S | ✅ DONE — Sprint 10 |
| P3-UX | Photo meal logging (expo-image-picker, HIPAA-safe local URI) | M | ✅ DONE — Sprint 10 |

---

## Sprint 11: Content Completion + Community MVP — ✅ COMPLETE (2026-03-21)

**Goal:** Close the content gap (Week 9–12 maintenance curriculum) and launch the first social layer — anonymous, moderated, shame-free.
**Entry condition:** Auth (6E.1) complete ✅ — Sprint 10 UX audit complete ✅

> Research decision: Topic-based threads + weekly prompt. No social feed, no follower counts, no likes.
> Social feeds create comparison anxiety — opposite of brand. Forums are async, searchable, low-noise.

| ID | Task | Size | Status |
|----|------|:----:|:------:|
| 6.19a | **Community data model** — `CommunityThread`, `CommunityPost`, `CommunityUser` (display-name alias, never real name). Supabase tables + RLS policies (own posts only). No real names, no profile photos. | M | [x] |
| 6.19b | **Thread list + thread view UI** — Community tab (or sub-tab). Thread list sorted by latest post. Thread view with replies. New post composer. 1-level reply threading only. | M | [x] |
| 6.19c | **Weekly prompt system** — Admin-created prompt published each Monday. Auto-pinned at top. Open-ended observations only ("What has your return looked like this week?"). | S | [x] |
| 6.19d | **Moderation infrastructure** — Report post flow. Automated keyword filter (crisis language, promotion, shaming). Mod queue via Supabase dashboard (initially). Community guidelines screen. Crisis keywords route to CrisisResourceCard — never just removed. | M | [x] |
| 6.19e | **Community tests** — Data model, RLS policy, post CRUD, report flow, crisis keyword routing. 19 tests (TDD). | S | [x] |
| 6C.1 | **Week 9–12 lesson content** — 28 lessons (7 per week) completing the maintenance arc. Week 9: Maintenance Mindset. Week 10: Life Challenges. Week 11: Identity Consolidation. Week 12: Long Game. 84 total lessons. | L | [x] |

**Sprint 11 total: 1L + 3M + 2S ≈ 5–6 weeks — DONE**
**Exit condition:** Week 9–12 lessons in app ✅. Community live in TestFlight ✅. Mod queue functional ✅. Zero PHI exposed in posts ✅.

---

## Sprint 12: Revenue Foundation (Week 33+)

**Goal:** Ship a paywall. Convert TestFlight testers to paying subscribers before public launch.
**Entry condition:** Sprint 11 complete. Solid retention loop in place.

### Freemium Tiers

| Tier | Price | Includes |
|------|-------|----------|
| **Free** | £0 | Weeks 1–4 lessons, Plate Builder, Meal Logger, Coach (5 msg/day), Progress calendar, Crisis support (always free) |
| **ReturnMethod Pro** | £9.99/mo · £59.99/yr | All 12 weeks, unlimited Coach, Pattern Intelligence, Cycle Module, Community, HealthKit sync, Water + Veg tracking |

> Core safety features (crisis detection, craving redirector) are **always free**. Paywall never blocks coping tools.

| ID | Task | Size | Status |
|----|------|:----:|:------:|
| 7A.1 | **RevenueCat integration** — `react-native-purchases` installed. `src/services/purchases.ts` with `initPurchases()`, `getSubscriptionStatus()`, `getOfferings()`, `purchasePackage()`, `restorePurchases()`, `identifyUser()`. RevenueCat dashboard configured: `premium` entitlement, `default` offering, Monthly ($rc_monthly → returnmethod_monthly) + Annual ($rc_annual → returnmethod_annual_v2) packages. API key in `.env`. | M | [x] |
| 7A.2 | **Paywall screen** — `app/paywall.tsx`. Calm brand design, benefit rows, Monthly/Annual pricing cards with BEST VALUE badge, purchase + restore buttons, loading/error states. No countdown timers, no fear language. | M | [x] |
| 7A.3 | **Feature gating** — `src/hooks/useFeatureGate.ts` with `useFeatureGate(feature)` hook. `PremiumFeature` union type. Gates on Learn (Week 5+ lessons), Meal Logger (photo picker), Coach (10 msg/day soft prompt). Lock icons + `showPaywall()` navigation. | M | [x] |
| 7A.4 | **Subscription context** — `src/context/SubscriptionContext.tsx` with `SubscriptionProvider` + `useSubscription()` hook. Wraps app in `_layout.tsx`. Re-checks on AppState foreground. | S | [x] |
| 7A.5 | **Revenue tests** — `__tests__/services/purchases.test.ts`. 13 tests: subscription status (6), purchase flow (3), restore (2), identify (1), init (1). Mock `react-native-purchases`. | S | [x] |

**Sprint 12 total: 3M + 2S ≈ 3 weeks — DONE (2026-04-02)**
**Exit condition:** In-app purchase live in TestFlight. Testers can convert to Pro. ✅

---

## Sprint 13: UK Public Launch (Week 36+)

**Goal:** Public launch on UK App Store + Google Play. v1.1.0 Build 7.
**Entry condition:** Sprint 12 complete. ≥ 2 weeks of TestFlight Pro conversion data.

| ID | Task | Size | Status |
|----|------|:----:|:------:|
| 7B.1 | **App Store metadata** — Final title, subtitle, description (elevator pitch language, zero shame words), keyword set (ASO). 3 screenshot sets (6.5", 5.5", iPad). App Preview video (15s). | M | [ ] |
| 7B.2 | **Google Play listing** — Feature graphic, promo video, short + long description adapted from App Store copy. | S | [ ] |
| 7B.3 | **Landing page** — returnmethod.app hero + 3 benefits + App Store badge + email capture. | M | [ ] |
| 7B.4 | **Pre-launch TestFlight push** — 100+ testers from waitlist. 2-week feedback window before going public. | S | [ ] |
| 7B.5 | **Production build + App Store submission** — Build 7. Address any App Store Review edge cases (health app guidelines, subscription disclosure). Allow 1-week review buffer. | M | [ ] |
| 7B.6 | **BAA with Anthropic** *(parallel legal track)* — Initiate commercial agreement for HIPAA compliance on coach. Not a blocker for UK launch but required before any US clinical marketing or partnerships. | — | [ ] |

**Sprint 13 total: 3M + 2S + legal ≈ 2–3 weeks**
**Exit condition:** App publicly available on UK App Store + Google Play. v1.1.0 live.

---

### Rejected Items

| # | Item | Reason |
|---|------|--------|
| 13 | Body type identification | Somatotypes are pseudoscience (Sheldon 1940s). Image-based body analysis carries legal risk (GDPR biometric data, EU AI Act high-risk classification, body image harm, racial bias in classification). No evidence base for nutrition personalization. Use validated inputs instead: height, weight, age, activity level, goals, dietary preferences. |
| 6 | Coach UX research | Absorbed into #6.5 — findings from Lark, Noom, Avo, Youper, Woebot applied directly. |
| 12 | Food behavior research | Absorbed into #6.10 — JITAI framework, EMA methodology, craving pattern research applied directly. |

---

### Legacy Backlog (Carried from Original Phase 6)

> Features from the original Phase 6 plan not covered by TestFlight feedback sprints.
> Reprioritized in context of new sprint plan.

<details>
<summary><strong>Phase 6A: Personalization (Original)</strong></summary>

| # | Feature | Priority | Sprint Alignment | Status |
|---|---------|:--------:|-----------------|--------|
| 6A.1 | Use `workSchedule` for meal timing recommendations | P1 | Sprint 4 (user flow) | Sprint 8A ✅ DONE |
| 6A.2 | Dietary preference onboarding step + coach context | P1 | Sprint 4 (user flow) | Sprint 8A ✅ DONE |
| 6A.3 | Use `socialEatingFrequency` for adaptive coaching | P2 | Sprint 5 (intelligence) | PARK v2 |
| 6A.4 | Country/region content personalization | P2 | Sprint 2 (food foundation) | PARK v2 |
| 6A.5 | Coach quick prompts adapt to recent activity | P2 | Sprint 3 (smart coach) | PARK v2 |

</details>

<details>
<summary><strong>Phase 6B: Tracking Expansion (Original)</strong></summary>

| # | Feature | Priority | Sprint Alignment | Status |
|---|---------|:--------:|-----------------|--------|
| 6B.1 | Water tracking UI | P1 | After Sprint 2 | Sprint 8 |
| 6B.2 | Vegetable tracking UI | P1 | After Sprint 2 | Sprint 8 |
| 6B.3 | Steps display from HealthKit | P1 | After Sprint 4 | Sprint 8 |
| 6B.4 | Active calories from HealthKit | P1 | After Sprint 4 | Sprint 8 |
| 6B.5 | Sleep data from HealthKit | P2 | After Sprint 5 | PARK v2 |
| 6B.6 | Heart rate from HealthKit | P3 | Sprint 7+ | PARK v2 |

</details>

<details>
<summary><strong>Phase 6C: Content & Intelligence (Original — not covered above)</strong></summary>

| # | Feature | Priority | Sprint Alignment | Status |
|---|---------|:--------:|-----------------|--------|
| 6C.1 | Week 9+ lesson content | P1 | After Sprint 2 | Sprint 8 |
| 6C.4 | "My Toolkit" screen | P2 | After Sprint 4 | PARK v2 |
| 6C.5 | "My Method" summary screen | P2 | After Sprint 4 | PARK v2 |

</details>

<details>
<summary><strong>Phase 6D: Engagement & Safety (Original — not covered above)</strong></summary>

| # | Feature | Priority | Sprint Alignment | Status |
|---|---------|:--------:|-----------------|--------|
| 6D.2 | Forgiving engagement system ("Keys") | P1 | Sprint 5 (intelligence) | PARK v2 |
| 6D.3 | Crisis detection in coach | P1 | Sprint 3 (smart coach) | Sprint 8A ✅ DONE — P0 SAFETY |
| 6D.4 | Voice input for high-stress moments | P3 | Sprint 7+ | PARK v2 |

</details>

<details>
<summary><strong>Phase 6E: Platform & Business (Original — not covered above)</strong></summary>

| # | Feature | Priority | Sprint Alignment | Status |
|---|---------|:--------:|-----------------|--------|
| 6E.3 | Dark mode | P2 | Sprint 4 | KILL — Already shipped Sprint 4 |
| 6E.4 | Multi-language support | P3 | Sprint 7+ | PARK v2 |
| 6E.5 | Coach conversation search/history | P3 | After Sprint 3 | Sprint 8 |
| 6E.6 | CSV export | P2 | After Sprint 1 | PARK v2 |
| 6E.8 | Clinician dashboard | P4 | Sprint 7+ | PARK v2 |
| 6E.9 | Monetization/subscription model | P2 | Sprint 7 | Sprint 7 — needs D3 decision |
| 6E.10 | Certificate pinning for API calls | P2 | After Sprint 1 | Sprint 8A ✅ DONE |

</details>

---

### Effort Summary

| Size | Count | Items |
|------|:-----:|-------|
| S | 8 | #6.1, #6.3, #6.16, #6.17, #6.22, #6.28, #6.10f, #6.11d |
| M | 15 | #6.2, #6.9, #6.15, #6.18, #6.21, #6.24, #6.25, #6.26, #6.27, #6.10a, #6.10d, #6.10e, #6.11a, #6.11b, #6.11c |
| L | 9 | #6.4, #6.5, #6.7, #6.8, #6.14, #6.20, #6.23, #6.10b, #6.10c |
| XL | 1 | #6.19 |
| Rejected | 3 | #13, #6, #12 |

**New from TestFlight feedback: 15 items. Carried forward: 31 items. Food expansion: 4 items. Smart food search: 5 items. Intelligence: 10 items (6.10→6 sub-tasks, 6.11→4 sub-tasks). Total: 63 tasks.**

---

## PHI Data Map (Current — Encrypted)

| Data | Storage | Protection |
|------|---------|------------|
| Weight, height, age, sex, BMR | `rm_profile` | MMKV encrypted + SecureStore key |
| Daily meals, points, stability scores | `rm_daily_YYYY-MM-DD` | MMKV encrypted + SecureStore key |
| Weekly weight, reflections, identity | `rm_weekly_N` | MMKV encrypted + SecureStore key |
| Coach conversations | Encrypted storage | MMKV encrypted + SecureStore key |
| Audit logs | HMAC-chained entries | SHA-256, keyed secret in SecureStore |
| Session state | SecureStore | Native secure enclave |

---

## Execution Path

```
  ✅           ✅           ✅           ✅          ✅          ✅          ✅          ⏳
Phase 0  →  Phase 1  →  Phase 2  →  Phase 3  →  Phase 4  →  Phase 5  → Phase 5B →  Phase 6
 Bugs        Tests      Security    UX Polish   HealthKit   Production  Immersion    Post-Launch
 5/5          7/7        14/14       10/10       10/10       10/10      14/14        62/63
                                                                                      ↑
                                                                                 YOU ARE HERE
                                                              v1.0.0 on TestFlight (2026-03-14)

Phase 6 Sprint Plan:
  Sprint 1 → Sprint 2 → Sprint 3 → Sprint 4 → Sprint 2B → Sprint 2C → Sprint 4B → Sprint 5 → Sprint 6 → Sprint 7 → Sprint 8
  Fix Bugs   Food DB    Smart       Flow &     Food Sys    Deep Food   Smart Food  Intelligence Personal-  Auth       Tracking+
  + Quick    + Recipe   Coach       Polish     Expansion   140→344     Search      EMA+JITAI    ization
  Wins       System
  Wk 1-2     Wk 3-5    Wk 6-8     Wk 9-11    Wk 12-13   Wk 13-14   Wk 14-15   Wk 15-19   Wk 20-23   Wk 24+     Wk 25+
  ✅ DONE    ✅ DONE   ✅ DONE    ✅ DONE    ✅ DONE    ✅ DONE    ✅ DONE    ✅ DONE    ✅ DONE    ✅ DONE    ⏳ NEXT

  Sprint 7 → Auth → Wk 24+ → ✅ DONE
  Sprint 8 → Tracking + → Wk 25+ → ⏳ NEXT
```
