> **STATUS: COMPLETE**
> Photo meal logging, Week 9–12 lessons, gradient token cleanup, rhythm timeline fix. Next: BUILD-PROMPT-SPRINT11.md (also complete).

# ReturnMethod — Sprint 10 Build Prompt (P3 Closeout)

> Paste this entire prompt into a new Claude Code chat to continue building.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first for full project reference (tech stack, code standards, empathy UX rules, HIPAA requirements).

---

## Ground Truth (as of 2026-03-21)

| Item | Value |
|------|-------|
| Version | v1.0.1 |
| Build | 6 (TestFlight live) |
| Tests | 677 / 34 suites ✅ |
| TypeScript | Zero errors ✅ |
| Last commit | `0a21711` — 6B.4 + 6E.5: Active calories + Coach history search |

### Recent Sprint 9 completions
- P3.1 Water tracking, P3.2 Veg tracking, P3.3 Steps from HealthKit
- P3.4 Day 2 timing prompt (collectTimingField, inline card on Home)
- 6B.4 Active calories from HealthKit (iOS + Android + stub, Progress + Home display)
- 6E.5 Coach search / history overlay (search icon → full-screen filtered ScrollView)

---

## What to Build — 4 Remaining P3 Items

All 4 are from the UX audit priority table. P0/P1/P2 are fully closed.

---

### Task 1 — Decision Flow Unique Icons (XS ~30min)

**Why:** All 4 decision flows render the same generic `chevronRight` icon in the grid on the Learn tab. Each flow has a distinct emotional context — unique icons make them scannable at a glance and reduce "which one is which" friction.

**Current state:**
- `src/data/flows/decision-flows.ts` — 4 flows, no `icon` field
- `src/types/index.ts` — `DecisionFlow` type has no `icon` field
- `app/(tabs)/learn.tsx` — flow grid renders `<Icon name="chevronRight" />` for all flows
- Available icons in `IconName` union: `return`, `restaurant`, `flame`, `heart`, `calendar`, `compass`, `target`, `star`, `clock`, `trending`, `shield`, `book`, `play`, `activity`

**4 flows and their assigned icons:**
| Flow ID | Title | Trigger | Icon to assign |
|---------|-------|---------|----------------|
| `flow_slipped` | I Slipped | You went off structure | `return` |
| `flow_eating_out` | Eating Out Tonight | Restaurant or social dinner planned | `restaurant` |
| `flow_hungry` | Really Hungry Right Now | Hunger feels urgent or overwhelming | `flame` |
| `flow_fell_off` | Off Track for Days | Haven't followed structure for multiple days | `heart` |

**What to build:**
1. Add `icon: IconName` to the `DecisionFlow` interface in `src/types/index.ts`
2. Add `icon` field to each of the 4 flow objects in `src/data/flows/decision-flows.ts`
3. In `app/(tabs)/learn.tsx`, replace the `<Icon name="chevronRight" />` in the flow grid with:
   - A left-side icon badge: `<Icon name={flow.icon} size={20} color={colors.accent} />` in a small rounded container (32×32, `backgroundColor: colors.accentLight`, `borderRadius: 8`)
   - Keep the `<Icon name="chevronRight" />` on the right side (unchanged)
   - Update `styles.flowContent` to `flexDirection: 'row', alignItems: 'center', gap: spacing.md`

**Files:** `src/types/index.ts`, `src/data/flows/decision-flows.ts`, `app/(tabs)/learn.tsx`
**Tests:** None required (pure data + UI)

---

### Task 2 — Rhythm Timeline Proportional Scale (XS ~45min)

**Why:** The rhythm timeline in the "YOUR RHYTHM" collapsible card on Home shows 3 time blocks (Morning, First Meal, Dinner) as equal-width `flex: 1` columns. In reality these windows are very unequal — the morning fasting window may be 4 hours, the eating window 9 hours. Equal widths are visually misleading and imperceptible as a rhythm tool.

**Current state:**
- `app/(tabs)/index.tsx` — `TimeBlock` component, `timeline` / `timelineConnector` styles
- `TimeBlock` uses `flex: 1` (equal width for all 3 blocks)
- `timelineConnector` has fixed `width: 20`
- Profile has `wakeTime`, `firstMealTime`, `dinnerCutoffTime`, `sleepTime` (all HH:MM strings)

**What to build:**
Replace the static 3-column layout with a proportional flex layout:

1. In the rhythm JSX block (inside `isRhythmExpanded`), compute proportional flex weights from the user's actual times:
```ts
// Parse HH:MM → total minutes from midnight
function toMins(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}
const wakeMins = toMins(profile?.wakeTime || '07:00');
const firstMealMins = toMins(profile?.firstMealTime || '11:00');
const dinnerMins = toMins(profile?.dinnerCutoffTime || '20:00');
const sleepMins = toMins(profile?.sleepTime || '23:00');

const morningDuration = Math.max(firstMealMins - wakeMins, 30);     // fasting window
const eatingDuration = Math.max(dinnerMins - firstMealMins, 30);    // eating window
const eveningDuration = Math.max(sleepMins - dinnerMins, 30);       // wind-down
```

2. Pass `flex={morningDuration}` / `flex={eatingDuration}` / `flex={eveningDuration}` as props to `TimeBlock` (add optional `flex?: number` prop, default 1)

3. Remove the fixed `timelineConnector` views — proportional flex naturally represents the time gaps without separate connectors. Replace connector styles with a hairline `borderTopWidth: 1, borderTopColor: colors.border` on the timeline row itself.

4. Add a small time label row below each block: `<Text style={styles.timeDetail}>{profile?.firstMealTime}</Text>` (already present — keep unchanged).

5. Ensure the minimum flex value is 30 so no block collapses to invisible when times are very close.

**Files:** `app/(tabs)/index.tsx` (TimeBlock component + rhythm JSX + styles)
**Tests:** None required (pure UI computation)

---

### Task 3 — Hardcoded Gradient Colors → Tokens (S ~1h)

**Why:** The Home screen and GradientActionCards use hardcoded hex values that don't respond to dark mode or future palette changes. All gradients should reference `gradients` tokens from `src/theme/tokens.ts`.

**Current hardcoded locations in `app/(tabs)/index.tsx`:**

| Line | Current | Action |
|------|---------|--------|
| ~399 | `['#0F4F42', '#1A6B5A', '#E2F0EC', colors.background]` | Use `[...gradients.headerBrand, colors.background]` |
| ~789 | `gradientColors={['#0F4F42', '#1A6B5A', '#2A8F76']}` | Use `gradients.brandDeep` |
| ~790 | `glowColor="#1A6B5A"` | Use `colors.brand` |
| ~797 | `gradientColors={['#3D5A96', '#5B7DB8', '#7B9DD8']}` | Use new `gradients.secondaryDeep` token |
| ~798 | `glowColor="#5B7DB8"` | Use `colors.secondary` |
| ~805 | `gradientColors={['#C67040', '#E08A52', '#E9A574']}` | Use new `gradients.warmDeep` token |
| ~806 | `glowColor="#E08A52"` | Use `colors.accent` |

**Also check these files for hardcoded gradient hex values:**
- `app/(tabs)/coach.tsx` — header LinearGradient uses `colors.secondaryLight` / `colors.background` (already token-based, no change needed)
- `app/(tabs)/learn.tsx` — check for any hardcoded gradient colors
- `app/(tabs)/progress.tsx` — check for any hardcoded gradient colors
- `src/components/ui/GradientActionCard.tsx` — this component accepts `gradientColors: string[]` and `glowColor: string` as props; the prop types don't need changing, but the call sites in `index.tsx` do

**New tokens to add to `src/theme/tokens.ts` `gradients` object:**
```ts
// Secondary (dusty blue) — for Build Plate card
secondaryDeep: ['#3D5A96', '#5B7DB8', '#7B9DD8'] as const,

// Warm deep — terracotta for I Slipped card (richer than warmSoft)
warmDeep: ['#C67040', '#E08A52', '#E9A574'] as const,
```

Note: `gradients.brandDeep` already exists as `['#0F4F42', '#1A6B5A', '#3D8B7A']` — use it for the "Log Meal" card but note the 3rd stop differs from the hardcoded `#2A8F76`. Either:
- Update `brandDeep` to `['#0F4F42', '#1A6B5A', '#2A8F76']`, OR
- Add a new `brandCard: ['#0F4F42', '#1A6B5A', '#2A8F76'] as const` token

Choose whichever preserves visual fidelity — check if `brandDeep` is used elsewhere before modifying it.

**Import `gradients` in `app/(tabs)/index.tsx`:**
```ts
import { spacing, typography, borderRadius, shadows, gradients } from '../../src/theme/tokens';
```

**Files:** `src/theme/tokens.ts`, `app/(tabs)/index.tsx`
**Tests:** None required

---

### Task 4 — Photo Meal Logging (M ~2-3h)

**Why:** Photo logging is a 2026 market baseline expectation. Users often find it easier to photograph a plate than fill in protein/carb fields. The photo does not need AI analysis — it's purely a visual log attached to a meal entry for personal reference.

**Package required — install first:**
```bash
npx expo install expo-image-picker
```

Then add to `app.json` (inside `expo.plugins`):
```json
[
  "expo-image-picker",
  {
    "photosPermission": "ReturnMethod accesses your photos to attach meal images to your log.",
    "cameraPermission": "ReturnMethod uses your camera to photograph meals."
  }
]
```

**Type changes (`src/types/index.ts`):**
Add `photoUri?: string` to `MealEntry`:
```ts
export interface MealEntry {
  // ... existing fields ...
  photoUri?: string;   // Local URI from expo-image-picker (not uploaded, stays on device)
}
```

**Service: `src/services/photo-meal.ts` (new file):**
```ts
import * as ImagePicker from 'expo-image-picker';

export async function requestPhotoPermissions(): Promise<boolean> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  return status === 'granted';
}

export async function pickMealPhotoFromCamera(): Promise<string | null> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') return null;
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.7,
  });
  if (result.canceled) return null;
  return result.assets[0].uri;
}

export async function pickMealPhotoFromLibrary(): Promise<string | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') return null;
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.7,
  });
  if (result.canceled) return null;
  return result.assets[0].uri;
}
```

**HIPAA note:** Photo URIs are local file paths — they are PHI (visual record of food intake). They are stored in `MealEntry.photoUri` which lives in `DailyLog` which is already encrypted via MMKV in `secure-storage`. No additional encryption required. Do NOT send photo URIs to analytics or console.log.

**UI changes — `app/eat/meal-logger.tsx`:**

1. Add `mealPhotoUri` state (`useState<string | null>(null)`)
2. Add a photo attachment row in the meal form (below the existing fields, above the Save button):
   - If no photo: show a `Pressable` row with camera icon + "Add photo (optional)" label → opens an `ActionSheet`-style inline choice: "Take photo" / "Choose from library" (implement as two `Pressable` items shown inline, no modal — empathy rule: no blocking modals for optional features)
   - If photo selected: show a 80×80 thumbnail using `<Image source={{ uri: mealPhotoUri }} />` with an `×` dismiss button (44×44 hitSlop) to clear it
3. When saving the meal, include `photoUri: mealPhotoUri ?? undefined` in the `MealEntry` object

**UI changes — meal history display:**
Find wherever `MealEntry` items are rendered in a list (check `app/eat/meal-logger.tsx` or `app/(tabs)/index.tsx` meal history). If a `MealEntry` has `photoUri`, show a small 48×48 thumbnail to the left of the meal row. Use `expo-image`'s `<Image>` component (already installed) for display.

**Empathy rules for photo logging:**
- Label: "Add photo (optional)" — never imply it's required
- No "food photo" language — use "meal photo" or just "photo"
- The × to remove must always be visible when a photo is selected (44pt minimum)
- No AI analysis, no calorie extraction from photo — this is purely visual
- Never show the photo to the coach (no PHI in API calls)

**Files:** `package.json` (expo install), `app.json`, `src/types/index.ts`, `src/services/photo-meal.ts` (new), `app/eat/meal-logger.tsx`
**Tests:** Test `photo-meal.ts` service functions (mock `expo-image-picker`). No UI tests required.

---

## Development Rules

1. **TDD-first:** write failing test before implementation (except pure UI tasks — Tasks 1, 2, 3 are UI-only)
2. **Empathy-first UX:** optional features must feel optional — never imply photos are required
3. **HIPAA-ready:** photo URIs are PHI — already encrypted in DailyLog/MMKV, never log to console
4. **TypeScript strict:** zero `any`, run `npx tsc --noEmit` after each task
5. **Commit after each verified task** — do not batch all 4 into one commit
6. **Account:** use mr.mandartalele@gmail.com for this project (NOT mertgulen98@gmail.com)
7. **Touch target rule:** 44×44pt minimum on all interactive elements
8. **No shame language:** optional → "Add photo", never "You haven't added a photo"
9. **Do tasks in order:** 1 → 2 → 3 → 4 (easiest to hardest, validate tsc between each)

## Suggested Commit Messages

```
Task 1: Decision flow unique icons — return, restaurant, flame, heart per flow
Task 2: Rhythm timeline proportional scale — flex weights from actual HH:MM times
Task 3: Gradient colors → tokens — secondaryDeep + warmDeep added, headerBrand/brandDeep/glowColors used
Task 4: Photo meal logging — expo-image-picker, MealEntry.photoUri, camera + library picker
```

---

## After All 4 Tasks

Run final checks:
```bash
npx tsc --noEmit        # Must be zero errors
npx jest --passWithNoTests  # Must pass
```

Update `CLAUDE.md` "What's Built" to reflect all 4 tasks complete.
Update the sprint status to Sprint 10 complete.
