> **IMPLEMENTED — COMPLETE**
> 10-screen conversational onboarding, "Your Why" anchoring, progressive profile (Days 2-7), daily anchor on Home. 29 tests. See CLAUDE.md "What's Built" section for details.

# 6.4 User Flow Rethink — Implementation Plan

## Context

Task 6.4 from the ROADMAP: transform ReturnMethod's form-based onboarding into a warm, conversational experience (Noom model), add emotional anchoring ("Your Why"), implement progressive profile collection over Days 2-7, and add a single daily anchor to the home screen. Goal: immediate personalized value within 90 seconds.

Research basis: Noom (conversational quiz), Calm (single daily anchor), Rise (async coaching tone). No streaks, no data walls.

---

## 4 Sub-features

### A) Conversational Onboarding (rewrite `app/onboarding/index.tsx`)

Replace 5-step form with 10-screen one-question-at-a-time flow:

| Screen | Content | Data | Type |
|--------|---------|------|------|
| 0 | Welcome (shortened) | — | Intro |
| 1 | "What should we call you?" | `firstName` | Text input |
| 2 | "What brings you here?" | `yourWhy` | 5 options + custom |
| 3 | Warm affirmation based on why | — | 1.5s pause |
| 4 | Age + gender | `age`, `gender` | Input + pills |
| 5 | Height, weight, target | `height`, `currentWeight`, `targetWeight`, `weightUnit` | Numeric inputs |
| 6 | Wake / sleep times | `wakeTime`, `sleepTime` | Time selectors |
| 7 | Safety exclusions | `exclusions` | Checkboxes |
| 8 | "Here's your rhythm" — personalized plan visual | — | Value reveal |
| 9 | "You're ready." — warm close | Triggers finish | CTA |

**Deferred to Days 2-7:** activityLevel, socialEatingFrequency, dietaryPreference, workSchedule (use defaults: light, weekly, omnivore, regular).

**Animation:** Current question slides out left, next slides in from right. Thin `ProgressBar` replaces segmented steps. All animations respect `useReducedMotion()`.

**"Your Why" options:**
- "I want to feel better in my body"
- "I want more energy"
- "I want habits that actually last"
- "A health concern brought me here"
- "I want to feel in control again"
- "Something else" (free text, max 100 chars)

**Affirmation microcopy (screen 3):**
- feel_better_in_body → "That matters. Your body is worth listening to."
- more_energy → "Energy changes everything. Let's build that."
- sustainable_habits → "You've already got the right instinct."
- health_concern → "Taking action is the hardest step. You've done it."
- feel_in_control → "Structure gives you that. We'll build it together."

### B) "Your Why" Persistence

- New `yourWhy` field on `UserProfile`
- Displayed on home screen below greeting: *"You're here because you want habits that actually last."*
- Fed into coach system prompt for personalized coaching
- Existing users get a gentle one-time prompt on home screen

### C) Progressive Profile (Days 2-7)

New service `src/services/progressive-profile.ts`:

| Field | Day | Context | Prompt |
|-------|-----|---------|--------|
| activityLevel | 2 | morning | "How does your typical day look?" |
| socialEatingFrequency | 3 | after meal log | "Do you eat out or with others much?" |
| dietaryPreference | 4 | morning | "Any dietary preference we should know?" |
| workSchedule | 5 | morning | "What's your work schedule like?" |

Rules: Max 1 prompt/day. Skip option always available. Skipped prompts return next day. When answered, `calculatePlan()` re-runs silently. Card renders on home screen between anchor and secondary content.

### D) Single Daily Anchor on Home

Replace distributed anchors with ONE prominent card. Priority logic:

1. **Slipped today** → "Return at the next meal. That's all."
2. **Before first meal** → "Your rhythm starts at {firstMealTime}"
3. **Lesson available** → "Today's lesson: {title}" + Start button
4. **All done** → "You showed up today. That's the method."

Uses `SpotlightCard` with `h2` centered text. Existing sections (analytics, timeline, quick actions) pushed below as secondary.

---

## Files to Modify

| File | Change |
|------|--------|
| `src/types/index.ts` | Add `YourWhyOption`, `DeferredField` types; extend `UserProfile` with `yourWhy`, `profileVersion`, `deferredFields`, `profileCompletedAt` |
| `app/onboarding/index.tsx` | Major rewrite: 5-step form → 10-screen conversational quiz |
| `app/(tabs)/index.tsx` | Add daily anchor card, "your why" line, progressive profile prompt; demote secondary content below |
| `src/services/storage.ts` | Add `getDeferredFields`, `saveDeferredFields`, `markDeferredFieldCollected`, profile prompt tracking |
| `src/services/coach.ts` | Add `yourWhy` to system prompt USER CONTEXT |

## Files to Create

| File | Purpose |
|------|---------|
| `src/services/progressive-profile.ts` | Day calculation, prompt selection, field collection, plan recalculation |
| `__tests__/services/progressive-profile.test.ts` | Unit tests for progressive profile |

## Files NOT Changed

- `src/services/onboarding-algorithm.ts` — already accepts `Partial<UserProfile>` with defaults
- `src/theme/tokens.ts` — no new tokens needed
- `src/components/ui/*` — reuse existing Card, Button, Badge, ProgressBar, SpotlightCard

---

## Migration (Existing TestFlight Users)

- No re-onboarding required
- `getProfile()` adds migration: profiles without `profileVersion` get upgraded to v2
- `yourWhy` defaults to `undefined` — existing users see a gentle one-time prompt on home
- `deferredFields` defaults to `[]` (all fields already collected for existing users)

---

## Implementation Order

1. **Types** — add new types to `src/types/index.ts`
2. **Progressive profile service** (TDD) — `src/services/progressive-profile.ts` + tests
3. **Storage additions** — deferred field CRUD in `src/services/storage.ts`
4. **Onboarding rewrite** — the core work in `app/onboarding/index.tsx`
5. **Home screen changes** — daily anchor + your why + profile prompts in `app/(tabs)/index.tsx`
6. **Coach integration** — add yourWhy to system prompt
7. **Migration logic** — handle existing profiles
8. **Verification** — `npx tsc --noEmit` + `npx jest` + manual dark mode + reduced motion check

---

## Verification

- `npx tsc --noEmit` — zero type errors
- `npx jest` — all existing + new tests pass
- Manual: complete onboarding in <90 seconds on iOS simulator
- Manual: dark mode renders correctly on all new screens
- Manual: VoiceOver navigates conversational quiz
- Manual: reduced motion disables slide transitions
- Manual: existing profile loads without re-onboarding (migration works)
