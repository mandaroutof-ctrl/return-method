> **STATUS: COMPLETE — HISTORICAL**
> Sprint 9 P1 UX tasks completed. See HANDOFF-PROMPT.md for current state.

# ReturnMethod — Sprint 9 Build Prompt (P1 UX)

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
| Tests | 629 / 27 suites ✅ |
| TypeScript | Zero errors ✅ |
| Auth | Supabase email + Apple Sign-In ✅ |
| Last commit | `92bdc65` — Sprint 8A complete |

### Infrastructure
- **Backend:** https://returnmethod-api.onrender.com (Express + Claude API proxy)
- **Supabase:** `deunadlbnpbzupsdydrv` (eu-west-1)
- **EAS:** `@radly_0907/return-method`
- **App Store Connect:** `6760593361`
- **Bundle ID:** `com.returnmethod.app`

---

## Just Done (this session — uncommitted)

| What | File(s) | Notes |
|------|---------|-------|
| `ErrorCard` component | `src/components/ui/ErrorCard.tsx` | error icon + retry button, uses `colors.error`/`errorLight` |
| Loading skeletons | Home, Coach, Progress, Learn | `isLoading` state → SkeletonCard while data loads |
| Error states + retry | Home, Coach, Progress, Learn | `loadError` state → ErrorCard with retry handler |
| Empty state CTAs | Home (all lessons done), Progress (no weight data), Learn (all lessons complete) | Uses existing EmptyState component |

Commit these first before starting new work.

---

## What to Build Now — 4 P1 Items

### P1.1 — Home Dashboard: Reduce Above-Fold to 4–5 Zones

**Why:** Cognitive overload = #2 abandonment cause. Currently 10+ zones can stack above the fold (anchor, EMA, baseline, insight, profile prompt, weekly check-in, analytics, points explainer, rhythm, lesson...).

**Goal:** User opens Home and sees exactly 4–5 clear zones, not a wall of cards.

**Design:**
- **Zone 1 — Header/Greeting** (always): gradient header with greeting, mantra, your why
- **Zone 2 — Daily Anchor** (always): one clear SpotlightCard — the single focus
- **Zone 3 — Analytics** (always): points ring + protein palms
- **Zone 4 — Today's Lesson or Quick Actions** (conditional): lesson card if one exists; quick action grid if none
- **Zone 5 — Rhythm** (collapsible): collapsed by default, tap to expand

**Rules:**
- EMA prompt, baseline progress, insight card, profile prompt, weekly check-in: **show only the highest-priority one at a time**, not all at once. Priority order: `weeklyCheckIn` > `emaPrompt` > `insight` > `profilePrompt` > `baselineProgress`
- Points explainer: only on Day 1 (already dismissable — keep as-is)
- Try This Today: move inside the lesson card as collapsed content, not a separate card
- No new data fetching needed — just conditional rendering logic

**Files:** `app/(tabs)/index.tsx`

---

### P1.2 — Voice Input on Coach

**Why:** 2025–2026 research shows voice input is now a baseline expectation for wellness/support apps. Critical for users in high-stress moments who can't type.

**Goal:** Microphone button in the Coach input bar. Tap → record → transcribe → populate input field (user can review/edit before sending).

**Implementation:**
- First check `package.json` for any existing audio/voice package
- **Recommended approach:** `@react-native-voice/voice` for speech-to-text
- **Pragmatic fallback (ship today):** On iOS, a mic button that programmatically focuses the TextInput and triggers the system keyboard's dictation button (long-press mic on iOS keyboard). Show a brief tooltip: "Tap the mic on your keyboard to dictate." This ships with zero new native dependencies.
- UI: mic icon in the input bar right side. Add 'microphone' IconName to `src/components/ui/Icon.tsx`
- While recording: pulsing animation on the mic icon
- Permissions: request microphone permission with explanation before recording
- Graceful degradation: if permission denied, hide mic button

**Files:** `app/(tabs)/coach.tsx`, `src/components/ui/Icon.tsx`

---

### P1.3 — Returning-User Re-Entry State

**Why:** "Resolutioner" re-engagement pattern — users who lapse need a warm, shame-free re-entry. Silent gaps followed by a normal home screen = confusion + dropout.

**Goal:** Detect return after a gap (≥3 days since last daily log) and show a warm re-entry card on Home.

**Detection logic:**
- In `loadData()` on Home: check the most recent `DailyLog` date across all logs
- If most recent log is ≥3 days ago (or no log exists and profile was created >3 days ago): set `isReturning = true`
- Persist `returnNoticeShown` in AsyncStorage via `src/services/storage.ts` — only show once per gap (reset when user logs again)
- Helper functions: `getReturnNoticeShown(): Promise<boolean>`, `setReturnNoticeShown(): Promise<void>`

**Re-entry card content:**
- Title: "Welcome back."
- Body: "There is no catching up. The method starts at the next meal."
- Action button: "Log first meal" → `/eat/meal-logger`
- Dismiss: `×` icon — saves flag, doesn't show again until next gap

**Banned language:** "You've been away", "missed X days", "get back on track", "falling off"
**Required language:** "welcome back", "return", "next meal", "no catching up"

**Card:** `SpotlightCard` with brand colours

**Files:** `app/(tabs)/index.tsx`, `src/services/storage.ts`

---

### P1.4 — Participation Loop Signal (Stability Scores → Home Feedback)

**Why:** "Authorship feeling" = retention. Closing the loop between Progress input and Home display makes users feel the app responds to them.

**Goal:** Show a quiet weekly stability signal on the Home screen, derived from the user's own check-in data.

**Implementation:**
- In Home `loadData()`: load last 7 days of logs with `getLogsForRange()`, filter those with `stabilityScores`
- Calculate composite score: average of `(weight + energy + appetite + emotionalCalm) / 4` across those logs
- Show a `StabilitySignalBadge` (inline component) between Analytics and Rhythm cards — only if ≥2 days of data exist
- Display as coloured dot + short label (no numbers shown to user):
  - 4.5–5.0 → teal (`colors.brand`) → "Feeling stable"
  - 3.0–4.4 → amber (`colors.accent`) → "Settling in"
  - 1.0–2.9 → muted grey (`colors.textTertiary`) → "Finding your footing"
- If <2 days of stability data: don't render (no prompting)
- Max 2 lines. No raw score displayed.

**Files:** `app/(tabs)/index.tsx`

---

## Recommended Build Order

```
1. P1.3  Returning-user re-entry state (S — logic + one card)
2. P1.4  Participation loop signal (S — read logs, render inline badge)
3. P1.1  Home above-fold reduction (M — conditional rendering rework)
4. P1.2  Voice input on Coach (M — most technically uncertain, do last)
```

---

## Development Rules

1. **TDD-first:** write failing test before implementation
2. **Empathy-first UX:** design for overwhelmed users — no shame language
3. **HIPAA-ready:** no PHI in logs/analytics
4. **TypeScript strict:** zero `any`, run `npx tsc --noEmit` after changes
5. **Commit after each verified task**
6. **Account:** use mr.mandartalele@gmail.com for this project (NOT mertgulen98@gmail.com)
7. **Home screen rule:** `loadData()` is the single source of truth — add all new derived state there
