> **STATUS: COMPLETE**
> Community MVP (Supabase tables, service, UI, 19 tests). Next: BUILD-PROMPT-SPRINT12.md (also complete).

# ReturnMethod — Sprint 11 Build Prompt (Content + Community MVP)

> Paste this entire prompt into a new Claude Code chat to continue building.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first for full project reference (tech stack, code standards, empathy UX rules, HIPAA requirements).

---

## Ground Truth (as of 2026-03-21)

| Item | Value |
|------|-------|
| Version | v1.0.1 |
| Build | 6 (TestFlight live ✅) |
| Tests | 686 / 35 suites ✅ |
| TypeScript | Zero errors ✅ |
| Last commit | `0f7e332` — Sprint 10 complete |

### Infrastructure
- **Backend:** https://returnmethod-api.onrender.com (Express + Claude API proxy)
- **Supabase:** `deunadlbnpbzupsdydrv` (eu-west-1, GDPR)
- **EAS:** `@radly_0907/return-method`
- **App Store Connect:** `6760593361`
- **Bundle ID:** `com.returnmethod.app`
- **Apple Team:** `L83Y83A2G2`
- **EAS env vars (production):** `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_POSTHOG_API_KEY`

### Completed Sprint 10 (reference)
- Decision flow unique icons (return/restaurant/flame/heart)
- Rhythm timeline proportional scale (flex from HH:MM)
- Gradient colors → tokens (brandCard/secondaryDeep/warmDeep)
- Photo meal logging (expo-image-picker, 9 tests, HIPAA-safe local URI)

---

## What to Build — 2 Tracks

---

### Track A — 6C.1: Week 9–12 Lesson Content (L)

**Why:** The app promises a 12-week behavioral transformation program. Weeks 9–12 are the maintenance phase — arguably the most important. Without this content the app ends abruptly at week 8, which actively harms the method's core message ("Return is a practice, not a finish line").

**Current state:**
- `src/data/lessons/` contains `week1.ts` through `week8.ts` (56 lessons)
- Each file exports an array of `MicroLesson` objects
- `src/data/lessons/index.ts` barrel re-exports all weeks
- `app/(tabs)/learn.tsx` loads lessons from the barrel, progressive disclosure by week number
- Tests: `__tests__/data/lessons.test.ts` — validates all lessons have required fields

**Content architecture:**

The method progresses in 3 arcs:
- **Weeks 1–4** (Foundation): learn the 4 pillars, establish timing, protein-first habit
- **Weeks 5–8** (Deepening): pattern recognition, emotional eating, identity consolidation
- **Weeks 9–12** (Maintenance): sustaining rhythm, life challenges, long-term identity

**Week 9–12 themes (write content for all 4 weeks × 7 lessons = 28 lessons):**

| Week | Theme | Core message |
|------|-------|-------------|
| 9 | Maintenance mindset | The goal shifts from "losing" to "sustaining rhythm" |
| 10 | Life challenges | Travel, stress, illness, social pressure — the method bends, doesn't break |
| 11 | Identity consolidation | "I am someone who returns" — behavioural identity, not outcome identity |
| 12 | Long-term anchoring | Making the method yours forever — customise, personalise, own it |

**Lesson format (match existing weeks exactly):**

```ts
import type { MicroLesson } from '../../types';

export const week9Lessons: MicroLesson[] = [
  {
    id: 'w9_l1',
    week: 9,
    day: 1,
    title: 'The Shift: From Losing to Maintaining',
    tagline: 'One goal changes. The rhythm stays.',
    estimatedMinutes: 4,
    content: [ /* ContentBlock[] — use text, callout, comparison, keyPoint types */ ],
    tryThisToday: 'Notice: are you still approaching meals with structure, or has the "goal achieved" feeling crept in?',
    reflectionPrompt: 'What does "maintaining" mean to you — is it a lesser goal, or a harder one?',
    diagramType: undefined,   // or one of the 12 diagram types if relevant
  },
  // ...
];
```

**ContentBlock types available** (from `src/types/index.ts`):
- `{ type: 'text', content: string }`
- `{ type: 'callout', content: string, style: 'tip' | 'warning' | 'insight' | 'principle' }`
- `{ type: 'comparison', before: string, after: string, beforeLabel?: string, afterLabel?: string }`
- `{ type: 'keyPoint', content: string }`
- `{ type: 'example', scenario: string, response: string }`
- `{ type: 'list', items: string[], ordered?: boolean }`
- `{ type: 'quote', text: string, attribution?: string }`
- `{ type: 'divider' }`

**Available diagramType values** (for w9–w12 where relevant):
`'return_rule'`, `'identity_layers'`, `'habit_loop'`, `'stability_dashboard'`, `'perfectionism_spectrum'`, `'decisive_moment'`

**Content tone rules (CRITICAL):**
- No "well done", no "you've made it" — maintenance is not a finish line
- No urgency ("you must maintain this") — same calm, observation-based voice
- No relapse shame — "drifting" is data, not failure
- Use: "rhythm," "return," "anchor," "notice," "sustain," "choose," "long-term"
- Identity framing: "I am someone who..." statements in weeks 11–12

**Files to create/modify:**
- `src/data/lessons/week9.ts` (new)
- `src/data/lessons/week10.ts` (new)
- `src/data/lessons/week11.ts` (new)
- `src/data/lessons/week12.ts` (new)
- `src/data/lessons/index.ts` — add 4 new week exports
- `__tests__/data/lessons.test.ts` — extend to cover weeks 9–12 (same field checks)

**Tests to write first (TDD red step):**
```ts
// In lessons.test.ts — add:
describe('Week 9–12 lessons', () => {
  it('has 7 lessons in each of weeks 9, 10, 11, 12', () => { ... });
  it('all w9–w12 lessons have required fields', () => { ... });
  it('lesson IDs are unique across all 84 lessons', () => { ... });
});
```

---

### Track B — Community MVP (6.19a–e)

**Why:** Auth is done. Community is the strongest retention lever before a paywall — users who find connection stay 3–5× longer. Forum-style (not feed) avoids comparison anxiety. Now buildable.

**Architecture decision:** Supabase Realtime for live replies. RLS policies for row-level security. No real names, no profile photos, display-name alias only.

---

#### 6.19a — Community Data Model (M)

**Supabase tables to create (SQL migrations in `backend/` or Supabase dashboard):**

```sql
-- Display-name alias for each user (separate from auth.users)
CREATE TABLE community_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL,         -- "ReturnUser#4821" generated, user can edit once
  created_at timestamptz DEFAULT now()
);

-- Top-level threads
CREATE TABLE community_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author_id uuid REFERENCES community_users(id) ON DELETE SET NULL,
  is_weekly_prompt boolean DEFAULT false,
  is_pinned boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  last_post_at timestamptz DEFAULT now()
);

-- Posts (first post = thread body; replies = posts with parent_id)
CREATE TABLE community_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid REFERENCES community_threads(id) ON DELETE CASCADE,
  author_id uuid REFERENCES community_users(id) ON DELETE SET NULL,
  content text NOT NULL,
  parent_id uuid REFERENCES community_posts(id),   -- NULL = thread-level post
  is_deleted boolean DEFAULT false,
  report_count int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Reports (for mod queue)
CREATE TABLE community_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid REFERENCES community_posts(id) ON DELETE CASCADE,
  reporter_id uuid REFERENCES community_users(id),
  reason text,
  created_at timestamptz DEFAULT now()
);
```

**RLS policies:**
- `community_users`: select = public; insert/update = own row only (`auth.uid() = id`)
- `community_threads`: select = public (non-deleted); insert = authenticated users; update = admin only
- `community_posts`: select = public (where `NOT is_deleted`); insert = authenticated; update = own posts only; delete = own posts only (soft-delete via `is_deleted`)
- `community_reports`: insert = authenticated; select = admin only

**TypeScript types to add to `src/types/index.ts`:**
```ts
export interface CommunityUser {
  id: string;
  displayName: string;
  createdAt: string;
}

export interface CommunityThread {
  id: string;
  title: string;
  authorId: string | null;
  authorDisplayName?: string;
  isWeeklyPrompt: boolean;
  isPinned: boolean;
  createdAt: string;
  lastPostAt: string;
  postCount?: number;
}

export interface CommunityPost {
  id: string;
  threadId: string;
  authorId: string | null;
  authorDisplayName?: string;
  content: string;
  parentId: string | null;
  isDeleted: boolean;
  createdAt: string;
}
```

**Service: `src/services/community.ts` (new):**
- `getOrCreateCommunityUser(userId: string): Promise<CommunityUser>`
- `getThreads(): Promise<CommunityThread[]>` — sorted by pinned first, then `lastPostAt` desc
- `getThread(threadId: string): Promise<CommunityThread | null>`
- `getPosts(threadId: string): Promise<CommunityPost[]>` — root posts only, replies nested
- `createThread(title: string, content: string): Promise<CommunityThread>`
- `createPost(threadId: string, content: string, parentId?: string): Promise<CommunityPost>`
- `reportPost(postId: string, reason: string): Promise<void>`
- `deletePost(postId: string): Promise<void>` — soft delete, own posts only

---

#### 6.19b — Thread List + Thread View UI (M)

**Where:** Add a "Community" sub-tab to the Coach tab (or a 6th tab — design decision: start as Coach sub-tab to avoid adding a nav icon before validation).

**Thread list screen (`app/(tabs)/coach.tsx` → add Community tab toggle, or new `app/community/index.tsx`):**
- Header: "Community" + "New post" pressable (top right)
- Weekly prompt card pinned at top (if exists) — distinct visual style (brand gradient background)
- Thread list: title, author alias (truncated to 12 chars), relative timestamp, reply count
- Empty state: "Be the first to start a conversation" — not "No posts yet"

**Thread view screen (`app/community/thread/[id].tsx`):**
- Thread title + original post
- Replies indented (1 level max — no infinite threading)
- Reply input at bottom (same pattern as coach input — KeyboardAvoidingView)
- Long-press on own post → "Delete" option
- Long-press on any post → "Report" option (with reason picker: "Crisis language", "Spam", "Harmful content")
- **CRITICAL:** Any post matching crisis keywords (from `detectCrisis()` in `src/services/coach.ts`) must show `CrisisResourceCard` inline — never just silently removed

**New thread screen (`app/community/new.tsx`):**
- Title input (max 100 chars)
- Body input (min 10 chars, max 2000)
- Community guidelines reminder (2 lines, not a full-screen blocker)
- Post button → creates thread + first post together

---

#### 6.19c — Weekly Prompt System (S)

**How it works:**
- A `is_weekly_prompt = true` thread is created every Monday by an admin (initially: manually via Supabase dashboard)
- It auto-pins to the top of the thread list
- Prompt examples: "What has your return looked like this week?", "What surprised you about your eating patterns?", "What's one thing you noticed about yourself this week?"

**In the app:**
- Weekly prompt thread shows a distinct card style (brand-tinted background, "WEEKLY PROMPT" badge)
- If no weekly prompt exists (e.g., first week), show a placeholder empty state
- No code automation needed initially — admin creates via Supabase dashboard

**Types already covered by `CommunityThread.isWeeklyPrompt` above.**

---

#### 6.19d — Moderation Infrastructure (M)

**Keyword filter (reuse crisis detection):**
- Import `detectCrisis` from `src/services/coach.ts`
- On `createPost()` in the service: run `detectCrisis(content)` before inserting
- If crisis detected: DO NOT block the post (silencing a person in crisis is harmful) — instead:
  - Insert the post normally
  - Return a flag `{ crisisDetected: true }` alongside the post
  - In the UI: show `CrisisResourceCard` immediately below that post for the user who wrote it
  - Other users see the post normally (crisis resources are for the poster, not a public flag)

**Report flow:**
- `reportPost(postId, reason)` increments `community_posts.report_count` and inserts to `community_reports`
- Posts with `report_count >= 3` are surfaced in a Supabase dashboard view (mod queue — no in-app admin UI needed for v1)

**Community guidelines screen (`app/community/guidelines.tsx`):**
- Brief screen, accessible from thread list header or new-post flow
- 5 rules in plain language:
  1. Use your display name, not your real name
  2. Observations only — no advice-giving
  3. No food morality ("good/bad food", "cheat day")
  4. No promotion, no external links
  5. If you're in crisis, help is always available (link to crisis resources)

---

#### 6.19e — Community Tests (S)

**Test file: `__tests__/services/community.test.ts`**

Mock Supabase client (same pattern as `user-auth.test.ts`).

Tests to write:
- `getOrCreateCommunityUser` — creates if not exists, returns existing if found
- `getThreads` — returns sorted array, weekly prompt pinned first
- `createThread` — inserts thread + first post, returns CommunityThread
- `createPost` — inserts reply, increments `lastPostAt` on thread
- `reportPost` — increments report_count, inserts to reports table
- `deletePost` — sets `isDeleted: true`, does not hard-delete
- Crisis detection integration — `createPost` with crisis content returns `{ crisisDetected: true }`

---

## Development Rules

1. **TDD-first:** write failing tests before each service/data function (Track A + Track B services)
2. **No PHI in community posts** — posts are NOT PHI (public community content), but userIds must never appear in post content or analytics events
3. **Display names are anonymisation** — never surface real names or emails in community UI
4. **Crisis routing, never silencing** — always show resources, never block or hide crisis content
5. **Empathy-first UX** — community is for vulnerable users; no upvotes, no reply counts as social pressure, no "popular posts"
6. **TypeScript strict** — zero `any`, run `npx tsc --noEmit` after each track
7. **Commit after each verified track** — Track A commit, then Track B commits per task (19a → 19b → 19c → 19d → 19e)
8. **Account:** use mr.mandartalele@gmail.com for this project

## Suggested Commit Messages

```
6C.1: Week 9–12 lesson content — 28 lessons, maintenance + identity arcs, 84 total
6.19a: Community data model — Supabase tables, RLS, CommunityThread/Post/User types, service stubs
6.19b: Community thread list + thread view UI — Coach sub-tab, reply composer
6.19c: Weekly prompt system — is_weekly_prompt flag, pinned card style
6.19d: Moderation infrastructure — crisis detection integration, report flow, guidelines screen
6.19e: Community tests — 15+ tests covering CRUD, crisis routing, report flow
```

---

## After All Tasks

```bash
npx tsc --noEmit        # Must be zero errors
npx jest --passWithNoTests  # Must pass
```

Update `CLAUDE.md` "What's Built" to reflect both tracks complete.
Update ROADMAP.md Sprint 11 to 100%.
Create `BUILD-PROMPT-SPRINT12.md` for Revenue Foundation (RevenueCat, paywall, feature gating).
