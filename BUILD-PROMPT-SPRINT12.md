> **STATUS: COMPLETE — 2026-04-02**
> RevenueCat, paywall, feature gates, 13 tests. Next: BUILD-PROMPT-SPRINT13.md (also complete).

# ReturnMethod — Sprint 12: Revenue Foundation

> Paste this entire prompt into a new Claude Code chat.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first for full project reference.

---

## Ground Truth (as of 2026-03-23)

| Item | Value |
|------|-------|
| Tests | 737 / 36 suites ✅ |
| TypeScript | Zero errors ✅ |
| Last commit | HealthKit crash fix — all 4 native calls wrapped in try/catch |
| Auth | Supabase Auth live — Apple Sign-In configured (Client ID = `com.returnmethod.app`) |
| Community | Live — app/community/, src/services/community.ts |
| TestFlight | v1.0.1 Build 13 (EAS remote — Build 12 = Community MVP, Build 13 = HealthKit fix) |

### Codebase anchors

| What | Where |
|------|-------|
| Supabase client | `src/services/supabase.ts` |
| Auth context | `src/context/AuthContext.tsx` → `useAuth()` |
| Type system | `src/types/index.ts` |
| Theme | `useTheme()` from `src/theme/ThemeContext.tsx` |
| Screen layout | `src/components/ui/ScreenLayout` |
| Test mock pattern | `__tests__/services/user-auth.test.ts` |

---

## Goal

Implement the Revenue Foundation — the paywall, feature gating, and subscription management layer. This is Sprint 12 (the first revenue sprint).

**Use RevenueCat** as the subscription platform. It handles App Store / Google Play billing, receipt validation, and entitlement management. The app gates premium features behind an entitlement.

---

## Critical Design Rules

1. **No paywalling core coping features** — the Coach tab (basic access), crisis detection, and all empathy-first content remain free forever.
2. **Free tier is genuinely useful** — first 4 weeks of lessons, basic meal logging, and community access stay free.
3. **Premium gates are additive** — premium unlocks more, not removes less.
4. **No dark patterns** — no countdown timers, no "your free trial ends soon" pressure in UI. Clean, honest upgrade prompt.
5. **TDD-first** — write failing tests before each service function.
6. **HIPAA note** — subscription status is not PHI. Safe to store in AsyncStorage / RevenueCat SDK.

---

## Free vs Premium Feature Split

| Feature | Free | Premium |
|---------|------|---------|
| Weeks 1–4 lessons (28 lessons) | ✅ | ✅ |
| Weeks 5–12 lessons (56 lessons) | ❌ | ✅ |
| All 4 decision flows | ✅ | ✅ |
| Basic meal logging (no photo) | ✅ | ✅ |
| Photo meal logging | ❌ | ✅ |
| AI Coach (10 messages/day) | ✅ | ✅ |
| AI Coach (unlimited) | ❌ | ✅ |
| Community access | ✅ | ✅ |
| Progress + weight tracking | ✅ | ✅ |
| HealthKit / Health Connect sync | ❌ | ✅ |
| Pattern recognition + insights | ❌ | ✅ |
| Women's cycle tracking | ❌ | ✅ |

---

## 12.1 — RevenueCat Setup

### Install

```bash
npx expo install react-native-purchases
```

Add to `app.json` plugins:
```json
["react-native-purchases", {}]
```

### Entitlements (configure in RevenueCat dashboard)

- `premium` — the single entitlement for all premium features
- Offerings: `default` with one package: `$9.99/month` or `$59.99/year`
- Product IDs: `com.returnmethod.premium.monthly`, `com.returnmethod.premium.yearly`

### Service: `src/services/purchases.ts` (new file)

```ts
export async function initPurchases(): Promise<void>
// Configure RevenueCat with EXPO_PUBLIC_REVENUECAT_API_KEY
// Call on app startup (after auth is resolved)

export async function getSubscriptionStatus(): Promise<SubscriptionStatus>
// Returns { isPremium, entitlement, expiresAt? }

export async function getOfferings(): Promise<PurchasesOffering | null>
// Returns the default offering

export async function purchasePackage(pkg: PurchasesPackage): Promise<PurchaseResult>
// Attempts a purchase. Returns { success, cancelled, error? }

export async function restorePurchases(): Promise<SubscriptionStatus>
// Restores prior purchases

export async function identifyUser(userId: string): Promise<void>
// Associates RevenueCat with Supabase user ID
```

### Types — add to `src/types/index.ts`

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
```

### Commit after 12.1
```
12.1: RevenueCat setup — react-native-purchases, purchases service, types
```

---

## 12.2 — Subscription Context

### `src/context/SubscriptionContext.tsx` (new file)

```ts
export const SubscriptionContext = createContext<SubscriptionContextValue>({...});

export function SubscriptionProvider({ children }: { children: ReactNode })
// Wraps the app. Calls getSubscriptionStatus() on mount.
// Re-checks on app foreground (AppState change).
// Provides: { isPremium, status, loading, refresh }

export function useSubscription(): SubscriptionContextValue
```

Add `<SubscriptionProvider>` inside `app/_layout.tsx`, wrapping the stack (after `AuthProvider`).

### Commit after 12.2
```
12.2: SubscriptionContext — provider + useSubscription() hook
```

---

## 12.3 — Feature Gates

### `src/hooks/useFeatureGate.ts` (new file)

```ts
export function useFeatureGate(feature: PremiumFeature): {
  allowed: boolean;
  showPaywall: () => void;
}
```

Where `PremiumFeature` is a union type:
```ts
export type PremiumFeature =
  | 'lessons_extended'    // Weeks 5-12
  | 'photo_meal_logging'  // Photo capture in meal logger
  | 'coach_unlimited'     // Unlimited coach messages
  | 'healthkit_sync'      // HealthKit / Health Connect
  | 'pattern_insights'    // Pattern recognition + insights
  | 'cycle_tracking';     // Women's cycle module
```

`showPaywall()` navigates to `/paywall`.

### Apply gates (minimal — do not over-engineer)

1. **Learn tab** — wrap Week 5+ lesson cards with `useFeatureGate('lessons_extended')`. Show a lock icon on locked lessons. Tapping a locked lesson calls `showPaywall()`.
2. **Meal logger** — wrap the photo picker button with `useFeatureGate('photo_meal_logging')`. Show a lock icon instead of the camera button if not premium.
3. **Coach tab** — track daily message count in AsyncStorage. If free tier and count ≥ 10, show a soft upgrade prompt (not a hard block): "You've had a good conversation today. Upgrade for unlimited."

### Commit after 12.3
```
12.3: Feature gates — useFeatureGate hook, learn/meal/coach gate points
```

---

## 12.4 — Paywall Screen

### `app/paywall.tsx` (new file)

Layout:
```
[✕ close]
ReturnMethod Premium
─────────────────
Benefit row ×4:
  ✓ All 12 weeks of lessons
  ✓ Unlimited AI coach conversations
  ✓ Photo meal logging
  ✓ Health data sync

Pricing cards:
  [Monthly — £9.99/month]
  [Annual — £59.99/year   BEST VALUE]

[Start free trial / Subscribe]
[Restore purchases]

Fine print: "Cancel any time in App Store settings."
```

Design:
- Calm, clean — no countdown timers, no urgency copy
- Use brand gradient header
- Monthly/Annual toggle — highlight annual with `BEST VALUE` badge
- Loading state on purchase button
- Error state (inline, not alert) for failed purchases
- On success → dismiss paywall, refresh subscription status

### Commit after 12.4
```
12.4: Paywall screen — pricing cards, purchase flow, restore
```

---

## 12.5 — Tests

**File: `__tests__/services/purchases.test.ts`** (new)

Mock `react-native-purchases`:
```ts
jest.mock('react-native-purchases', () => ({
  Purchases: {
    configure: jest.fn(),
    getCustomerInfo: jest.fn(),
    getCurrentOfferingAsync: jest.fn(),
    purchasePackage: jest.fn(),
    restorePurchases: jest.fn(),
    logIn: jest.fn(),
  },
}));
```

**Tests to write (aim for ≥12 tests):**
```
getSubscriptionStatus
  ✓ returns isPremium: false when no active entitlement
  ✓ returns isPremium: true when premium entitlement active
  ✓ returns expiresAt when entitlement has expiration

purchasePackage
  ✓ returns success: true on successful purchase
  ✓ returns cancelled: true when user cancels
  ✓ returns error when purchase fails

restorePurchases
  ✓ returns updated subscription status after restore
  ✓ returns isPremium: false if no restorable purchases

identifyUser
  ✓ calls Purchases.logIn with correct userId

initPurchases
  ✓ calls Purchases.configure with API key

useFeatureGate (hook tests)
  ✓ returns allowed: true for premium features when isPremium
  ✓ returns allowed: false for gated features when not premium
```

### Commit after 12.5
```
12.5: Purchases tests — 12+ tests, subscription status + purchase flow
```

---

## File Summary

### New files to create
```
src/services/purchases.ts
src/context/SubscriptionContext.tsx
src/hooks/useFeatureGate.ts
app/paywall.tsx
__tests__/services/purchases.test.ts
```

### Files to modify
```
src/types/index.ts                    (SubscriptionStatus, PurchaseResult, PremiumFeature)
app/_layout.tsx                       (add SubscriptionProvider)
app/(tabs)/learn.tsx                  (gate Week 5+ lessons)
app/eat/meal-logger.tsx               (gate photo picker)
app/(tabs)/coach.tsx                  (soft upgrade prompt at 10 messages)
app.json                              (react-native-purchases plugin)
```

---

## Verification After Each Sub-Task

```bash
npx jest --no-coverage                # all passing
npx tsc --noEmit                      # zero errors
```

Final check:
- [ ] Free user cannot access Week 5+ lessons (lock icon shown)
- [ ] Free user cannot use photo meal logging (lock icon on camera button)
- [ ] Free user gets soft upgrade prompt at 10 coach messages
- [ ] Paywall opens from all gate points
- [ ] Purchase flow works (test with RevenueCat sandbox)
- [ ] Restore purchases updates subscription status
- [ ] Premium user has no restrictions

---

## After This Task

Update `CLAUDE.md`:
- Mark Revenue Foundation tasks complete in "What's Built (Phase 6)"
- Test count: 737 → ~749 (estimate)

The next sprint (Sprint 13) is **Growth & Analytics** — PostHog paywall events, referral link, App Store metadata review.
Create `BUILD-PROMPT-SPRINT13.md` once this is done.
