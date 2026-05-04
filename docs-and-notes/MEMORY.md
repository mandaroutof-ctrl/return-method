# ReturnMethod — Persistent Memory

## Project Overview
- Behavioral weight management app (React Native + Expo SDK 55 + TypeScript)
- Brand: "ReturnMethod" — core philosophy: "Return at the next meal"
- UK-first launch, then UAE → USA
- NOT a diet app — it's a behavioral operating system

## Key Architecture
- File-based routing: expo-router (tabs + modals)
- Storage: AsyncStorage (non-PHI) + MMKV/SecureStore (PHI — via secure-storage.ts)
- AI Coach: Claude API via Express backend proxy (backend/server.js)
- Health data: HealthKit (iOS) + Health Connect (Android) — integrated
- 84 lessons across 12 weeks, 4 decision flows, 12 craving redirects
- Community: Supabase tables + src/services/community.ts + app/community/
- Coach tab has Coach|Community SegmentedControl toggle
- Barcode scanner: app/eat/barcode-scanner.tsx (expo-camera, EAN/UPC/Code128)
- Food search merges user-created foods (MMKV) + 344 UK local foods
- Open Food Facts API: src/services/food-api.ts (lookupBarcode, offline-safe)

## Best Practices Installed (March 2026)
- See `.claude/skills/` for domain-specific knowledge:
  - `hipaa-compliance/` — HIPAA checklist, PHI classification, technical safeguards
  - `healthkit-integration/` — HealthKit + Health Connect setup, unified service pattern
  - `empathy-ux/` — Empathy-centred UX framework, banned/required patterns, content language
  - `tdd-workflow/` — TDD cycle, test conventions, priority order, user-foods mock pattern
- See `.claude/agents/security-reviewer.md` — HIPAA + security code review agent
- See `.claude/settings.json` — permissions, hooks, TypeScript check reminders

## Critical Rules
1. TDD-first: write failing test before implementation
2. Empathy-first UX: design for overwhelmed users
3. HIPAA-ready: encrypt PHI, audit log, no PHI in logs/analytics
4. No shame language: see empathy-ux skill for word replacements
5. Verify work: tests, screenshots, type checks before committing

## Development Roadmap
- Full roadmap at ROADMAP.md
- Sprint 13 complete (2026-04-02): Investor Demo Readiness — cold-start fix, keep-alive, analytics, App Store metadata
- Sprint 17 complete (2026-04-02): Food Database + Barcode — OFF API, barcode scanner, user-created foods
- Phase 7 next: BUILD-PROMPT-PHASE7.md (Sprint 14 = Plateau Intelligence + Weekly Report)
- Tests: 887 / 50 suites — all passing, zero TS errors
- TestFlight: v1.0.1 Build 13 (new build needed for Sprint 13/17 changes)

## Authentication Pattern (Sprint 13 Fix)
- `app/index.tsx` awaits `useAuth().loading === false` before any routing
- Pattern: `const { session, loading } = useAuth(); if (loading) return <SplashLoader />;`
- This prevents sign-in flash on cold open with valid session
- Do NOT navigate before `loading` resolves

## Backend Keep-Alive Pattern (Sprint 13)
- `backend/server.js` self-pings `/health` every 14 min in production
- Uses `process.env.RENDER_EXTERNAL_URL` (auto-set by Render) — no new secrets
- Silent catch — no console noise in production
- Prevents Render free-tier cold starts during demo

## User-Foods Mock Pattern (Sprint 17)
- When adding tests for any service that imports `food-database.ts`, `coach.ts`, or `FoodSearch`:
  - These transitively import `user-foods.ts` → `secure-storage.ts` → MMKV native module
  - Add this mock to prevent native module init errors:
  ```js
  jest.mock('../../src/services/user-foods', () => ({
    getUserFoods: () => [],
    userFoodToFoodItem: (f) => f,
  }));
  ```
- Files that already have this mock: food-database.test.ts, coach.test.ts, coach-crisis.test.ts, FoodSearch.test.tsx

## Persisted Features (COMPLETE — do not report as bugs)
- Coach conversations ARE persisted (encrypted MMKV via secure-storage.ts)
- Lesson reflections ARE saved (AsyncStorage, per-lesson key, debounced 800ms)

## Known Outstanding Items
- BAA with Anthropic — legal requirement for HIPAA-compliant coach API (C3 in risk register)
- "My Foods" management screen — UI to view/edit saved user-created foods (service exists: user-foods.ts)
- No Phase 7 features built yet — plateau detection, weekly report, return protocol

## Account Rule (STRICT)
- ReturnMethod window → **mr.mandartalele@gmail.com** (personal)
- Carisma window → mertgulen98@gmail.com (work)
- See `user_accounts.md` — never mix these contexts

## Links
- CLAUDE.md — full project reference (source of truth)
- ROADMAP.md — prioritized development roadmap
- ROADMAP-STRATEGIC.md — Phase 7+ strategic roadmap
- HANDOFF-PROMPT.md — current developer handoff (canonical)
- BUILD-PROMPT-PHASE7.md — next sprint spec
- .claude/skills/ — domain skills
