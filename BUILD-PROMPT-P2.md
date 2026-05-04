> **STATUS: COMPLETE — HISTORICAL**
> Sprint 9 P2 UX tasks completed. See HANDOFF-PROMPT.md for current state.

# ReturnMethod — Sprint 9 Build Prompt (P2 UX)

> Paste this entire prompt into a new Claude Code chat to continue building.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first for full project reference (tech stack, code standards, empathy UX rules, HIPAA requirements).

---

## Ground Truth (as of 2026-03-20)

| Item | Value |
|------|-------|
| Version | v1.0.1 |
| Build | 6 (EAS ID: `537edcc1-95f4-4ff6-92f5-ca5c78acb17f`) |
| TestFlight | v1.0.1 Build 6 live ✅ |
| Tests | 649 / 28 suites ✅ |
| TypeScript | Zero errors ✅ |
| Auth | Supabase email + Apple Sign-In ✅ |
| Last commit | `275350e` — P1.2: Voice input mic button on Coach |

### Infrastructure
- **Backend:** https://returnmethod-api.onrender.com (Express + Claude API proxy)
- **Supabase:** `deunadlbnpbzupsdydrv` (eu-west-1)
- **EAS:** `@radly_0907/return-method`
- **App Store Connect:** `6760593361`
- **Bundle ID:** `com.returnmethod.app`

---

## Just Done (Sprint 9 P1 — all committed)

| What | File(s) | Notes |
|------|---------|-------|
| Sprint 8B commit | Home, Coach, Progress, Learn, `ErrorCard` | Skeletons, error states, empty CTAs |
| P1.3 Returning-user re-entry | `index.tsx`, `storage.ts`, `src/utils/home-utils.ts` | `detectReturningUser()`, SpotlightCard, 12 tests |
| P1.4 Stability signal badge | `index.tsx`, `src/utils/home-utils.ts` | `calculateStabilitySignal()`, 3-level badge, 8 tests |
| P1.1 Home above-fold reduction | `index.tsx` | Priority queue for secondary cards, collapsible Rhythm, Try This Today inline |
| P1.2 Voice input on Coach | `coach.tsx`, `Icon.tsx` | Mic button, pragmatic iOS dictation fallback, `chevronUp/Down/microphone` icons |

---

## What to Build Now — 4 P2 Items

### P2.1 — Touch Targets 44px (Stability Dots + Calendar Cells)

**Why:** WCAG 2.2 SC 2.5.8 — minimum 44×44pt touch target for interactive controls. Anxious users mis-tap small elements → frustration → abandonment.

**Where to fix:**

1. **Stability dots on Progress tab** (`app/(tabs)/progress.tsx`)
   - Find wherever stability score dots or day cells render in the consistency calendar
   - Any `Pressable` or tappable element that is visually <44pt needs `minWidth/minHeight: 44` or `hitSlop` to reach 44pt total
   - Calendar day cells: ensure each cell has `minHeight: 44, minWidth: 44` or equivalent `hitSlop`
   - Stability score input dots (1–5 selectors): ensure each dot hit area is ≥44pt (use `hitSlop` if visual size must stay small)

2. **Any other small tappable elements** across `progress.tsx`
   - Run a search for `Pressable` and `onPress` in `progress.tsx` — audit each for 44pt compliance
   - Common offenders: rating dots, calendar day cells, expand/collapse buttons

**Implementation rule:** Prefer `hitSlop={{ top: N, bottom: N, left: N, right: N }}` to expand hit area without changing visual layout. Only use `minWidth/minHeight` if the visual target is completely absent.

**Files:** `app/(tabs)/progress.tsx`

---

### P2.2 — CrisisResourceCard "I'm OK" Dismiss

**Why:** Currently the `CrisisResourceCard` is NOT dismissable — it persists until the user sends the next message. This was intentional (so users can't accidentally dismiss it), but testing has shown it creates a feeling of being "locked in" which is counter-productive in a mental health context. Adding an explicit **"I'm OK"** button restores agency — the user choosing to dismiss is itself a positive signal.

**Current state:** `src/components/ui/CrisisResourceCard.tsx` — no dismiss/callback, no props. The card has `accessibilityRole="alert"`.

**Goal:** Add an "I'm OK" dismiss button at the bottom of the card.

**Props to add:**
```typescript
interface CrisisResourceCardProps {
  onDismiss?: () => void;  // called when user taps "I'm OK"
}
```

**"I'm OK" button:**
- Appears below the footer text
- Label: `"I'm OK"` (exactly — no period, no emoji)
- Style: text-only button (no fill, no border), brand colour, centred
- On press: calls `onDismiss?.()` — caller manages card visibility
- Accessibility: `accessibilityRole="button"`, `accessibilityLabel="I am OK, dismiss crisis resources"`
- Minimum touch target: 44pt height

**In `app/(tabs)/coach.tsx`:**
- Find `showCrisis` state and where `<CrisisResourceCard />` is rendered
- Pass `onDismiss={() => setShowCrisis(false)}`
- Card disappears immediately on tap (no animation needed — instant feels more like user agency)

**Tests to write (TDD first):**
- CrisisResourceCard renders without onDismiss (backward compat)
- CrisisResourceCard renders "I'm OK" button when onDismiss provided
- Tapping "I'm OK" calls onDismiss
- CrisisResourceCard does NOT render "I'm OK" button when onDismiss is undefined

**Files:** `src/components/ui/CrisisResourceCard.tsx`, `app/(tabs)/coach.tsx`, `__tests__/components/CrisisResourceCard.test.tsx` (new)

---

### P2.3 — AI Disclosure in Coach Welcome

**Why:** Transparency = trust. Users increasingly expect to know they're talking to AI, not a human. An explicit, warm disclosure in the first message reduces uncanny-valley discomfort and increases long-term trust.

**Current welcome message** (in `app/(tabs)/coach.tsx`, `WELCOME_MESSAGE` constant):
```
'This is your space to think through what is happening — no judgement, no motivation talk, just calm guidance.\n\nYou can ask me anything about your rhythm, meals, cravings, or how to handle real-life situations.\n\nWhat is on your mind?'
```

**New welcome message:**
```
'This is your space to think through what is happening — no judgement, no motivation talk, just calm guidance.\n\nI'm an AI, not a human coach. I don't remember previous sessions. I can help with your rhythm, meals, cravings, and real-life situations within the ReturnMethod.\n\nWhat is on your mind?'
```

**Rules:**
- Keep the warm, calm tone — no legalese, no "I am an AI language model"
- The disclosure is one sentence, mid-paragraph — not a header or warning
- Do NOT add any emoji, icons, or visual treatment — plain text only
- This is the ONLY change needed — one constant update

**Tests to write (TDD first):**
- `WELCOME_MESSAGE` includes the phrase `"I'm an AI"`
- `WELCOME_MESSAGE` includes `"not a human"`
- `WELCOME_MESSAGE` still includes `"no judgement"` (regression)
- `WELCOME_MESSAGE` still ends with `"What is on your mind?"` (regression)

**Note:** Test the exported constant directly — no component rendering needed. Export `WELCOME_MESSAGE` from coach.tsx (or a constants file) for testability, or test it via the rendered FlatList.

**Files:** `app/(tabs)/coach.tsx`, `__tests__/services/coach-welcome.test.ts` (new)

---

### P2.4 — Onboarding Question Count Audit (5 max before value)

**Why:** Research shows users drop off if they're asked >5 questions before seeing any value. Current onboarding has 10 steps (steps 0–9). Steps 0–3 are welcome/affirmation screens, but steps 4–7 collect data before the user sees their personalised plan. 2 questions can safely move to Day 2 progressive profile collection.

**Current 10-step structure** (`app/onboarding/index.tsx`):
```
step 0 — ScreenWelcome
step 1 — QuestionName
step 2 — QuestionYourWhy
step 3 — ScreenAffirmation (auto-advances after 2s)
step 4 — QuestionBasics (age, gender, country) ← KEEP — needed for safety & BMR
step 5 — QuestionBody (height, weight, target weight) ← KEEP — needed for plan calc
step 6 — QuestionTiming (wake time, first meal, dinner cutoff) ← MOVE TO DAY 2
step 7 — QuestionSafety (exclusions) ← KEEP — P0 safety gate
step 8 — ScreenYourRhythm (shows calculated plan)
step 9 — ScreenReady
```

**Decision:** Move `QuestionTiming` (step 6) to Day 2 progressive profile.

**Why timing can move:** The `onboarding-algorithm.ts` has default timing values (`firstMealTime: '11:00'`, `dinnerCutoffTime: '20:00'`, `wakeTime: '07:00'`). The plan can be calculated with defaults on Day 1 and refined on Day 2 when the user has seen value.

**New 9-step structure:**
```
step 0 — ScreenWelcome
step 1 — QuestionName
step 2 — QuestionYourWhy
step 3 — ScreenAffirmation (auto-advances)
step 4 — QuestionBasics
step 5 — QuestionBody
step 6 — QuestionSafety   ← was step 7
step 7 — ScreenYourRhythm ← was step 8, uses default timing, shows "We'll refine your timing tomorrow"
step 8 — ScreenReady      ← was step 9
TOTAL_QUESTIONS = 9
```

**Changes needed:**
1. Reduce `TOTAL_QUESTIONS` from 10 to 9
2. Remove `QuestionTiming` from the step switch
3. Renumber: step 6 = Safety, step 7 = YourRhythm, step 8 = Ready
4. Update `isRhythm` (`step === 7`), `isReady` (`step === 8`)
5. In `ScreenYourRhythm`: add a small note — `"We'll refine your meal times tomorrow."` (one line, muted text)
6. Add `timing` fields to `progressive-profile.ts` deferred fields list so Day 2 will ask for them
7. Keep all existing validation logic — the `validateBasics()` check (now at step 4) and `validateBody()` (now at step 5) stay in place

**Timing deferred field:** Add to `src/services/progressive-profile.ts` — a new prompt for `firstMealTime`/`wakeTime` pair, triggered on Day 2 morning context.

**Tests to write (TDD first):**
- `TOTAL_QUESTIONS === 9`
- Step 6 renders `QuestionSafety` (not `QuestionTiming`)
- Step 7 renders `ScreenYourRhythm`
- `ScreenYourRhythm` includes refinement note text
- progressive-profile has a timing-related deferred prompt

**Files:** `app/onboarding/index.tsx`, `src/services/progressive-profile.ts`, `__tests__/services/onboarding-p2.test.ts` (new)

---

## Recommended Build Order

```
1. P2.3  AI disclosure in coach welcome (XS — one constant change + tests)
2. P2.2  CrisisResourceCard "I'm OK" dismiss (S — props + tests)
3. P2.1  Touch targets 44px (S — audit + hitSlop/minHeight fixes)
4. P2.4  Onboarding question count audit (M — step renumber + deferred profile)
```

---

## Development Rules

1. **TDD-first:** write failing test before implementation
2. **Empathy-first UX:** design for overwhelmed users — no shame language
3. **HIPAA-ready:** no PHI in logs/analytics
4. **TypeScript strict:** zero `any`, run `npx tsc --noEmit` after changes
5. **Commit after each verified task**
6. **Account:** use mr.mandartalele@gmail.com for this project (NOT mertgulen98@gmail.com)
7. **Touch target rule:** 44×44pt minimum for ALL interactive elements — use `hitSlop` first, `minWidth/minHeight` only when needed visually
