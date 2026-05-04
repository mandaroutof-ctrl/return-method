# ReturnMethod — Current State (Sprint 17 Complete)

> This file is the master state reference. For the next sprint's task specs, see BUILD-PROMPT-PHASE7.md.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first for full project reference (tech stack, code standards, empathy UX rules, HIPAA requirements).

---

## Ground Truth (as of 2026-04-02)

| Item | Value |
|------|-------|
| Version | v1.1.0 |
| Build | 13 (EAS remote auto-increments) |
| TestFlight | v1.0.1 Build 13 live ✅ (new build needed for Sprint 13/17 changes) |
| Tests | 887 / 50 suites ✅ |
| TypeScript | Zero errors ✅ |
| Auth | Supabase email + Apple Sign-In ✅ |
| Sprint 13 | Investor Demo Readiness ✅ COMPLETE |
| Sprint 17 | Food Database + Barcode ✅ COMPLETE |

### Infrastructure
- **Backend:** https://returnmethod-api.onrender.com (Express + Claude API proxy)
- **Supabase project:** `deunadlbnpbzupsdydrv` (eu-west-1)
- **EAS project:** `@radly_0907/return-method`
- **App Store Connect ID:** `6760593361`
- **Bundle ID:** `com.returnmethod.app`
- **Apple Team:** `L83Y83A2G2` (Mandar Talele, Individual)
- **EAS env vars set (production):** `EXPO_PUBLIC_SUPABASE_URL` (plaintext), `EXPO_PUBLIC_SUPABASE_ANON_KEY` (sensitive), `EXPO_PUBLIC_POSTHOG_API_KEY` (secret)

---

## What's Complete — Phase 6 (51/63 tasks, 1 skipped)

- **Sprint 1** — Coach input fix, points explanation, plate favorites
- **Sprint 2** — UK food DB (344 foods, 9 categories), recipe system (25 recipes)
- **Sprint 2B** — Food expansion + processing levels + swap intelligence
- **Sprint 2C** — Deep food expansion 140→344 (multicultural British)
- **Sprint 3** — Coach actionable MVP (action blocks, suggestion chips), Restaurant Mode UK
- **Sprint 4** — User flow rethink (conversational onboarding, "Your Why"), dark mode infrastructure + full screen migration
- **Sprint 4B** — Smart food search component wired into plate builder + meal logger + coach
- **Sprint 5** — EMA system, pattern recognition, insights engine, JITAI notifications
- **Sprint 6** — Women's cycle module (service + types + 29 tests), content distribution strategy
- **Sprint 7** — Per-user auth: Supabase email + Apple Sign-In, AuthContext, sign-in screen, session routing, Settings account section (15 tests)
- **Sprint 8A** — Crisis detection (6D.3, 28 tests), cert pinning (6E.10), workSchedule coaching (6A.1), dietary prefs coaching (6A.2), cycle UI (6.14-UI)
- **Sprint 9 (P1+P2+P3)** — Water/veg/steps/active-cal tracking, coach history search, Day 2 timing prompt, WCAG touch targets, coach AI disclosure, voice mic, Home above-fold reduction, returning-user re-entry + stability signal
- **Sprint 10 (P3 closeout)** — Decision flow unique icons, rhythm timeline proportional scale, gradient → tokens, photo meal logging (expo-image-picker, 9 tests)

Skipped: 6.17 (elevator pitch — deferred by user)

---

## What's NOT Done — Start Here (Sprint 11)

| # | Item | Size | Notes |
|---|------|------|-------|
| 6C.1 | Week 9–12 lesson content | L | Maintenance phase curriculum — required for full 12-week program |
| 6.19a | Community data model | M | Supabase tables + RLS, CommunityThread/Post/User types |
| 6.19b | Thread list + thread view UI | M | New tab or sub-tab, reply composer |
| 6.19c | Weekly prompt system | S | Admin-created weekly prompt, auto-pinned |
| 6.19d | Moderation infrastructure | M | Report flow, crisis keyword → CrisisResourceCard, mod queue |
| 6.19e | Community tests | S | Data model, RLS, post CRUD, crisis routing |

### Gated (business decision required):

| # | Item | Gate |
|---|------|------|
| 6E.2 | BAA with Anthropic | Legal agreement — required for full HIPAA coach compliance |
| 7A.1–7A.5 | Revenue / paywall (Sprint 12) | After community live + retention data |

### Parked v2 (intentionally deferred — do not start):
6A.3, 6A.4, 6A.5, 6B.5, 6B.6, 6C.4, 6C.5, 6D.2, 6D.4, 6E.4, 6E.6, 6E.8

---

## Task Specs

### ✅ Already done this session (Sprint 8A)

| Task | Commit | Notes |
|------|--------|-------|
| 6D.3 Crisis detection | `0130545` | 28 tests, `detectCrisis()`, `CrisisResourceCard`, no API call on crisis |
| 6E.10 Cert pinning | `d0e0260` | `pinnedFetch()`, `PINNED_PUBKEY_SHA256`, re-pin docs |
| 6A.1 workSchedule coaching | `c795b52` | `buildScheduleContext()`, shift-aware prompt |
| 6A.2 Dietary prefs coaching | `c795b52` | System prompt + `searchFoods({ dietaryPreference })` |
| 6.14-UI Cycle UI | `8311a50` | Settings section + Progress phase badge + period log button |

---

### 6B.1 — Water Tracking (S)

**Goal:** Daily water glass count in the log, fed as EMA context tag.

- Add `waterGlasses` increment/decrement to Today dashboard (already in `DailyLog` type)
- Log entry persists via `saveDailyLog()`
- Tag EMA entry with `water_low` if < 6 glasses by evening

---

### 6B.2 — Vegetable Tracking (S)

**Goal:** Fist-count of vegetables logged per day, with plate formula check.

- Add `vegetableFists` increment/decrement to Today dashboard (already in `DailyLog` type)
- Show gentle prompt if 0 veg by 3pm ("Vegetables at the next meal?")
- No morality language — observation only

---

### 6B.3 — Steps from HealthKit (M)

**Goal:** Read today's step count from HealthKit/Health Connect, display on Progress tab.

- Read-only. Use existing `src/services/health-data.ts` unified service
- Add `getStepsToday()` to health-data service (iOS: `HKQuantityTypeIdentifierStepCount`, Android: `STEPS`)
- Display on Progress tab as a quiet badge (no target, no goal, no streak)

---

### 6B.4 — Active Calories from HealthKit (M)

**Goal:** Read today's active calories, display on Progress tab and factor into points budget.

- Read-only. Add `getActiveCaloriesToday()` to health-data service
- Display on Progress tab
- Add to points calculation: net points = `pointsBudget + activeCalories * 0.5` (capped at +200pts)

---

### 6E.5 — Coach Search / History (M)

**Goal:** Searchable conversation log — user can find past coach exchanges.

- Add search input above FlatList in coach.tsx
- Filter messages by text content
- Persist full history (already saved via `saveCoachHistory`)
- Clear search returns full conversation

---

## Recommended Build Order

```
1. 6B.1  Water tracking (S — quick, already in DailyLog)
2. 6B.2  Vegetable tracking (S — quick, already in DailyLog)
3. 6B.3  Steps from HealthKit (M)
4. 6B.4  Active calories from HealthKit (M)
5. 6E.5  Coach search/history (M)
6. 6C.1  Week 9–12 lessons (L — content-heavy, save for last)
```

After all Sprint 8 items: assess 6.19 Community (auth is done — design decision needed).

---

## Development Rules

1. **TDD-first:** write failing test before implementation
2. **Empathy-first UX:** design for overwhelmed users
3. **HIPAA-ready:** encrypt PHI, audit log, no PHI in logs/analytics
4. **TypeScript strict:** zero `any`, run `npx tsc --noEmit` after changes
5. **Commit after each verified task** with descriptive message
6. **Account:** use mr.mandartalele@gmail.com for this project (NOT mertgulen98@gmail.com)
