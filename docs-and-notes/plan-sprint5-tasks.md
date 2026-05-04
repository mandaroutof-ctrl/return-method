> **HISTORICAL — Sprint 5 is complete.**
> JITAI framework, notification infrastructure, EMA/insights UI all delivered. See CLAUDE.md "What's Built" for details.

# Sprint 5 — Tasks 6.10e, 6.11a, 6.11b, 6.11c, 6.11d

## Context
ReturnMethod Sprint 5 builds the intelligence layer (JITAI framework). Tasks 6.10a-d and 6.10f are complete (EMA types, storage, collection service, pattern recognition, insights engine, 90 tests). The remaining 5 tasks add UI for EMA/insights, notification infrastructure, JITAI delivery engine, notification content/settings, and notification tests. Currently 485 tests, 20 suites, all passing.

---

## Build Order

```
Phase 1: 6.10e  EMA UI + Insights Display (no external deps)
Phase 2: 6.11a  Notification Infrastructure (install expo-notifications)
Phase 3: 6.11b  JITAI Delivery Engine (depends on 6.11a)
Phase 4: 6.11c  Notification Content + Settings UI (depends on 6.11a/b)
Phase 5: 6.11d  Notification Tests (depends on all above)
```

---

## Phase 1: 6.10e — EMA UI + Insights Display

### New Files
| File | Purpose |
|------|---------|
| `src/components/EMAPromptCard.tsx` | EMA check-in card (sliders, context chips, dismiss) |
| `src/components/InsightCard.tsx` | "Pattern spotted" expandable insight card |
| `src/components/BaselineProgress.tsx` | "Learning your patterns — Day X/21" text note |

### EMAPromptCard Design
- Follows `ProfilePromptCard` pattern from `app/(tabs)/index.tsx:544-577`
- Card variant="brand", Badge "QUICK CHECK-IN"
- **Discrete tap buttons (1-10)** for mood/hunger/energy/stress — not sliders (no slider dep in project)
- Context chips: multi-select row of EMAContextTag values (same Pressable pill style as existing promptOption)
- Craving toggle: single chip for "Craving right now?" + optional trigger picker
- "Not now" dismiss at bottom (same as promptSkip pattern)
- FadeIn + SlideInDown animation, respects useReducedMotion()

### InsightCard Design
- Card variant="default" with `borderLeftWidth: 3, borderLeftColor: colors.accent` (matches "TRY THIS TODAY" style)
- Badge "PATTERN SPOTTED" variant="accent"
- Observation text: initially truncated, tap to expand
- Close/dismiss button top-right
- Calm presentation: no urgency, no red/green

### BaselineProgress Design
- Pure text: "Learning your patterns — Day X/21"
- typography.body.sizes.sm, colors.textTertiary
- Only visible when `!isBaselineComplete(profile)`

### Home Screen Changes (`app/(tabs)/index.tsx`)
- Add state: `emaPrompt`, `todayEMAResponses`, `currentInsight`, `baselineDaysRemaining`, `showBaseline`
- Extend `loadData()` to fetch EMA schedule, today's responses, insights via `Promise.all`
- Call `getCurrentEMAPrompt()` to determine if card should show
- Call `getUnshownInsights()` + `markInsightShown()` for insight card
- **Render order in content area:** Daily Anchor → EMA Prompt → Baseline Progress → Insight Card → Profile Prompt → Weekly Check-in → Analytics → rest
- EMA submit handler: creates EMAResponse, calls `saveEMAResponse()`, clears prompt

### Settings Screen Changes (`app/settings.tsx`)
- Add "Check-ins" section after "Preferences"
- SegmentedControl for EMA frequency (3x/5x per day)
- Load from `getEMASchedule()`, save via `saveEMASchedule()`

---

## Phase 2: 6.11a — Notification Infrastructure

### Install
```bash
npx expo install expo-notifications
```

### Config Changes
- `app.json`: Add `"expo-notifications"` to plugins array
- `jest.setup.js`: Add `expo-notifications` mock

### New Types (`src/types/index.ts`)
```typescript
type NotificationCategory = 'pattern_alert' | 'meal_reminder' | 'evening_reflection' | 'morning_briefing';

interface NotificationPreferences {
  enabled: boolean;
  quietHoursStart: string;  // HH:MM (default "22:00")
  quietHoursEnd: string;    // HH:MM (default "07:00")
  categoryToggles: Record<NotificationCategory, boolean>;
  frequencyCap: number;     // max per day (default 2)
}

interface NotificationLogEntry {
  id: string;
  category: NotificationCategory;
  title: string;
  sentAt: string;
  tappedAt?: string;
  patternId?: string;
}
```

### Storage Additions (`src/services/storage.ts`)
- Keys: `NOTIFICATION_PREFS`, `NOTIFICATION_LOG`, `JITAI_DECAY`
- Functions: `getNotificationPrefs()`, `saveNotificationPrefs()`, `getNotificationLog()`, `appendNotificationLog()`
- All non-PHI → AsyncStorage

### New Service (`src/services/notifications.ts`)
- `requestNotificationPermissions()` — iOS provisional → explicit, Android auto/request
- `getNotificationPermissionStatus()` — current status
- `setupAndroidChannels()` — 3 channels: "Pattern Insights", "Meal Reminders", "Daily Briefing"
- `scheduleLocalNotification(title, body, trigger, category)` — schedule with correct channel
- `cancelScheduledNotifications(category?)` — cancel all or by category
- `getScheduledNotifications()` — list scheduled
- `getDefaultNotificationPrefs()` — defaults (enabled: false, opt-in)

---

## Phase 3: 6.11b — JITAI Delivery Engine

### New Service (`src/services/jitai-scheduler.ts`)
- Consumes `VulnerabilityWindow[]` from `getVulnerabilityWindows()` in pattern-recognition.ts
- **Pre-emptive scheduling**: 15min before each vulnerability window startHour
- **Frequency cap**: max 2/day, min 2-hour gap, prioritize by confidence
- **Quiet hours**: no notifications during quiet hours
- **Decay logic**: `PatternExposure` tracking per pattern — 3 consecutive ignores → suppress 14 days, re-surface if confidence +0.15
- `rescheduleAllNotifications(patterns, windows, profile, prefs)` — main entry point
- `shouldSuppressPattern(exposure, currentConfidence, now)` — decay check
- `scheduleMorningBriefing(profile, yesterdayLog, prefs)` — wake+15min summary

### Storage Addition (`src/services/storage.ts`)
- `getJITAIDecayState()` / `saveJITAIDecayState()` — non-PHI, AsyncStorage

---

## Phase 4: 6.11c — Notification Content + Settings UI

### New Data File (`src/data/notification-templates.ts`)
- `PRESCRIPTIVE_WORDS` array exported for test validation: `['should', 'must', "don't", 'stop', 'avoid', 'try', 'need to']`
- `getPatternAlertTemplate(patternType, context)` — curiosity-framed per BehaviorPatternType
- `getMorningBriefingTemplate(profile, yesterdayLog)` — "[name], yesterday: [points] points..."
- `getEveningReflectionTemplate()` — "How did today feel? Quick check-in inside."
- **PHI safety**: Generic descriptors only ("your Mondays", "around 4 PM"), never specific mood/stress values

### Settings Screen Additions (`app/settings.tsx`)
- "Notifications" section with:
  - Master toggle (triggers permission request on enable)
  - Category toggles: Pattern Insights, Morning Briefing, Evening Reflection
  - Quiet hours display (preset options via picker to avoid new dependency)
  - "Preview Notification" button (fires immediate test notification)
- All prefs load from / save to `getNotificationPrefs()` / `saveNotificationPrefs()`
- Master toggle on/off triggers `rescheduleAllNotifications()` / `cancelScheduledNotifications()`

---

## Phase 5: 6.11d — Notification Tests

### New Test Files (Target: 30+ tests across 3 suites)

| File | Tests | Coverage |
|------|:-----:|----------|
| `__tests__/services/notifications.test.ts` | ~10 | Permission handling, schedule/cancel, Android channels |
| `__tests__/services/jitai-scheduler.test.ts` | ~15 | Window→timing, frequency cap (2/day, 2h gap), quiet hours, decay logic (3 ignores→suppress, confidence resurface), morning briefing |
| `__tests__/data/notification-templates.test.ts` | ~10 | All 6 pattern types have templates, zero prescriptive words in ALL template outputs, morning briefing format, evening reflection |

### Test Strategy
- Mock `expo-notifications` via jest.setup.js mock
- Mock storage functions for isolation
- Export `shouldSuppressPattern`, `isInQuietHours` etc. for unit testing
- Prescriptive word validation: iterate all template outputs against PRESCRIPTIVE_WORDS blocklist

---

## Key Decisions
1. **Discrete tap buttons, not sliders** for EMA — no slider dependency, faster for quick check-ins
2. **Notifications opt-in by default** — empathy-centered UX, no surprise interruptions
3. **Notification content never contains PHI** — uses generic descriptors only
4. **JITAI decay state is non-PHI** — stored in AsyncStorage, not encrypted MMKV
5. **Quiet hours picker uses preset options** — avoids adding DateTimePicker dependency
6. **No new dependencies** beyond expo-notifications

## Files Modified/Created Summary

| Action | File |
|--------|------|
| Create | `src/components/EMAPromptCard.tsx` |
| Create | `src/components/InsightCard.tsx` |
| Create | `src/components/BaselineProgress.tsx` |
| Create | `src/services/notifications.ts` |
| Create | `src/services/jitai-scheduler.ts` |
| Create | `src/data/notification-templates.ts` |
| Create | `__tests__/services/notifications.test.ts` |
| Create | `__tests__/services/jitai-scheduler.test.ts` |
| Create | `__tests__/data/notification-templates.test.ts` |
| Modify | `app/(tabs)/index.tsx` — EMA prompt + insight + baseline cards |
| Modify | `app/settings.tsx` — EMA frequency + notification settings |
| Modify | `src/types/index.ts` — notification types |
| Modify | `src/services/storage.ts` — notification/decay storage keys + CRUD |
| Modify | `jest.setup.js` — expo-notifications mock |
| Modify | `app.json` — expo-notifications plugin |

## Verification
After each phase:
```bash
npx tsc --noEmit          # TypeScript compiles clean
npx jest                   # All tests pass (target: 515+ total)
```
Final: full suite should be 515+ tests, 23 suites, all passing.
