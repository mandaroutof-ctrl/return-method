> **STATUS: COMPLETE — HISTORICAL**
> Revenue + polish sprint completed. Superseded by BUILD-PROMPT-SPRINT12.md and BUILD-PROMPT-SPRINT13.md (both also complete).
> See HANDOFF-PROMPT.md for current state.

# ReturnMethod — Prototype Final: Revenue + Polish + App Store

> Paste this entire file into a new Claude Code chat.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first. Do not start building until you have read it.

---

## Ground Truth

| Item | Value |
|------|-------|
| Tests | 737 / 36 suites ✅ |
| TypeScript | Zero errors ✅ |
| TestFlight | v1.0.1 Build 13 (EAS remote — appVersionSource: remote) |
| Auth | Supabase Auth — email + Apple Sign-In (Client ID: com.returnmethod.app) |
| Community | Live — app/community/, src/services/community.ts |
| Backend | https://returnmethod-api.onrender.com (Render free tier — 50s cold start) |
| Next version | 1.1.0 (bump in app.json before final build) |

### Codebase anchors

| What | Where |
|------|-------|
| Supabase client | src/services/supabase.ts |
| Auth context | src/context/AuthContext.tsx → useAuth() |
| Secure storage | src/services/secure-storage.ts (MMKV + SecureStore) |
| Type system | src/types/index.ts |
| Theme | useTheme() from src/theme/ThemeContext.tsx |
| Screen layout | src/components/ui/ScreenLayout |
| Analytics | src/services/analytics.ts (PostHog) |
| Test mock pattern | __tests__/services/user-auth.test.ts |

---

## Goal

Build everything needed for a complete investor-demo-ready prototype and App Store submission in one session. This covers two tracks:

- **Revenue layer** — RevenueCat paywall, subscription context, feature gates
- **Prototype polish** — Coach persistence, lesson reflections, Render keep-alive, empty states, analytics, metadata, build

Work through tasks **in order**. Do not skip ahead. Run verification after each numbered task.

---

## Critical Design Rules

1. **TDD-first** — write the failing test file before writing any service function.
2. **TypeScript strict** — zero `any` types. Run `npx tsc --noEmit` after each task.
3. **No dark patterns** — paywall has no countdown timers, no urgency copy, no "your trial ends soon." Clean, honest, calm.
4. **No shame language** — no "you've used up your free messages" framing. Use: "Upgrade for unlimited conversations."
5. **HIPAA** — zero PHI in analytics events. Subscription status is NOT PHI (safe in AsyncStorage).
6. **Coach history** — must use `src/services/secure-storage.ts` (MMKV), not raw AsyncStorage.
7. **ES modules only** — import/export, never require().
8. **Empathy UX** — design for an overwhelmed user. Every gate must feel additive, never punishing.
9. **Core features stay free forever** — Coach basic access, crisis detection, all empathy content: never gated.

---

## Free vs Premium Split

| Feature | Free | Premium |
|---------|:----:|:-------:|
| Weeks 1–4 lessons (28 lessons) | ✅ | ✅ |
| Weeks 5–12 lessons (56 lessons) | ❌ | ✅ |
| Basic meal logging (no photo) | ✅ | ✅ |
| Photo meal logging | ❌ | ✅ |
| AI Coach (10 messages/day) | ✅ | ✅ |
| AI Coach (unlimited) | ❌ | ✅ |
| Community access | ✅ | ✅ |
| Progress + weight tracking | ✅ | ✅ |
| HealthKit / Health Connect sync | ❌ | ✅ |
| Pattern recognition + insights | ❌ | ✅ |
| Women's cycle tracking | ❌ | ✅ |
| Crisis detection | ✅ | ✅ |

---

## TRACK A — Revenue Foundation

### 12.1 — RevenueCat install + purchases service

**Install:**
```bash
npx expo install react-native-purchases
```

Add to `app.json` plugins array:
```json
["react-native-purchases", {}]
```

Add to `.env` (and EAS secrets — see 13.6):
```
EXPO_PUBLIC_REVENUECAT_API_KEY=your_key_here
```

**New file: `src/services/purchases.ts`**

```ts
export async function initPurchases(): Promise<void>
// Configure RevenueCat with EXPO_PUBLIC_REVENUECAT_API_KEY
// Call once on app startup after auth resolves

export async function getSubscriptionStatus(): Promise<SubscriptionStatus>
// Returns { isPremium, entitlement, expiresAt? }

export async function getOfferings(): Promise<PurchasesOffering | null>
// Returns the default offering from RevenueCat

export async function purchasePackage(pkg: PurchasesPackage): Promise<PurchaseResult>
// Attempts purchase. Returns { success, cancelled, error? }
// cancelled: true when user dismisses the App Store sheet

export async function restorePurchases(): Promise<SubscriptionStatus>
// Restores prior purchases via App Store receipt

export async function identifyUser(userId: string): Promise<void>
// Associates RevenueCat with Supabase user ID (call after sign-in)
```

**Add to `src/types/index.ts`:**
```ts
export interface SubscriptionStatus {
  isPremium: boolean;
  entitlement: 'free' | 'premium';
  expiresAt?: string; // ISO date
}

export interface PurchaseResult {
  success: boolean;
  cancelled: boolean;
  error?: string;
}

export type PremiumFeature =
  | 'lessons_extended'
  | 'photo_meal_logging'
  | 'coach_unlimited'
  | 'healthkit_sync'
  | 'pattern_insights'
  | 'cycle_tracking';
```

**Commit after 12.1:**
```
12.1: RevenueCat install — purchases service, types, app.json plugin
```

---

### 12.2 — Subscription context

**New file: `src/context/SubscriptionContext.tsx`**

```ts
interface SubscriptionContextValue {
  isPremium: boolean;
  status: SubscriptionStatus;
  loading: boolean;
  refresh: () => Promise<void>;
}

export function SubscriptionProvider({ children }: { children: ReactNode })
// Calls getSubscriptionStatus() on mount
// Re-checks on AppState change to 'active' (catches App Store sheet dismissal)
// Provides context value to children

export function useSubscription(): SubscriptionContextValue
```

Add `<SubscriptionProvider>` to `app/_layout.tsx` inside `<AuthProvider>`, wrapping the Stack.

**Commit after 12.2:**
```
12.2: SubscriptionContext — provider, useSubscription hook, layout integration
```

---

### 12.3 — Feature gate hook

**New file: `src/hooks/useFeatureGate.ts`**

```ts
export function useFeatureGate(feature: PremiumFeature): {
  allowed: boolean;
  showPaywall: (source: string) => void;
}
// allowed: true when isPremium OR feature is not gated
// showPaywall: navigates to /paywall?source=<source>
// source param is passed through for PostHog analytics
```

**Apply gates (minimal — do not over-engineer):**

1. `app/(tabs)/learn.tsx` — wrap Week 5+ lesson cards:
   - Show a lock icon overlay on locked lesson cards
   - Tapping a locked card calls `showPaywall('learn_tab')`
   - Week check: `lesson.week >= 5`

2. `app/eat/meal-logger.tsx` — photo picker button:
   - Replace camera button with lock icon when not premium
   - Tapping lock calls `showPaywall('meal_photo')`

3. `app/(tabs)/coach.tsx` — daily message cap:
   - Track count in AsyncStorage key `coach_msg_count_<YYYY-MM-DD>`
   - Reset automatically when date changes
   - At count === 10, show soft inline card (NOT a hard block):
     ```
     "You've had a great conversation today.
      Upgrade for unlimited coaching."
     [Upgrade]  [Maybe later]
     ```
   - "Maybe later" dismisses the card. Coach input remains enabled.
   - Source for paywall: `'coach_cap'`

**Commit after 12.3:**
```
12.3: Feature gates — useFeatureGate hook, learn/meal/coach gate points
```

---

### 12.4 — Paywall screen

**New file: `app/paywall.tsx`**

Layout (top to bottom):
```
[✕ close button — top right]

ReturnMethod Premium
[Brand gradient header — reuse existing gradient from tokens.ts]

Benefit rows (4):
  ✓  All 12 weeks of lessons
  ✓  Unlimited AI coaching
  ✓  Photo meal logging
  ✓  Health data sync

Pricing cards (side by side or stacked):
  [Monthly — £9.99/month]
  [Annual — £59.99/year   ★ BEST VALUE]

[Subscribe button — loading state while purchase in progress]
[Restore purchases — text link below button]

Fine print:
"Cancel any time in App Store Settings. Prices in GBP."
```

Design rules:
- Use existing brand gradient from `tokens.ts` for header
- Monthly/Annual: highlight Annual with `BEST VALUE` badge in terracotta
- Subscribe button: show `ActivityIndicator` while purchase in progress
- On purchase error: show inline error text below button (NOT an Alert)
- On success: dismiss paywall modal, call `subscription.refresh()`
- No countdown timers. No "Limited time offer." No urgency language.

Navigation: `app/paywall.tsx` is a modal. Add to `app/_layout.tsx` Stack as a modal presentation.

Accept `?source=<string>` query param — pass to PostHog event in 13.5.

**Commit after 12.4:**
```
12.4: Paywall screen — pricing cards, purchase flow, restore, modal navigation
```

---

### 12.5 — Revenue tests

**New file: `__tests__/services/purchases.test.ts`**

Mock:
```ts
jest.mock('react-native-purchases', () => ({
  Purchases: {
    configure: jest.fn(),
    getCustomerInfo: jest.fn().mockResolvedValue({
      entitlements: { active: {} }
    }),
    getCurrentOfferingAsync: jest.fn(),
    purchasePackage: jest.fn(),
    restorePurchases: jest.fn(),
    logIn: jest.fn(),
  },
}));
```

Write these tests (minimum 12):
```
getSubscriptionStatus
  ✓ returns isPremium: false when no active entitlement
  ✓ returns isPremium: true when premium entitlement is active
  ✓ returns expiresAt when entitlement has expiration date
  ✓ returns entitlement: 'free' when not premium
  ✓ returns entitlement: 'premium' when active

purchasePackage
  ✓ returns { success: true } on successful purchase
  ✓ returns { cancelled: true } when user cancels
  ✓ returns { error: string } when purchase fails

restorePurchases
  ✓ returns updated status with isPremium: true after restore
  ✓ returns isPremium: false if no restorable purchases

identifyUser
  ✓ calls Purchases.logIn with correct userId

initPurchases
  ✓ calls Purchases.configure with REVENUECAT_API_KEY

useFeatureGate (add to __tests__/hooks/useFeatureGate.test.ts)
  ✓ returns allowed: true for any feature when isPremium: true
  ✓ returns allowed: false for gated features when isPremium: false
```

**Commit after 12.5:**
```
12.5: Revenue tests — 14 tests, purchases service + useFeatureGate hook
```

---

## TRACK B — Prototype Polish

### 13.1 — Coach conversation persistence

Coach conversations currently reset on every app open. Fix this.

**Modify: `src/services/coach.ts`**

Add two exported functions:
```ts
export async function loadConversationHistory(): Promise<Message[]>
// Read from SecureStore key 'coach_history'
// Returns [] if nothing stored
// Trim to last 100 messages if over limit

export async function saveConversationHistory(messages: Message[]): Promise<void>
// Write to SecureStore key 'coach_history'
// Store only last 100 messages (slice from end)
// Call this after every new message pair (user + assistant)
```

**Modify: `app/(tabs)/coach.tsx`**

- On mount: call `loadConversationHistory()` and set as initial messages state
- After each assistant response: call `saveConversationHistory(messages)`
- Add a "Clear history" button in the coach header (small, secondary style)
  - On press: show confirmation ("Clear conversation history?") → clear SecureStore key → reset messages to []

Use `src/services/secure-storage.ts` for all storage — not raw AsyncStorage.

**New tests: `__tests__/services/coach-persistence.test.ts`**
```
loadConversationHistory
  ✓ returns empty array when no history stored
  ✓ returns stored messages when history exists
  ✓ trims to 100 messages when over limit

saveConversationHistory
  ✓ saves messages to SecureStore
  ✓ only saves last 100 messages when array exceeds limit
```

**Commit after 13.1:**
```
13.1: Coach persistence — encrypted history (100-msg cap), clear history button
```

---

### 13.2 — Lesson reflection persistence

Lesson reflections currently vanish on navigation. Fix this.

**Modify: `src/services/storage.ts`** — add:
```ts
export async function saveLessonReflection(lessonId: string, text: string): Promise<void>
// Key: lesson_reflection_<lessonId>

export async function loadLessonReflection(lessonId: string): Promise<string>
// Returns '' if nothing stored
```

**Modify the lesson viewer component** (find it under `app/` or `src/components/` — read the codebase first):
- On reflection text field change: debounce 800ms → call `saveLessonReflection`
- On lesson viewer mount: call `loadLessonReflection` → set as initial text value
- No explicit "Save" button needed — auto-save is the UX

**Commit after 13.2:**
```
13.2: Lesson reflection persistence — debounced auto-save per lessonId
```

---

### 13.3 — Render keep-alive + cold-start flash fix

**Problem 1 — Render 50s cold start:** The free-tier backend sleeps after inactivity. First coach message in a demo takes 50s. Unacceptable.

**Fix: Add keep-alive ping in `src/services/coach.ts`**
```ts
export async function pingBackend(): Promise<void>
// GET ${EXPO_PUBLIC_API_URL}/health
// Call this on app foreground (AppState → active)
// Swallow all errors silently — this is fire-and-forget
// Do NOT show any UI for this
```

Add `/health` endpoint to `backend/server.js`:
```js
app.get('/health', (req, res) => res.json({ ok: true }));
```

Call `pingBackend()` in `app/_layout.tsx` inside an AppState listener:
```ts
AppState.addEventListener('change', state => {
  if (state === 'active') pingBackend();
});
```

Also call once on initial mount so the backend is warm by the time the user opens Coach.

**Problem 2 — Cold-start screen flash:** `app/index.tsx` shows a white flash before the branded splash while checking Supabase session.

**Fix in `app/index.tsx`:**
- Set `backgroundColor` on the root View to match `tokens.ts` background color (`#F7F6F2`)
- Ensure the loading state renders the branded splash logo, not a blank screen
- Check the current implementation first — read the file before editing

**Commit after 13.3:**
```
13.3: Keep-alive ping + cold-start flash fix — backend stays warm for demo
```

---

### 13.4 — Empty states + settings subscription row

**Empty states — add to all 5 tabs:**

Each tab needs a graceful empty state for first-time users (no data yet). Read each tab file first, then add:

| Tab | Empty state trigger | Message |
|-----|--------------------|---------| 
| Home (index.tsx) | No meals logged today | "Your day starts here. Log your first meal when you're ready." |
| Learn (learn.tsx) | (always has content — skip) | — |
| Eat (eat.tsx) | No meals logged | "Nothing logged yet. Tap + to add your first meal." |
| Coach (coach.tsx) | No messages | "Ask me anything about your method, meals, or how you're feeling." |
| Progress (progress.tsx) | No weight entries | "Log your first weight to start tracking your progress." |

Design: use the existing `Card` component. Muted, warm, no pressure language.

**Settings subscription row:**

Find `app/(tabs)/progress.tsx` or wherever Settings lives (read the codebase — it may be in a settings modal or sheet). Add a subscription status row:

```
Premium                    [Active ✓]   ← if premium
Free Plan         [Upgrade →]           ← if free (tapping opens paywall with source: 'settings')
```

Place it in the Account section, below the signed-in email.

**Commit after 13.4:**
```
13.4: Empty states on all tabs, subscription status row in settings
```

---

### 13.5 — PostHog paywall analytics

**Modify: `src/services/analytics.ts`**

Add these events (zero PHI in any property):

```ts
// User sees the paywall
trackEvent('paywall_viewed', { source: string })
// source: 'learn_tab' | 'meal_photo' | 'coach_cap' | 'settings' | string

// User taps a pricing plan
trackEvent('paywall_plan_selected', { plan: 'monthly' | 'annual' })

// Purchase flow starts (user taps Subscribe)
trackEvent('purchase_started', { plan: 'monthly' | 'annual' })

// Purchase completed successfully
trackEvent('purchase_completed', { plan: 'monthly' | 'annual' })

// User cancelled the App Store sheet
trackEvent('purchase_cancelled', { plan: 'monthly' | 'annual' })

// Purchase failed with error
trackEvent('purchase_failed', { plan: 'monthly' | 'annual', error_code: string })

// User tapped Restore Purchases
trackEvent('purchase_restored', { restored: boolean })

// User dismissed paywall without purchasing
trackEvent('paywall_dismissed', { source: string })

// Feature gate was shown (impression)
trackEvent('gate_impression', { feature: PremiumFeature, source: string })
```

Wire these into `app/paywall.tsx` and `src/hooks/useFeatureGate.ts` at the appropriate call sites.

**Commit after 13.5:**
```
13.5: Paywall analytics — full funnel events in PostHog, gate impressions
```

---

### 13.6 — App Store metadata + version bump + EAS build

#### App Store metadata

Create `docs-and-notes/app-store-metadata.md` with the following sections filled in:

**App Name (30 chars max):** ReturnMethod: Healthy Weight

**Subtitle (30 chars max):** Eat well. Return at next meal.

**Description (4000 chars — write the full text):**
Structure:
- Opening hook (2 sentences): what the app does, for whom
- The method (3 bullet points): When, What, How Much
- Key features (5-6 bullets): AI coach, 84 lessons, meal logging, community, progress tracking
- Who it's for (1 paragraph): busy people, postpartum, shift workers — anyone who wants a calm approach
- Closing CTA

**Keywords (100 chars — comma-separated, no spaces after commas):**
```
weight,healthy eating,meal plan,nutrition,habit,coach,CBT,mindful eating,UK diet,wellness
```

**Privacy questionnaire answers** (fill these in):
- Does the app collect data? Yes
- Data types: Name/contact info (no), Health/fitness (yes — weight), Financial info (no), Location (no), Identifiers (yes — user ID), Usage data (yes — analytics)
- Is data linked to identity? Yes (weight to user account)
- Is data used for tracking? No

**Support URL:** https://returnmethod.app/support
**Marketing URL:** https://returnmethod.app
**Privacy Policy URL:** https://returnmethod.app/privacy

#### Version bump

In `app.json`:
```json
"version": "1.1.0"
```
(EAS ignores `buildNumber` — it auto-increments remotely. Only `version` needs updating.)

#### EAS secrets checklist

Before running the build, verify these EAS secrets are set:
```bash
eas secret:list
```

Required secrets:
```
ANTHROPIC_API_KEY          ← backend API key
EXPO_PUBLIC_POSTHOG_API_KEY ← analytics
EXPO_PUBLIC_API_URL        ← https://returnmethod-api.onrender.com
EXPO_PUBLIC_REVENUECAT_API_KEY ← from RevenueCat dashboard (new — add this)
```

Set missing secrets:
```bash
eas secret:create --scope project --name EXPO_PUBLIC_REVENUECAT_API_KEY --value your_key
```

#### Build + submit

```bash
# Build for App Store (production profile)
eas build --platform ios --profile production

# After build completes — submit to TestFlight
eas submit --platform ios --latest
```

After TestFlight processing (~10 min): install on iPhone, do the full demo walkthrough below.

**Commit after 13.6:**
```
13.6: v1.1.0 — app store metadata, version bump, EAS secrets documented
```

---

## Verification Checklist

Run after every task. Run ALL of these before the final build.

### Code quality
```bash
npx jest --no-coverage       # all tests passing (target: ~760+)
npx tsc --noEmit             # zero TypeScript errors
```

### Revenue layer
- [ ] Free user: Week 5+ lessons show lock icon
- [ ] Free user: tapping locked lesson opens paywall
- [ ] Free user: photo picker shows lock icon in meal logger
- [ ] Free user: coach shows soft upgrade card at message 10 (not a hard block)
- [ ] Free user: coach input remains active after soft cap
- [ ] Premium user: no locks visible anywhere
- [ ] Paywall opens from all 3 gate points (learn, meal photo, coach cap)
- [ ] Paywall: no countdown timers, no urgency language
- [ ] Purchase flow: loading state on button during purchase
- [ ] Purchase flow: error shown inline (not in Alert) on failure
- [ ] Purchase success: paywall dismisses, subscription status updates
- [ ] Restore purchases: works, updates subscription status
- [ ] Settings: subscription row shows correct state (Free / Premium)

### Persistence
- [ ] Close app, reopen: coach history is restored
- [ ] Clear history: confirmation shown, history cleared, messages reset
- [ ] Write a lesson reflection, close app, reopen: reflection is restored

### Performance
- [ ] Cold start: no white flash (branded background shown immediately)
- [ ] Coach: first message after app foreground does NOT take 50s (keep-alive working)

### Empty states
- [ ] Home tab: empty state shown before first meal log
- [ ] Eat tab: empty state shown with no meals
- [ ] Coach tab: empty state shown with no messages
- [ ] Progress tab: empty state shown with no weight entries

### Analytics
- [ ] Open paywall → PostHog receives `paywall_viewed` with correct `source`
- [ ] Select a plan → `paywall_plan_selected`
- [ ] Complete purchase → `paywall_completed`
- [ ] Dismiss paywall → `paywall_dismissed`
- [ ] Trigger a gate → `gate_impression` with `feature` + `source`

### Demo walkthrough (do this on physical iPhone)
1. Fresh install → onboarding → home screen (no white flash)
2. Learn tab → tap Week 5 lesson → paywall opens → dismiss
3. Eat tab → meal logger → tap photo button → paywall opens → dismiss
4. Coach tab → send 10 messages → soft upgrade card appears → tap "Maybe later" → can still type
5. Coach tab → close app → reopen → history is restored
6. Paywall → select Annual → subscribe (use sandbox account) → locks disappear
7. Settings → Premium badge shows

---

## After This Task

1. **Take App Store screenshots** (required before submission):
   - iPhone 6.7" (iPhone 15 Pro Max): 5 screenshots minimum
   - Screens to capture: Home, Learn, Coach, Paywall, Progress
   - Use the Simulator or a physical device at that size

2. **Submit to App Store review:**
   - App Store Connect → select build → add to review queue
   - Privacy questionnaire: use answers from docs-and-notes/app-store-metadata.md
   - Category: Health & Fitness
   - Age rating: 4+
   - Review notes: "App uses RevenueCat for subscription management. Test account credentials: [add sandbox credentials]"

3. **Update CLAUDE.md:**
   - Mark Sprint 12 + Sprint 13 complete in "What's Built"
   - Update test count (737 → ~760+)
   - Update version to 1.1.0
   - Update "Active build prompt" to BUILD-PROMPT-PROTOTYPE-FINAL.md

4. **Update ROADMAP.md:**
   - Sprint 12: 100% ✅
   - Sprint 13: 100% ✅
   - Overall Phase 6: 100% ✅

The app is then prototype-complete and App Store submission-ready.
