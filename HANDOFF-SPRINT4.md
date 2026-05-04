> **HISTORICAL — superseded by HANDOFF-PROMPT.md (current state as of 2026-04-02).**
> This file describes Sprint 4 of Phase 6 (post-launch), completed in early March 2026.
> Do NOT use for current task planning.

# Sprint 4 Handoff — Close It Out

## Context
ReturnMethod is a React Native (Expo SDK 55) behavioral weight management app. v1.0.0 is on TestFlight. We're closing Sprint 4 of Phase 6 (post-launch roadmap). Sprint 4 has two tasks remaining:

1. **6.15-migrate** — Dark mode screen migration (partially done, 12 files left)
2. **6.4** — User flow rethink (not started)

After both are done: write tests, update ROADMAP.md, verify with `npx tsc --noEmit`.

Read `CLAUDE.md` for full project reference (tech stack, code standards, empathy UX rules, HIPAA requirements).

---

## Task 1: Dark Mode Migration (12 files remaining)

### Pattern (established — see any migrated file for reference)

1. Remove `colors` from the tokens import
2. Add `import type { AppColors } from '[path]/theme/tokens';`
3. Add `import { useTheme } from '[path]/theme/ThemeContext';`
4. Add `useMemo` to react import if not there
5. In **every component function** that uses `styles` or `colors`, add at the top:
   ```tsx
   const { colors } = useTheme();
   const styles = useMemo(() => createStyles(colors), [colors]);
   ```
6. Convert `const styles = StyleSheet.create({...})` → `const createStyles = (colors: AppColors) => StyleSheet.create({...})`

### Files to migrate

**Tab screens (import path: `../../src/theme/`):**
- `app/(tabs)/coach.tsx` — Sub-components: `TypingDot` (uses `styles.typingDot`)
- `app/(tabs)/progress.tsx` — Sub-components: `StabilityInput` (uses many styles). Utility fns `getLast7Days`, `avg` don't need changes.

**Other screens (import path: `../../src/theme/`):**
- `app/auth.tsx`
- `app/privacy-policy.tsx` — May have 2 StyleSheet blocks; convert both
- `app/onboarding/index.tsx` — Complex: 8 sub-components (`ReturnSymbol`, `StepWelcome`, `StepAboutYou`, `StepLifestyle`, `StepSafety`, `StepPlan`, `PlanRow`, `InputField`). Each that uses `styles.X` or `colors.X` needs own `useTheme()` + `useMemo`. Keep hardcoded hex values for welcome gradient as-is.

**Learn screens (import path: `../../../src/theme/`):**
- `app/learn/flows/[id].tsx`
- `app/learn/lessons/[id].tsx`

**UI component (import path: `../../theme/`):**
- `src/components/ui/GradientActionCard.tsx`

**Diagram components (import path: `../../theme/`):**
- `src/components/diagrams/DiagramRenderer.tsx`
- `src/components/diagrams/DiagramNode.tsx`
- `src/components/diagrams/PlateSection.tsx`
- `src/components/diagrams/RhythmBlock.tsx`

### Already migrated (DON'T touch)
All 6 eat workflow screens, app/index.tsx, ProgressRing.tsx, DiagramArrow.tsx, Icon.tsx, Divider.tsx, EmptyState.tsx, Skeleton.tsx, plus the 13 original UI components and 4 original screens.

---

## Task 2: User Flow Rethink (6.4)

### What to build (from ROADMAP.md research)
- **Conversational onboarding** — Model on Noom's conversational quiz style. Warmer, more human than current form-based steps.
- **"Your why" emotional anchoring** — Add a step where user articulates their motivation. Identity-based: "I am someone who..."
- **Single daily anchor** — On the Home screen, show ONE clear thing to do today (not 5 sections competing for attention). Calm's single-anchor pattern.
- **Progressive profile** — Collect only essentials upfront (age, weight, height, gender for BMR calc). Defer activity level, social eating, dietary prefs to days 2-7 via coach prompts or gentle cards.
- **Immediate value within 90 seconds** — User should see their plan and feel understood fast.

### Implementation approach
1. Modify `app/onboarding/index.tsx`:
   - Add a "Your Why" step (between Welcome and About You)
   - Make it a text input: "Why are you here? What would feel different?"
   - Store answer in profile as `motivation` field
   - Simplify Step 2 (About You) — keep only: age, height, weight, gender (required for BMR)
   - Move activity level, social eating, wake/sleep to a new `deferredProfile` storage key
   - Show these as gentle coach suggestions on days 2-7

2. Modify `app/(tabs)/index.tsx` (Home screen):
   - Add a "Daily Anchor" card at the top — ONE action for today
   - Logic: if no meals logged → "Build your first plate"; if morning → "Your first meal window opens at {time}"; if meals logged but no protein → "Add protein to your next meal"; default → "You're on rhythm. Keep going."
   - Reduce visual noise: collapse secondary cards when anchor is showing

3. Add `motivation` field to `UserProfile` type in `src/types/index.ts`
4. Optionally add `deferredProfileCompleted` flag

### Constraints (from CLAUDE.md)
- Empathy-first: design for "a user opening the app while feeling overwhelmed"
- No shame language, no streaks, no urgency
- Progressive profiling: collect only essential data upfront
- Validating language that acknowledges emotional states
- TDD: write tests for new onboarding logic

---

## Task 3: Tests

Write tests for:
- Dark mode migration: verify `createStyles` returns valid StyleSheet for both light and dark colors
- "Your Why" step: test that motivation is saved to profile
- Daily anchor logic: test all anchor conditions
- Run: `npx jest --passWithNoTests`

---

## Task 4: Update ROADMAP.md

- Mark `6.15-migrate` as `[x]` with summary of what was done
- Mark `6.4` as `[x]` with summary
- Update Sprint 4 status from `⏳ IN PROGRESS` to `✅ COMPLETE`
- Update progress dashboard: `Phase 6` percentage
- Update `Phase 6: X/46 post-launch tasks` count
- Run `npx tsc --noEmit` to verify everything compiles

---

## Verification Checklist
- [ ] `npx tsc --noEmit` — zero errors
- [ ] `npx jest` — all tests pass
- [ ] Every screen/component uses `useTheme()` (no remaining `import { colors }` from tokens except the `export const colors = lightColors` in tokens.ts itself)
- [ ] ROADMAP.md reflects Sprint 4 complete
