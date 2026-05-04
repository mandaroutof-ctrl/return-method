# ReturnMethod — Sprint 9 Build Prompt (P3: Tracking + Community Prep) ✅ COMPLETE

> **This sprint is COMPLETE.** For the next sprint, see BUILD-PROMPT-SPRINT11.md.
> Working directory: /Users/abcom/return-method
> Read CLAUDE.md first for full project reference (tech stack, code standards, empathy UX rules, HIPAA requirements).

---

## Ground Truth (as of 2026-03-21)

| Item | Value |
|------|-------|
| Version | v1.0.1 |
| Build | 6 (EAS ID: `537edcc1-95f4-4ff6-92f5-ca5c78acb17f`) |
| TestFlight | v1.0.1 Build 6 live ✅ |
| Tests | 661 / 31 suites ✅ |
| TypeScript | Zero errors ✅ |
| Auth | Supabase email + Apple Sign-In ✅ |
| Last commit | `08b5f3d` — P2.4: Onboarding 10→9 steps, timing deferred to Day 2 |

### Infrastructure
- **Backend:** https://returnmethod-api.onrender.com (Express + Claude API proxy)
- **Supabase:** `deunadlbnpbzupsdydrv` (eu-west-1)
- **EAS:** `@radly_0907/return-method`
- **App Store Connect:** `6760593361`
- **Bundle ID:** `com.returnmethod.app`

---

## Just Done (Sprint 9 P1 + P2 — all committed)

| Commit | What | Files |
|--------|------|-------|
| `275350e` | P1.2 Voice input mic on Coach | `coach.tsx`, `Icon.tsx` |
| `08c3a8f` | P1.1 Home above-fold reduction | `index.tsx` |
| `14bab85` | P1.3 Returning-user re-entry + P1.4 Stability signal badge | `index.tsx`, `storage.ts`, `home-utils.ts` |
| `ec93b3b` | P2.3 AI disclosure in coach welcome | `coach.tsx` (exports `WELCOME_MESSAGE`) |
| `c7abb95` | P2.2 CrisisResourceCard "I'm OK" dismiss | `CrisisResourceCard.tsx`, `coach.tsx` |
| `e7cb4bb` | P2.1 Touch targets 46pt (score dots hitSlop) | `progress.tsx` |
| `08b5f3d` | P2.4 Onboarding 10→9 steps, timing deferred to Day 2 | `onboarding/index.tsx`, `progressive-profile.ts` |

### Key architectural notes from P2
- `WELCOME_MESSAGE` is now **exported** from `app/(tabs)/coach.tsx` — use for future tests
- `CrisisResourceCard` accepts optional `onDismiss?: () => void` prop — backward-compat (no prop = no dismiss button)
- `TOTAL_QUESTIONS` is now **exported** from `app/onboarding/index.tsx`
- `createDeferredFields()` now returns 5 fields (added `wakeTime` Day 2; activityLevel→Day 3, socialEating→Day 4, dietary→Day 5, workSchedule→Day 6)
- `QuestionTiming` component still exists in `onboarding/index.tsx` but is no longer rendered — do NOT delete yet (needed for Day 2 time-picker UI, P3.4 below)

---

## What to Build Now — Sprint 8 Finish Line

These are the remaining Sprint 8 items from ROADMAP.md. Build in order.

---

### P3.1 — Water Tracking (6B.1)

**Size:** S (~2–3h) | **TDD required**

**Why:** Hydration is a core habit anchor. Water intake correlates with appetite regulation. Fits the EMA context tag (`well_hydrated`). Currently `waterGlasses` field exists on `DailyLog` but is never set by the user.

**Where it lives:** Progress tab (or Home quick-log), stored in `DailyLog.waterGlasses`.

**Feature spec:**
- **Quick-log UI on Home tab** (`app/(tabs)/index.tsx`) — a compact row below or inside the "Today" card with glass icons (1–8). Tap a glass to set count. Already-logged glasses fill in with the brand teal. No modal — inline, instant.
- **Storage:** `waterGlasses` already on `DailyLog` — just needs to be written via `updateDailyLog()` or equivalent. Read on Home to display state.
- **Display on Progress tab** (`app/(tabs)/progress.tsx`) — show today's water count in the check-in section alongside stability scores. Read-only display (logging stays on Home).
- **EMA tag:** when water ≥ 6 glasses, add `well_hydrated` to next EMA context chips automatically.
- **No shame language:** never show a red state, never say "not enough water". Show current count with neutral tone. Empty state = 0 glasses, no badge/alert.

**Implementation notes:**
- `Icon.tsx` — add a `droplet` SVG icon (simple water drop outline, 24×24)
- Water UI row: 8 `Pressable` droplets, hitSlop `{ top: 8, bottom: 8, left: 4, right: 4 }` (44pt height guaranteed)
- Tapping glass N → sets `waterGlasses = N` (not additive — it's a "fill to here" model)
- Persist via `updateDailyLog({ waterGlasses: n })` on tap

**Tests (TDD first):**
- `waterGlasses` defaults to 0 in a new `DailyLog`
- Setting water to 5 persists correctly via storage
- EMA tag `well_hydrated` is added when `waterGlasses >= 6`
- EMA tag absent when `waterGlasses < 6`

**Files:** `app/(tabs)/index.tsx`, `app/(tabs)/progress.tsx`, `src/services/storage.ts` (if needed), `src/components/ui/Icon.tsx`, `__tests__/services/water-tracking.test.ts` (new)

---

### P3.2 — Vegetable Tracking (6B.2)

**Size:** S (~2–3h) | **TDD required**

**Why:** Plate formula: protein-first → veg → carbs → fats. Vegetables are the "free food" pillar. `vegetableFists` is already on `DailyLog` but never set by the user.

**Feature spec:**
- **Quick-log UI on Home** — a compact "Vegetables" counter row (similar pattern to water). Show 0–6 fist icons. Tap to set. Label: "fists of veg" or just a fist icon.
- **Display on Progress** — show `vegetableFists` count in check-in section.
- **Plate formula check:** if `vegetableFists >= 2` on a day with ≥ 1 logged meal, add `veg_rich` EMA context tag.
- **No morality:** never "you should eat more veg". Empty state = 0, neutral tone.

**Implementation notes:**
- Reuse same UI pattern as water (8 fist icons → tap to fill to N, but max 6 for veg)
- Icon: add a `fist` SVG to `Icon.tsx` — simple closed fist outline
- Store via `updateDailyLog({ vegetableFists: n })`

**Tests (TDD first):**
- `vegetableFists` defaults to 0
- Setting 3 fists persists
- `veg_rich` EMA tag added when `vegetableFists >= 2` AND meal logged that day
- `veg_rich` absent otherwise

**Files:** same pattern as P3.1 — Home, Progress, Icon, new test file `__tests__/services/veg-tracking.test.ts`

---

### P3.3 — Steps from HealthKit (6B.3)

**Size:** M (~4–6h) | **TDD required**

**Why:** Steps are the most universally tracked metric. Showing steps in Progress gives the app environmental context without requiring manual input. Read-only — no writing, no gamification.

**Current state:** `src/services/health-data.ios.ts` handles weight read/write. Steps are not yet implemented. `src/services/health-data.ts` (web stub) also needs a stub for steps.

**Feature spec:**
- **iOS:** read `HKQuantityTypeIdentifierStepCount` for today from HealthKit. Sum all samples for current day.
- **Android:** read `StepsRecord` from Health Connect for today.
- **Web stub:** return `null`.
- **Display:** on Progress tab, in the "This Week" zone — a compact "Steps today: 8,432" row. Only show if HealthKit is connected (i.e., permissions granted). If not connected, show nothing (no prompt to connect — that's in Settings).
- **EMA tag:** if steps > 7500 today, add `active` to next EMA context. If steps < 2000, add `sedentary`. No badge, no alert — just feeds pattern recognition silently.
- **Refresh:** read once on tab focus (`useFocusEffect`). No live updates.

**Implementation:**
1. Add `getStepsToday(): Promise<number | null>` to `health-data.ios.ts` and `health-data.android.ts`
2. Add stub `getStepsToday(): Promise<null>` to `health-data.ts` (web)
3. Add `getStepsToday()` to unified `health-data` re-export
4. Read in `progress.tsx` via `useFocusEffect`
5. Display only when `stepsToday !== null`

**Tests (TDD first):**
- `getStepsToday()` returns a number on iOS (mock HealthKit)
- `getStepsToday()` returns null on web stub
- Steps > 7500 → adds `active` EMA tag
- Steps < 2000 → adds `sedentary` EMA tag
- Steps between 2000–7500 → no tag added

**Files:** `src/services/health-data.ios.ts`, `src/services/health-data.android.ts`, `src/services/health-data.ts`, `app/(tabs)/progress.tsx`, `__tests__/services/steps-tracking.test.ts` (new)

---

### P3.4 — Day 2 Timing Prompt UI (P2.4 follow-up)

**Size:** S (~2h) | **TDD optional**

**Why:** In P2.4 we deferred `wakeTime`/`firstMealTime` to Day 2 in `createDeferredFields()`. The `wakeTime` deferred field is tracked but has no UI to collect it — `getCurrentProfilePrompt()` skips it because it's a time-picker, not a selection prompt. Without this, Day 2 users get no timing refinement.

**What to build:**
- In Home screen (`app/(tabs)/index.tsx`), after Day 2 morning — check if `wakeTime` deferred field is uncollected AND `getDaysSinceOnboarding() >= 2` AND hour is morning (6–12).
- Show a compact inline card: `"Refine your meal times"` — two time pickers (Wake time, First meal time). On save: update profile fields + mark `wakeTime` deferred field as `collected: true`. Dismiss → skip (don't mark collected).
- Use the existing `progressive-profile.ts` pattern — non-blocking, inline, dismissable.
- Time picker: use RN's `@react-native-community/datetimepicker` if available, OR simple text inputs pre-filled with current defaults (`07:00`, `11:00`) since we already use text inputs for timing in the old `QuestionTiming` component.

**Note:** `QuestionTiming` in `onboarding/index.tsx` contains the timing input UI — extract or replicate it as a small card component rather than deleting it.

**Files:** `app/(tabs)/index.tsx`, `src/services/progressive-profile.ts` (add `collectTimingField()` helper if needed)

---

## Recommended Build Order

```
1. P3.1  Water tracking          (S — quick win, EMA tag)
2. P3.2  Vegetable tracking      (S — same pattern as water)
3. P3.3  Steps from HealthKit    (M — health-data service extension)
4. P3.4  Day 2 timing prompt UI  (S — completes the P2.4 deferred flow)
```

---

## Remaining Sprint 8 Items (for after P3.1–P3.4)

These are larger and should be separate build prompts:

| ID | Item | Size | Notes |
|----|------|:----:|-------|
| 6B.4 | Active calories from HealthKit | M | Same pattern as steps — `activeEnergyBurned`, factor into points display |
| 6E.5 | Coach search / history | M | Searchable past conversations, requires persisted coach history (already in storage?) |
| 6C.1 | Week 9–12 lesson content | L | Maintenance phase — 28 new lessons, same schema as existing 56 |

---

## Sprint 9 Community MVP (after Sprint 8 complete)

**Entry condition:** Auth ✅, Sprint 8 items ✅

See ROADMAP.md Sprint 9 section for full spec. Tasks:
- `6.19a` Community data model (Supabase tables + RLS)
- `6.19b` Thread list + thread view UI
- `6.19c` Weekly prompt system
- `6.19d` Moderation infrastructure
- `6.19e` Community tests

---

## Development Rules

1. **TDD-first:** write failing test before implementation
2. **Empathy-first UX:** design for overwhelmed users — no shame language, no red states
3. **HIPAA-ready:** no PHI in logs/analytics; health data (steps, calories) is PHI
4. **TypeScript strict:** zero `any`, run `npx tsc --noEmit` after changes
5. **Commit after each verified task**
6. **Account:** use mr.mandartalele@gmail.com for this project (NOT mertgulen98@gmail.com)
7. **Touch target rule:** 44×44pt minimum — `hitSlop` first, `minWidth/minHeight` only if needed
8. **Health data rule:** HealthKit/Health Connect permissions requested per-data-type, explain WHY before requesting, graceful denial (app works without)
9. **No shame language for tracking:** never "you haven't logged your water", never red states for missing inputs
