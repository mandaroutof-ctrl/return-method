> **STATUS: COMPLETE — 2026-04-02**
> All tracks A–E delivered. 887 tests / 50 suites. Zero TS errors. v1.1.0.
> Next sprint: BUILD-PROMPT-PHASE7.md

# ReturnMethod — Sprint 13: Investor Demo Readiness & App Store Submission

> Paste this entire prompt into a new Claude Code chat.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first for full project reference.
> Complete Sprint 12 (Revenue Foundation) before starting this sprint.

---

## Ground Truth (Sprint 13 entry state — Sprint 12 complete 2026-04-02)

| Item | Value |
|------|-------|
| Tests | 773 / 40 suites ✅ |
| TypeScript | Zero errors ✅ |
| Sprint 12 | RevenueCat service, SubscriptionContext, useFeatureGate, paywall screen, 13 tests ✅ |
| TestFlight | v1.0.1 Build 13 |
| Auth | Supabase Auth + Apple Sign-In ✅ |
| Community | Live — app/community/ + src/services/community.ts ✅ |
| Backend | https://returnmethod-api.onrender.com ✅ |

### Codebase anchors

| What | Where |
|------|-------|
| Type system | `src/types/index.ts` |
| Theme | `useTheme()` from `src/theme/ThemeContext.tsx` |
| Subscription | `src/context/SubscriptionContext.tsx` → `useSubscription()` |
| Auth context | `src/context/AuthContext.tsx` → `useAuth()` |
| Purchases service | `src/services/purchases.ts` |
| Feature gate hook | `src/hooks/useFeatureGate.ts` |
| Analytics | `src/services/analytics.ts` (PostHog) |

---

## Goal

Close ALL remaining gaps to produce a **complete investor-demo-ready prototype** that:

1. A founder can install on their iPhone and demo end-to-end without hitting a dead end
2. Shows investors the complete product including the monetization layer
3. Has zero blocking bugs and zero TypeScript errors
4. Passes the App Store review checklist (ready for v1.1.0 public submission)

Sprint 13 has five tracks running in order:

```
Track A — Bug Closure (blocking demo issues)
Track B — Persistence Gaps (coach + reflections)
Track C — Analytics Events (paywall + subscription funnel)
Track D — App Store Metadata (submission readiness)
Track E — Final Polish + Prototype Verification
```

---

## Critical Design Rules (carry forward from CLAUDE.md)

1. **TDD-first** — write failing test before each service function
2. **No shame language** — no urgency, no pressure, no dark patterns
3. **Empathy-first UX** — design for overwhelmed users
4. **HIPAA-ready** — no PHI in analytics, logs, or error messages
5. **Zero `any` types** — TypeScript strict mode throughout
6. Run `npx tsc --noEmit` after every set of changes
7. Run `npx jest --no-coverage` after every sub-task

---

## Track A — Bug Closure

> These are known bugs from docs-and-notes/MEMORY.md that must be fixed before demo.
> Phase 0 (0.1–0.5) bugs were fixed in earlier sprints. Verify each is genuinely fixed before moving on.

### A.1 — Verify Phase 0 fixes are still intact

Check the following are all resolved in the current codebase. If any have regressed, fix them first:

- [ ] `app/index.tsx` — no `as any` on `router.replace` (was line 67)
- [ ] `app/onboarding/index.tsx` — user ID uses `expo-crypto` `randomUUID()`, not `Date.now()`
- [ ] `app/onboarding/index.tsx` — age (13–120), weight (30–300 kg), height (100–250 cm) all validated
- [ ] All tabs — `useFocusEffect` async ops wrapped in `try/catch`

If any are broken: fix, add a regression test, commit.

```
A.1: Bug audit — verify Phase 0 fixes still intact
```

### A.2 — Supabase session cold-start race condition

**Symptom:** On cold open, the splash screen (`app/index.tsx`) briefly flashes the sign-in screen before recognising a valid Supabase session, causing a jarring redirect loop on demo.

**Fix:** In `app/index.tsx`, ensure the session check awaits `AuthContext` `loading` to become `false` before any navigation. Use a loading state (ActivityIndicator on brand background) rather than premature redirect.

```ts
// Pattern to enforce
const { session, loading } = useAuth();
if (loading) return <SplashLoader />; // brand-coloured, no flicker
if (!session) router.replace('/sign-in');
else router.replace('/(tabs)');
```

Acceptance criteria:
- Cold open shows splash → home (when signed in) with no intermediate flash of sign-in
- Cold open shows splash → sign-in (when signed out) with no flicker

```
A.2: Fix cold-start session race — no sign-in flash on valid session
```

### A.3 — Backend cold-start latency (Render free tier)

**Symptom:** Render free tier spins down after 15 min of inactivity. First coach message after inactivity shows a 20–30s delay (visually broken during demo).

**Fix:** Add a keep-alive ping in the backend. In `backend/server.js`, add a self-ping route that fires every 14 minutes via `setInterval`. The ping hits `GET /health` (or add one if not present).

```js
// backend/server.js — add after server starts
const BACKEND_URL = process.env.RENDER_EXTERNAL_URL || 'http://localhost:3001';
setInterval(() => {
  fetch(`${BACKEND_URL}/health`).catch(() => {}); // silent — just keeps dyno warm
}, 14 * 60 * 1000);
```

Also add `GET /health` route if not already present:
```js
app.get('/health', (req, res) => res.json({ status: 'ok' }));
```

Note: `RENDER_EXTERNAL_URL` is auto-set by Render. No new secrets needed.

Acceptance criteria:
- `/health` endpoint returns `{ status: 'ok' }` with 200
- Self-ping logs are silent (no console noise in production)
- Commit the backend change and redeploy to Render

```
A.3: Backend keep-alive — prevent Render cold-start during demo
```

---

## Track B — Persistence Gaps

> These are the two most-requested UX fixes identified in MEMORY.md: coach conversations not persisted, lesson reflections not saved. These are critical for demo — users expect their data to survive app restart.

### B.1 — Persist coach conversations

**Context:** Coach chat messages are in-memory only. Restarting the app empties the coach history, which breaks the narrative of "your coach knows you."

**Files to modify:** `app/(tabs)/coach.tsx`, `src/services/storage.ts` (or `secure-storage.ts`)

**Implementation:**

1. Add storage key `COACH_HISTORY_KEY = 'coach_messages'` to storage service
2. On coach screen mount (`useFocusEffect`), load saved messages from storage → set as initial state
3. On each new message (user or assistant), append to stored array
4. Cap stored history at 100 messages (splice oldest if over limit — prevents unbounded growth)
5. "New conversation" button clears storage + state

**Note on HIPAA:** Coach messages are conversational content and may contain health-related disclosures. Store using `secure-storage.ts` (MMKV + SecureStore encrypted wrapper), not raw AsyncStorage.

**Types** — add to `src/types/index.ts` if not already present:
```ts
export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string; // ISO
}
```

**Tests** — `__tests__/services/coach-persistence.test.ts` (new, ≥6 tests):
```
saveCoachMessages
  ✓ saves array to secure storage
  ✓ overwrites previous messages on save

loadCoachMessages
  ✓ returns empty array when no history exists
  ✓ returns previously saved messages

appendCoachMessage
  ✓ appends a new message to existing history
  ✓ caps history at 100 messages (drops oldest)
```

### Commit after B.1
```
B.1: Persist coach conversations — encrypted storage, 100-msg cap, 6 tests
```

---

### B.2 — Persist lesson reflections

**Context:** Lesson reflection text (the free-text field at the end of each lesson) is discarded on navigation. Returning to a lesson shows an empty reflection field even if the user wrote something meaningful.

**Files to modify:** Lesson viewer component (check `app/(tabs)/learn.tsx` or the lesson detail screen), `src/services/storage.ts`

**Implementation:**

1. Storage key: `lesson_reflection_${lessonId}` — one key per lesson
2. On reflection screen mount: load saved reflection for `lessonId` → populate TextInput
3. On TextInput `onChangeText`: debounce 800ms → save to AsyncStorage (reflections are not PHI)
4. On lesson completion: reflection is already persisted — no extra step needed

**Types** — add to `src/types/index.ts` if not already present:
```ts
export interface LessonReflection {
  lessonId: string;
  text: string;
  savedAt: string; // ISO
}
```

**Tests** — `__tests__/services/lesson-reflections.test.ts` (new, ≥4 tests):
```
saveLessonReflection
  ✓ saves reflection text for a lesson ID
  ✓ overwrites previous reflection for same lesson ID

loadLessonReflection
  ✓ returns null when no reflection exists for lesson
  ✓ returns saved reflection text for known lesson ID
```

### Commit after B.2
```
B.2: Persist lesson reflections — per-lesson storage, debounced save, 4 tests
```

---

## Track C — Analytics Events (Paywall + Subscription Funnel)

> PostHog is already installed (src/services/analytics.ts). Sprint 12 added the paywall. Sprint 13 connects the two so investor demos show real conversion funnel data.
> HIPAA rule: zero PHI in events. No email, weight, or health data in event properties.

### C.1 — Paywall funnel events

**File to modify:** `app/paywall.tsx` (created in Sprint 12)

Add PostHog event calls at each funnel step:

```ts
// When paywall screen mounts
analytics.track('paywall_viewed', { source: route.params?.source ?? 'unknown' });

// When user taps a pricing card
analytics.track('paywall_plan_selected', { plan: 'monthly' | 'annual' });

// When purchase begins (button tap)
analytics.track('paywall_purchase_started', { plan: 'monthly' | 'annual' });

// On purchase success
analytics.track('paywall_purchase_completed', { plan: 'monthly' | 'annual' });

// On purchase cancel (user dismissed)
analytics.track('paywall_purchase_cancelled', { plan: 'monthly' | 'annual' });

// On purchase error
analytics.track('paywall_purchase_failed', { error_type: sanitisedErrorType });

// On restore tapped
analytics.track('paywall_restore_tapped');
```

**Source parameter:** Pass a `source` query param when navigating to `/paywall` from each gate point:
- Learn tab → `source: 'lessons_gate'`
- Meal logger → `source: 'photo_gate'`
- Coach soft prompt → `source: 'coach_gate'`
- Settings → `source: 'settings'`

This lets the investor see which gate drives the most paywall views.

### C.2 — Subscription lifecycle events

**File to modify:** `src/context/SubscriptionContext.tsx`

```ts
// When subscription status resolves on mount
analytics.track('subscription_status_loaded', { is_premium: isPremium });

// After successful purchase (call from SubscriptionContext refresh)
analytics.track('subscription_activated', { plan: 'monthly' | 'annual' });

// After restore (if status changes free → premium)
analytics.track('subscription_restored');
```

### C.3 — Feature gate impression events

**File to modify:** `src/hooks/useFeatureGate.ts`

```ts
// When a gate is shown (allowed === false and content is rendered)
analytics.track('feature_gate_shown', { feature });

// When showPaywall() is called from a gate
analytics.track('feature_gate_tapped', { feature });
```

### Commit after Track C
```
C.1-C.3: Analytics — paywall funnel events, subscription lifecycle, gate impressions
```

---

## Track D — App Store Metadata

> App Store submission requires metadata that cannot be auto-generated. These tasks are preparation — they produce content ready to paste into App Store Connect.
> No code changes for D.1–D.3. D.4 requires one `app.json` change.

### D.1 — App Store Connect metadata checklist

Produce the following content (write to `docs-and-notes/app-store-metadata.md`):

**App name:** ReturnMethod — Weight & Habits

**Subtitle (30 chars max):** Behaviour, not willpower

**Category:** Health & Fitness (primary), Lifestyle (secondary)

**Age rating:** 4+ (no objectionable content, no user-generated content shown to all — community is anonymous peer support)
> Note: if App Store review flags community UGC, be ready to argue it is moderated + anonymous. Crisis detection removes self-harm content before posting.

**App Store description (4000 chars max):**

```
ReturnMethod is a behavioural weight management app built around one idea: return at the next meal.

Not a diet. Not a calorie counter. A method.

The ReturnMethod is structured around four pillars — when to eat, what to eat, how much, and in which order. Backed by behavioural science and cognitive behavioural therapy principles, it helps you build lasting eating rhythms rather than chasing perfection.

WHAT YOU GET

12 weeks of structured lessons
84 bite-sized lessons that teach the science of satiety, meal timing, protein-first eating, and emotional eating patterns. Learn at your own pace. No streaks. No shame.

AI Coach
An empathetic AI coach available whenever you need it. Reflects your patterns back to you. Helps you navigate cravings, emotional eating, and setbacks. Crisis-safe: detects distress and signposts UK support services.

Smart Meal Tracking
Log meals your way — quick plate builder, search from 344 UK foods, 25 recipes, and 8 restaurant chains. No forbidden foods. No calorie obsession. Satiety-first.

Pattern Insights
The app learns your vulnerability windows — the days and times when eating off-rhythm is most likely. Gets smarter over 21 days. Sends a nudge 30 minutes before, not after.

Progress That Matters
Track weight, energy, appetite, and emotional calm — the four stability scores that predict sustainable change. A consistency calendar that rewards showing up, not perfection.

Community
Anonymous peer support. Ask questions, share wins, read from others on the same journey.

THE PHILOSOPHY

There are no bad foods here. No green/red morality colours. No cheat days, guilty pleasures, or clean eating. The language is calm, honest, and science-backed.

"Return at the next meal" means one slip doesn't erase your progress. Inconsistency is normal. The method is designed for real life.

PREMIUM

Unlock all 12 weeks, unlimited coaching, photo meal logging, and Health data sync with a ReturnMethod Premium subscription.

£9.99/month or £59.99/year. Cancel any time in App Store settings.

PRIVACY

Your health data stays on your device. No selling, no sharing. Full GDPR compliance. Delete all your data in one tap from Settings.
```

**Keywords (100 chars max):**
```
weight loss,habits,CBT,meal timing,behavioural,satiety,coach,mindful eating,NHS,slimming
```

**What's New (v1.1.0 release notes):**
```
Community, paywall, and polish.

— Community: anonymous peer support forum with weekly prompts and nested replies
— Premium subscription: unlock all 12 weeks, unlimited coaching, photo meal logging
— Coach now remembers your conversations between sessions
— Lesson reflections are saved automatically
— Stability improvements and performance improvements
```

**Support URL:** https://returnmethod.app/support (placeholder — create a simple landing page or use a Notion page)

**Privacy Policy URL:** https://returnmethod.app/privacy (the in-app privacy policy already exists — host it at this URL before submission)

**Marketing URL (optional):** https://returnmethod.app

### D.2 — Screenshots (required for App Store submission)

App Store requires screenshots for iPhone 6.9" (iPhone 16 Pro Max) and iPhone 6.5" (iPhone 11 Pro Max). Optionally: iPad 13".

**Required screens to capture (minimum 3, recommend 5–8):**

Priority order for demo/review impact:
1. Home dashboard — showing greeting, rhythm timeline, lesson card, points ring
2. Lesson viewer — an open Week 1 lesson with diagram
3. AI Coach — a sample conversation with action chips visible
4. Paywall — the premium upgrade screen
5. Progress — consistency calendar + stability scores
6. Meal Logger — plate builder or food search open
7. Community — thread list with weekly prompt card
8. Eat tab — restaurant mode or recipe list

**How to capture:** Use Simulator (Xcode) or physical device in TestFlight. Use `File > Save Screenshot` in Simulator for clean device frames.

**No code work required** — this is a manual capture task.

### D.3 — App Privacy questionnaire (App Store Connect)

When submitting, App Store Connect asks about data collection. Prepare answers:

| Data type | Collected? | Linked to identity? | Used for tracking? |
|-----------|-----------|---------------------|-------------------|
| Health & fitness | Yes (weight, steps, calories) | No (device-only, not sent to servers) | No |
| Contact info | Yes (email for auth) | Yes | No |
| Identifiers (User ID) | Yes (Supabase UUID) | Yes | No |
| Usage data (analytics) | Yes (PostHog, anonymised) | No | No |
| Diagnostics | No | — | — |

**No third-party tracking.** PostHog is self-hosted-compatible, privacy-first, and explicitly excluded from App Store tracking definition.

Write these answers to `docs-and-notes/app-store-metadata.md` alongside the description.

### D.4 — Bump version for public release

In `app.json`:
- Change `version` from `"1.0.1"` to `"1.1.0"`
- Leave `buildNumber` as-is (EAS remote auto-increments)
- Add `userInterfaceStyle: "automatic"` to enable dark mode support at OS level

```json
"version": "1.1.0",
"userInterfaceStyle": "automatic",
```

### Commit after Track D
```
D.1-D.4: App Store metadata — description, keywords, privacy questionnaire, version bump to 1.1.0
```

---

## Track E — Final Polish + Prototype Verification

### E.1 — Empty states audit

Every screen must have a graceful empty state for a fresh-install demo. Check and fix:

| Screen | Empty state needed | Current state |
|--------|--------------------|---------------|
| Home | No weight logged yet | Likely shows 0 or blank — add "Log your first weight in Progress" prompt |
| Coach | No messages yet | Check for empty UI — add welcome message from coach on first open |
| Progress | No weight entries | Add "Add your first weight" CTA button wired to weight input |
| Community | No threads (unlikely but possible) | Empty state already built in Sprint 11 — verify it renders |
| Meal Logger | No meals today | Add "Nothing logged yet — what did you eat?" with plate builder CTA |

Fix any missing empty states. No new tests required for these — visual verification is sufficient.

```
E.1: Empty states — fresh-install polish across all 5 tabs
```

### E.2 — Settings screen completeness audit

Settings is a common demo walkthrough screen. Verify all sections are wired:

- [ ] Account section shows signed-in email
- [ ] Sign out button works (triggers confirmation → signOut())
- [ ] Dark mode toggle works (persists across restarts)
- [ ] Notification settings link opens expo-notifications permission flow or settings
- [ ] "Export my data" button works (produces JSON download/share)
- [ ] "Delete all data" button works (with 2-step confirmation)
- [ ] Privacy policy link opens `app/privacy-policy.tsx`
- [ ] **New:** Add "Subscription" row showing current plan (Free / Premium) → taps open paywall if Free, or shows expiry date if Premium

Wire the subscription row:
```tsx
// src/context/SubscriptionContext.tsx → useSubscription()
const { isPremium, status } = useSubscription();
// Settings row:
<SettingsRow
  label="Subscription"
  value={isPremium ? `Premium (expires ${formatDate(status.expiresAt)})` : 'Free plan'}
  onPress={isPremium ? undefined : () => router.push('/paywall')}
/>
```

```
E.2: Settings — subscription row, full audit of all settings sections
```

### E.3 — Onboarding end-to-end verification

The onboarding flow must work perfectly for a fresh demo account (founder's phone):

- [ ] Step 1: Name + goal — validates, advances
- [ ] Step 2: Height + weight — validates ranges, calculates BMR
- [ ] Step 3: Fasting / non-fasting choice
- [ ] Step 4: Meal timing (wake, breakfast, lunch, dinner, sleep times)
- [ ] Step 5: "Your Why" — motivational anchor, identity statement
- [ ] On completion: `router.replace('/(tabs)')` with no flash
- [ ] Home dashboard shows personalised greeting, rhythm timeline, correct points target

If any step is broken or confusing, fix it.

No new tests — this is a manual walkthrough verification. Document result in commit message.

```
E.3: Onboarding verification — all 5 steps confirmed working end-to-end
```

### E.4 — PostHog event audit (no PHI)

Run a final check that no PHI leaks into analytics. Search codebase:

```bash
# Check for any PHI-adjacent strings in analytics calls
grep -rn "analytics.track" src/ app/ --include="*.ts" --include="*.tsx"
```

Verify no event properties contain: email, weight values, health measurements, user name, or any identifiable health data.

If any PHI is found in event properties, remove it and replace with a non-PHI signal (e.g., `has_weight: true` instead of `weight: 82.5`).

```
E.4: Analytics PHI audit — zero PHI in PostHog events confirmed
```

### E.5 — TypeScript + test suite final verification

```bash
npx tsc --noEmit          # must be zero errors
npx jest --no-coverage    # must be all passing
```

**Test count target:** ~760+ tests (Sprint 12 adds ~12, Sprint 13 adds ~10)

If any tests fail: fix the underlying issue (not the test). Never skip or delete a failing test.

```
E.5: Final verification — zero TS errors, all tests passing
```

---

## Track F — EAS Build + TestFlight Submission (v1.1.0)

> Run this after Tracks A–E are all verified green.

### F.1 — Build production binary

```bash
cd /Users/mandar/Documents/ReturnMethod-transfer
eas build --platform ios --profile production
```

This will:
1. Bundle the app with production config
2. Sign with your Apple Developer certificate
3. Upload to App Store Connect automatically (if `submit` profile is configured)

Monitor at: https://expo.dev/accounts/radly_0907/projects/return-method/builds

### F.2 — Submit to TestFlight for founder review

```bash
eas submit --platform ios --latest
```

Or use App Store Connect directly if auto-submit fails.

**Before submitting:**
- [ ] Version is `1.1.0` in `app.json`
- [ ] EAS remote build number auto-increments (do not edit manually)
- [ ] Backend keep-alive is deployed to Render (Track A.3)
- [ ] RevenueCat sandbox products are configured (Sprint 12)
- [ ] `EXPO_PUBLIC_REVENUECAT_API_KEY` is set as EAS secret

### F.3 — EAS secrets checklist

Verify these EAS secrets are set before building:

```bash
eas secret:list
```

Required secrets:
| Secret name | Value source |
|-------------|-------------|
| `EXPO_PUBLIC_REVENUECAT_API_KEY` | RevenueCat dashboard → iOS app → API key |
| `EXPO_PUBLIC_POSTHOG_API_KEY` | PostHog project settings (already set) |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project settings |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase project settings |

If any are missing: `eas secret:create --name SECRET_NAME --value "value"`

```
F.1-F.3: EAS build — v1.1.0 production build submitted to TestFlight
```

---

## File Summary

### New files to create

```
docs-and-notes/app-store-metadata.md       (Track D — App Store copy, keywords, privacy answers)
__tests__/services/coach-persistence.test.ts  (Track B.1 — 6 tests)
__tests__/services/lesson-reflections.test.ts (Track B.2 — 4 tests)
```

### Files to modify

```
app/index.tsx                          (A.2 — cold-start session fix)
app/(tabs)/coach.tsx                   (B.1 — load/save message history)
src/services/storage.ts                (B.1 + B.2 — new storage helpers)
src/types/index.ts                     (B.1 + B.2 — CoachMessage, LessonReflection types)
app/paywall.tsx                        (C.1 — analytics events + source param)
src/context/SubscriptionContext.tsx    (C.2 — subscription lifecycle events)
src/hooks/useFeatureGate.ts            (C.3 — gate impression events)
app.json                               (D.4 — version 1.1.0, userInterfaceStyle: automatic)
app/(tabs)/learn.tsx                   (E.1 — empty state if needed)
app/(tabs)/progress.tsx                (E.1 — "add first weight" CTA)
app/(tabs)/coach.tsx                   (E.1 — welcome message on first open)
app/(tabs)/index.tsx                   (E.1 — empty state for no-weight)
Settings screen                        (E.2 — subscription row)
backend/server.js                      (A.3 — /health route + keep-alive ping)
```

---

## Verification Checklist (run before submitting build)

### Functional gates
- [ ] Free user: Week 5+ lessons show lock icon — tapping opens paywall
- [ ] Free user: Photo meal logging shows lock icon on camera button
- [ ] Free user: 10th coach message shows soft upgrade prompt (not hard block)
- [ ] Premium user: all gates absent, all content accessible
- [ ] Paywall: opens from all 3 gate points (learn, meal, coach)
- [ ] Paywall: purchase flow runs without crash (RevenueCat sandbox)
- [ ] Paywall: restore purchases updates subscription status

### Persistence
- [ ] Coach messages survive app restart
- [ ] Lesson reflections survive app restart
- [ ] Coach "New conversation" clears history correctly

### Demo flow (founder's phone walkthrough)
- [ ] Cold open → home (signed in) — no sign-in flash
- [ ] Onboarding: all 5 steps work on a fresh account
- [ ] Home: personalised greeting, rhythm timeline, lesson card all visible
- [ ] Learn: Week 1 lesson opens, diagrams render, reflection saves
- [ ] Eat: plate builder, food search, restaurant mode all open
- [ ] Coach: sends a message, gets a response, history visible after restart
- [ ] Progress: consistency calendar, stability scores visible
- [ ] Community: thread list loads, can create thread, can reply
- [ ] Settings: email shown, dark mode toggle works, subscription row correct
- [ ] Paywall: opens, shows pricing, close button works

### Technical
- [ ] `npx tsc --noEmit` — zero errors
- [ ] `npx jest --no-coverage` — all tests passing (~760+)
- [ ] No PHI in PostHog events (grep audit complete)
- [ ] Backend `/health` endpoint responds
- [ ] EAS secrets all present

---

## After This Task

Update `CLAUDE.md`:
- Mark Sprint 13 tasks complete in "What's Built (Phase 6)"
- Test count: ~749 → ~760+
- Version: 1.1.0
- Add TestFlight build number once EAS completes

The app is then **investor-demo-ready** and **App Store submission-ready**.

Next decisions (not build tasks):
- Legal: BAA with Anthropic for HIPAA-compliant coach API (C3 in risk register)
- Marketing: App Store landing page at returnmethod.app
- Operations: RevenueCat sandbox → production product IDs before public launch
- Growth: App Store Optimisation (A/B test icon, subtitle, screenshots after 30 days live)
