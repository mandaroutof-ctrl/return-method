> **STATUS: COMPLETE — HISTORICAL**
> All audit fixes delivered. See HANDOFF-PROMPT.md for current state.

# ReturnMethod — Audit Fix Sprint

> Paste this entire prompt into a new Claude Code chat.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first for full project reference.

---

## Ground Truth (as of 2026-03-31)

| Item | Value |
|------|-------|
| Tests | 737 / 36 suites ✅ |
| TypeScript | Zero errors ✅ |
| TestFlight | v1.0.1 Build 13 live |
| Sprint 11 | Complete — Community MVP |
| Sprint 12 | Revenue Foundation — not yet started |
| Last audit | Full codebase scan 2026-03-31 — 8 issues found |

### Codebase anchors

| What | Where |
|------|-------|
| Type system | `src/types/index.ts` |
| Theme | `useTheme()` from `src/theme/ThemeContext.tsx` |
| Secure storage | `src/services/secure-storage.ts` |
| Coach service | `src/services/coach.ts` |
| Community service | `src/services/community.ts` |
| Content sharing | `src/services/content-sharing.ts` |
| Error boundary | `src/components/ErrorBoundary.tsx` |
| Dark mode pattern | `createStyles(colors)` from `useTheme()` — see any migrated screen |

---

## Goal

Fix all 8 issues found in the 2026-03-31 full audit. Two are critical (ship blockers), two are medium, four are low. Also complete the dark mode component migration (7 components remaining). No new features. Clean up and close gaps only.

**TDD-first throughout.** Write failing tests before touching implementation where tests apply. Run `npx jest --no-coverage` and `npx tsc --noEmit` after each sub-task.

---

## CRITICAL FIXES

---

### A.1 — Content-Sharing: Add Weeks 9–12 Lessons

**File:** `src/services/content-sharing.ts`

**Problem:** `allLessons` only includes weeks 1–8. Week 9–12 files exist (`src/data/lessons/week9.ts` through `week12.ts`) but are never imported. 28 lessons are silently excluded from all sharing functions.

**Fix:**

Add these 4 imports after the existing week imports (lines 11–18):
```ts
import { week9Lessons } from '../data/lessons/week9';
import { week10Lessons } from '../data/lessons/week10';
import { week11Lessons } from '../data/lessons/week11';
import { week12Lessons } from '../data/lessons/week12';
```

Extend `allLessons` (around line 67–75):
```ts
const allLessons: MicroLesson[] = [
  ...week1Lessons,
  ...week2Lessons,
  ...week3Lessons,
  ...week4Lessons,
  ...week5Lessons,
  ...week6Lessons,
  ...week7Lessons,
  ...week8Lessons,
  ...week9Lessons,   // ADD
  ...week10Lessons,  // ADD
  ...week11Lessons,  // ADD
  ...week12Lessons,  // ADD
];
```

**Tests to write** (`__tests__/services/content-sharing.test.ts` — add to existing suite):
```
allLessons coverage
  ✓ allLessons includes at least one lesson from week 9
  ✓ allLessons includes at least one lesson from week 10
  ✓ allLessons includes at least one lesson from week 11
  ✓ allLessons includes at least one lesson from week 12
  ✓ allLessons total count equals 84 (all weeks 1-12)
```

### Commit after A.1
```
audit: add weeks 9-12 to content-sharing allLessons (28 lessons were missing)
```

---

### A.2 — Certificate Pinning: Document the Re-Pin Process

**File:** `src/services/coach.ts:123-124`

**Problem:** `PINNED_PUBKEY_SHA256` is `'PLACEHOLDER_UPDATE_BEFORE_PRODUCTION_RELEASE'`. Certificate pinning is non-functional.

**Context:** This requires the actual SHA-256 hash of the production server's public key (returnmethod-api.onrender.com). The code already contains the full re-pin procedure as a comment above the constant.

**Fix:** Follow the documented re-pin steps in the comments above line 123 to extract the real hash and replace the placeholder. The steps are:

```bash
# 1. Extract the cert hash from the live backend
openssl s_client -connect returnmethod-api.onrender.com:443 \
  -servername returnmethod-api.onrender.com < /dev/null 2>/dev/null \
  | openssl x509 -pubkey -noout \
  | openssl pkey -pubin -outform DER \
  | openssl dgst -sha256 -binary \
  | base64

# 2. Replace the PINNED_PUBKEY_SHA256 value with the output
```

If the backend is not yet live or the cert is not stable (Render free tier rotates certs), add a `// TODO: re-pin before App Store submission` comment and leave as placeholder with a clear note. Do NOT remove the pinning infrastructure.

**No tests needed for this sub-task.** Cert pinning is tested by pinnedFetch() tests already in the suite.

### Commit after A.2
```
audit: update cert pinning hash (or document rotation policy if on Render free tier)
```

---

## MEDIUM FIXES

---

### B.1 — Secure Storage: Gate console.warn Behind __DEV__

**File:** `src/services/secure-storage.ts`

**Problem:** `console.warn('[SecureStorage] Native modules unavailable...')` fires in all environments, disclosing that PHI is unencrypted in fallback mode.

**Fix:** Wrap the warn in a `__DEV__` guard:
```ts
if (__DEV__) {
  console.warn(
    '[SecureStorage] Native modules unavailable (Expo Go?). ' +
    'Using unencrypted AsyncStorage fallback. ' +
    'Build a custom dev client for encrypted storage.'
  );
}
```

No new tests needed. Existing secure-storage tests cover the fallback path.

### Commit after B.1
```
audit: gate SecureStorage fallback console.warn behind __DEV__
```

---

### B.2 — ErrorBoundary: Remove console.error Stack Trace

**File:** `src/components/ErrorBoundary.tsx`

**Problem:** `console.error('ErrorBoundary caught:', error, info.componentStack)` exposes full stack traces to console in production.

**Fix:** Replace the raw `console.error` with a `__DEV__`-gated log. In production, errors should be silently captured (or sent to a future crash reporter), never logged to console:
```ts
if (__DEV__) {
  console.error('ErrorBoundary caught:', error, info.componentStack);
}
// Production: add Sentry/crash reporter call here when integrated
```

No new tests needed.

### Commit after B.2
```
audit: gate ErrorBoundary console.error behind __DEV__
```

---

## LOW / QUALITY FIXES

---

### C.1 — Community Service: Replace Record<string, unknown> Casts

**File:** `src/services/community.ts`

**Problem:** Multiple `Record<string, unknown>` casts are used where properly typed interfaces should be used. This weakens the type system around Supabase response handling.

**Fix:** For each location using `Record<string, unknown>`:
1. Read the actual Supabase table shape (from the SQL schema in `BUILD-PROMPT-SPRINT11.md` or `BUILD-PROMPT-COMMUNITY.md`)
2. Define a local `DbRow` interface or use the Supabase generated types pattern
3. Replace the casts with typed interfaces

Example pattern to follow:
```ts
// Before
const users = row['community_users'] as Record<string, unknown> | null;

// After
interface CommunityUserRow {
  id: string;
  display_name: string;
  created_at: string;
}
const users = row['community_users'] as CommunityUserRow | null;
```

No new tests needed (existing community tests cover this logic).

### Commit after C.1
```
audit: replace Record<string, unknown> casts with typed interfaces in community.ts
```

---

### C.2 — Coach Service: Preserve Error Telemetry in Catch Blocks

**File:** `src/services/coach.ts`

**Problem:** Both `getCoachResponse()` and `streamCoachResponse()` use catch-all `catch { ... }` that silently swallow all API errors and fall back to offline responses. This makes production debugging impossible.

**Fix:** Log the error (gated behind `__DEV__` for console, always log to audit trail) before falling back:
```ts
} catch (error) {
  if (__DEV__) {
    console.error('[Coach] API error, using offline fallback:', error);
  }
  // Fall back to offline response as before
  return offlineFallbackResponse();
}
```

Do not change the fallback behaviour. Only add visibility into why the fallback was triggered.

No new tests needed.

### Commit after C.2
```
audit: log coach API errors before offline fallback (dev-only, no PHI)
```

---

### C.3 — Coach Service: Add Explicit Return Types to Async Functions

**File:** `src/services/coach.ts` (and any other services with inferred async return types)

**Problem:** Some async functions rely on TypeScript's inferred return types rather than explicit annotations. This is a minor type hygiene issue.

**Fix:** Add explicit `: Promise<ReturnType>` annotations to any async function in the coach service that is missing them. Do not change implementations, only add type annotations.

Run `npx tsc --noEmit` to verify zero errors before and after.

### Commit after C.3
```
audit: add explicit return type annotations to coach service async functions
```

---

### C.4 — Secure Storage: Add Init Assertion Guard

**File:** `src/services/secure-storage.ts`

**Problem:** `secureSetItem()` and `secureGetItem()` throw if called before `initSecureStorage()` — but there is no startup assertion to catch this early. A missing init call fails silently until the first read/write.

**Fix:** Add a dev-time assertion in the top of `secureSetItem` and `secureGetItem`:
```ts
if (!_storage) {
  if (__DEV__) {
    throw new Error(
      '[SecureStorage] Not initialised. Call initSecureStorage() at app startup before using secure storage.'
    );
  }
  return; // fail silently in production rather than crash
}
```

Check if this guard already exists — if so, just ensure the `__DEV__` message is descriptive.

No new tests needed.

### Commit after C.4
```
audit: improve SecureStorage init guard with descriptive dev-time error
```

---

## DARK MODE: Complete Remaining Component Migration

**7 components have NOT been migrated to the dynamic colour system.** All other screens and components use `useTheme()` + `createStyles(colors)`. These 7 are the last remaining static imports.

### Migration pattern (follow exactly — same as all other migrated components)

```ts
// BEFORE (static — DO NOT USE)
import { colors } from '../../theme/tokens';

// AFTER (dynamic — correct pattern)
import { useTheme } from '../../theme/ThemeContext';

export function MyComponent() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  // ...
}

function createStyles(colors: AppColors) {
  return StyleSheet.create({
    container: { backgroundColor: colors.background },
    // ...
  });
}
```

### D.1 — `src/components/ui/ProgressRing.tsx`
Migrate to `useTheme()`. Likely uses a hardcoded ring colour and track colour. Replace with `colors.primary` / `colors.border` or equivalent tokens.

### D.2 — `src/components/diagrams/DiagramRenderer.tsx`
Migrate to `useTheme()`. This is the container that renders diagram nodes — likely has a background and border colour.

### D.3 — `src/components/diagrams/DiagramNode.tsx`
Migrate to `useTheme()`. Node background, text, and border colours.

### D.4 — `src/components/diagrams/DiagramArrow.tsx`
Migrate to `useTheme()`. Arrow/line stroke colour.

### D.5 — `src/components/ui/PlateSection.tsx`
Migrate to `useTheme()`. Section background and label colour.

### D.6 — `src/components/ui/RhythmBlock.tsx`
Migrate to `useTheme()`. Block background, text, and time label colours.

### D.7 — `src/components/ErrorBoundary.tsx`
Migrate to `useTheme()`. Error screen background and text colours. (This is also the file from B.2 — do both fixes in one pass.)

### Tests to write after dark mode migration

Add to `__tests__/theme/theme-context.test.ts` or create `__tests__/components/dark-mode-components.test.ts`:
```
Dark mode — migrated components
  ✓ ProgressRing renders without error in light mode
  ✓ ProgressRing renders without error in dark mode
  ✓ DiagramRenderer renders without error in light mode
  ✓ DiagramRenderer renders without error in dark mode
  ✓ PlateSection renders without error in light mode
  ✓ PlateSection renders without error in dark mode
  ✓ RhythmBlock renders without error in light mode
  ✓ RhythmBlock renders without error in dark mode
```

### Commit after all dark mode migrations
```
audit: complete dark mode migration — ProgressRing, DiagramRenderer, DiagramNode, DiagramArrow, PlateSection, RhythmBlock, ErrorBoundary
```

---

## File Summary

### Files to modify
```
src/services/content-sharing.ts        (A.1 — add weeks 9-12)
src/services/coach.ts                  (A.2 — cert hash; C.2 — error logging; C.3 — return types)
src/services/secure-storage.ts         (B.1 — __DEV__ warn; C.4 — init guard)
src/services/community.ts              (C.1 — typed interfaces)
src/components/ErrorBoundary.tsx       (B.2 — __DEV__ console.error; D.7 — dark mode)
src/components/ui/ProgressRing.tsx     (D.1 — dark mode)
src/components/ui/PlateSection.tsx     (D.5 — dark mode)
src/components/ui/RhythmBlock.tsx      (D.6 — dark mode)
src/components/diagrams/DiagramRenderer.tsx  (D.2 — dark mode)
src/components/diagrams/DiagramNode.tsx      (D.3 — dark mode)
src/components/diagrams/DiagramArrow.tsx     (D.4 — dark mode)
```

### New test additions
```
__tests__/services/content-sharing.test.ts   (add 5 lesson coverage tests)
__tests__/components/dark-mode-components.test.ts  (8 render tests)
```

---

## Execution Order

Run sub-tasks in this order (each is independent, but ordered by priority):

1. A.1 — Content sharing weeks 9–12 (5 min, high value)
2. B.1 — SecureStorage console.warn guard (2 min)
3. B.2 + D.7 — ErrorBoundary console.error + dark mode (same file, do together)
4. D.1–D.6 — Remaining dark mode components
5. C.1 — Community typed interfaces
6. C.2 — Coach error telemetry
7. C.3 — Coach return types
8. C.4 — SecureStorage init guard
9. A.2 — Cert pinning hash (run the openssl command, update or document)

---

## Verification After All Sub-Tasks

```bash
npx jest --no-coverage      # all tests passing (expect ~750+ with new tests)
npx tsc --noEmit            # zero errors
```

Final checklist:
- [ ] `allLessons` in content-sharing.ts contains 84 lessons
- [ ] `PINNED_PUBKEY_SHA256` is either a real hash or has a clear TODO for App Store submission
- [ ] No `console.warn` or `console.error` fire in production builds (only behind `__DEV__`)
- [ ] No `Record<string, unknown>` casts in community.ts
- [ ] All 7 dark mode components use `useTheme()` — zero static `colors` imports remaining
- [ ] Dark/light mode toggle in Settings still works after migration

---

## After This Task

Update `CLAUDE.md`:
- Add audit fix items to "What's Built (Phase 6)"
- Update test count
- Note dark mode migration is 100% complete

Then proceed to **BUILD-PROMPT-SPRINT12.md** — Revenue Foundation (RevenueCat, paywall, feature gates).
