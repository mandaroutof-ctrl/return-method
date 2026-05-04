> **HISTORICAL — superseded by HANDOFF-PROMPT.md (current state as of 2026-04-02).**
> This file describes Sprint 7 of Phase 6, completed 2026-03-19.
> Do NOT use for current task planning.

# ReturnMethod — Sprint 7 Handoff
> Date: 2026-03-19 | Model: Claude Sonnet 4.6

---

## What Was Just Built (Sprint 7 — Per-User Auth)

Task 6E.1 is COMPLETE. Supabase Auth is integrated:

### New files
- `src/services/supabase.ts` — Supabase client (AsyncStorage session persistence)
- `src/services/user-auth.ts` — signInWithEmail, signUpWithEmail, signInWithApple, signOut, getCurrentSession, getCurrentUser, onAuthStateChange + friendly error messages
- `src/context/AuthContext.tsx` — AuthProvider + useAuth() hook (session, user, loading, signOut)
- `app/sign-in.tsx` — Sign in / sign up screen (email/password toggle + Apple Sign-In on iOS)
- `__tests__/services/user-auth.test.ts` — 15 tests, all passing

### Modified files
- `app/_layout.tsx` — AuthProvider wraps app, sign-in screen registered
- `app/index.tsx` — splash checks Supabase session before onboarding/biometric flow
- `app/settings.tsx` — Account section (signed-in email + sign out with confirmation)
- `app.json` — Apple Sign-In entitlement + expo-apple-authentication plugin added
- `.env.example` — Supabase credential placeholders documented

### Supabase Project
- **Project:** returnmethod-prod
- **Region:** West EU (Ireland) — correct for UK users, GDPR compliant
- **URL:** https://deunadlbnpbzupsdydrv.supabase.co
- **Keys:** Stored in `.env.local` (gitignored)
- **Status:** Live, free tier (50K MAU)

### Current Test State
- **601 tests passing** across 26 suites
- **Zero TypeScript errors** (`npx tsc --noEmit` clean)
- Sprint 7 changes NOT yet committed to git

---

## Current App State

### Build
- v1.0.0 Build 5 on TestFlight (last submitted 2026-03-14)
- Backend: https://returnmethod-api.onrender.com (Render free tier)
- EAS Project ID: 96bb774d-bf4a-4818-bc1d-f7837314712a
- App Store Connect ID: 6760593361

### Phase 6 Progress
- 36/63 tasks complete (57%) — Sprints 1-7 + 2B + 2C + 4B done
- Remaining blocked tasks: BAA with Anthropic (legal), Community module (depends on auth — now UNBLOCKED)

---

## What Needs to Happen Next (Priority Order)

### 1. COMMIT Sprint 7 work
```bash
cd /Users/abcom/return-method
git add app/_layout.tsx app/index.tsx app/settings.tsx app.json app/sign-in.tsx \
  src/services/supabase.ts src/services/user-auth.ts src/context/ \
  __tests__/services/user-auth.test.ts .env.example ROADMAP.md package.json package-lock.json
git commit -m "Sprint 7: Per-user auth — Supabase email + Apple Sign-In (6E.1)"
```

### 2. QC the Supabase auth flow end-to-end

Test each of these manually on device/simulator:
- [ ] New user: splash → sign-in → sign up → check email confirmation → tabs
- [ ] Returning user: sign in with email → tabs
- [ ] Wrong password: shows "Incorrect email or password." (not a raw Supabase error)
- [ ] Sign out from Settings → returns to sign-in screen
- [ ] Kill and reopen app: session persists → goes straight to tabs (no sign-in again)
- [ ] Apple Sign-In button appears on iOS only
- [ ] If Supabase keys missing: config warning screen shown, app still works

### 3. Enable Email Auth in Supabase Dashboard

Go to: Supabase Dashboard → Authentication → Providers → Email
- Check "Enable Email provider" is ON
- Decide: require email confirmation (YES for prod, NO for dev/testing speed)
- Set Site URL: `returnmethod://` (matches app scheme)
- Set Redirect URLs: `returnmethod://sign-in`

### 4. Supabase Auth Settings to configure

Dashboard → Authentication → URL Configuration:
```
Site URL: https://returnmethod.app
Redirect URLs:
  returnmethod://
  returnmethod://sign-in
  exp+return-method://expo-development-client
```

Dashboard → Authentication → Email Templates:
- Customise confirmation email with ReturnMethod branding
- Subject: "Confirm your ReturnMethod account"
- Replace Supabase logo with brand copy

### 5. Enable Apple Sign-In in Supabase (requires Apple Dev account)

Dashboard → Authentication → Providers → Apple:
- Needs: Apple Services ID, Team ID, Key ID, Private Key
- This requires an Apple Developer account membership
- Skip for now if Apple Dev account not set up — email auth is sufficient for TestFlight

### 6. Build new TestFlight version (v1.0.1 or Build 6)

Before building:
- Bump version in `app.json`: `"version": "1.0.1"` or increment build number
- Add EAS secret for Supabase keys:
  ```bash
  eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "https://deunadlbnpbzupsdydrv.supabase.co"
  eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "eyJ..."
  ```
- Then build:
  ```bash
  eas build --platform ios --profile production
  ```

### 7. QC checklist before TestFlight submission

#### Auth
- [ ] Sign up creates user in Supabase Dashboard → Authentication → Users
- [ ] Sign in works for existing user
- [ ] Session persists across app kills
- [ ] Sign out clears session
- [ ] Wrong credentials shows correct error message
- [ ] Email confirmation flow works (if enabled)

#### Existing flows (regression)
- [ ] Onboarding completes and saves profile
- [ ] Today dashboard loads with correct data
- [ ] Coach sends messages (backend API working)
- [ ] Meal logger saves entries
- [ ] Progress screen shows weight/stability data
- [ ] Settings: biometric toggle, theme toggle, data export
- [ ] Dark mode: all screens render correctly

#### Performance
- [ ] Splash → sign-in loads in < 1s
- [ ] Auth screen keyboard behaviour correct (KeyboardAvoidingView)
- [ ] No layout shift when keyboard opens on sign-in

### 8. Post-TestFlight: Community Module (now UNBLOCKED)

Auth is done so 6.19 (Community) can now be started. Architecture decision needed:
- Anonymous peer support (no real names)
- Moderated (auto-filter + human review)
- Supabase Realtime for live feed
- Options: forum-style threads vs. social feed vs. topic groups

---

## Remaining Blocked Tasks (still blocked)

| Task | Blocker |
|------|---------|
| BAA with Anthropic (6E.2) | Legal agreement — contact Anthropic sales |
| Community module (6.19) | ~~Auth~~ → now UNBLOCKED, needs architecture decision |

---

## Key File Locations

```
/Users/abcom/return-method/
├── app/sign-in.tsx              # New sign-in/up screen
├── src/services/supabase.ts     # Supabase client
├── src/services/user-auth.ts    # Auth functions
├── src/context/AuthContext.tsx  # Session provider
├── .env.local                   # Supabase keys (gitignored)
├── CLAUDE.md                    # Full project reference
├── ROADMAP.md                   # Prioritised task list
└── __tests__/services/
    └── user-auth.test.ts        # 15 auth tests
```

## Running the App
```bash
cd /Users/abcom/return-method
npx expo start --web        # Browser preview (auth visible, Apple Sign-In skipped)
npx expo start              # Mobile (needs dev build)
```

## Tech Stack Reminder
React Native + Expo SDK 55 + TypeScript + expo-router + Supabase Auth + AsyncStorage + MMKV (PHI)
