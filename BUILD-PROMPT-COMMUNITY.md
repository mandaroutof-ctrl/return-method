> **STATUS: COMPLETE — HISTORICAL**
> Community MVP delivered in Sprint 11. Supabase tables, service, thread/post UI, 19 tests.
> See HANDOFF-PROMPT.md for current state.

# ReturnMethod — 6.19: Community MVP

> Paste this entire prompt into a new Claude Code chat.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first for full project reference.

---

## Ground Truth (as of 2026-03-21)

| Item | Value |
|------|-------|
| Tests | 718 / 35 suites ✅ |
| TypeScript | Zero errors ✅ |
| Last commit | 6C.1 complete — 84 lessons (weeks 1–12) |
| Auth | Supabase Auth live — `src/services/supabase.ts`, `src/context/AuthContext.tsx` |
| Supabase project | `deunadlbnpbzupsdydrv` (eu-west-1, GDPR) |

### Codebase anchors to know before writing any code

| What | Where |
|------|-------|
| Supabase client | `src/services/supabase.ts` — exports `supabase` and `isSupabaseConfigured()` |
| Auth context | `src/context/AuthContext.tsx` — exports `useAuth()` → `{ session, user, loading, signOut }` |
| Crisis detection | `src/services/coach.ts:61` — `export function detectCrisis(message: string): boolean` |
| CrisisResourceCard | `src/components/ui/` — already exists, used on Coach screen |
| Type system | `src/types/index.ts` — add all new types here |
| Test mock pattern | `__tests__/services/user-auth.test.ts` — `jest.mock('../../src/services/supabase', ...)` |
| Theme / colors | `useTheme()` from `src/theme/ThemeContext.tsx` — always `createStyles(colors)` pattern |
| Screen layout | `src/components/ui/ScreenLayout` — use as top-level wrapper |

---

## Goal

Build the Community MVP in 5 sub-tasks (19a → 19b → 19c → 19d → 19e). Commit after each verified sub-task. The community is anonymous peer support — forum-style, not feed-style. No upvotes, no reply counts as social pressure, no real names.

**Auth is a prerequisite and it is done.** Community is now the strongest pre-paywall retention lever.

---

## Critical Design Rules

1. **Anonymous by default** — display names only (`ReturnUser#4821` format). Never surface `auth.users` emails or real names in the UI.
2. **Crisis routing, never silencing** — if a post triggers `detectCrisis()`, show `CrisisResourceCard` immediately to the poster. Never block or hide the post. Other users see the post normally.
3. **No social pressure mechanics** — no upvotes, no "popular" sorting, no reply-count badges.
4. **Observations only in guidelines** — no advice-giving, no food morality language. Same voice rules as lessons: no "cheat", "guilty", "bad food".
5. **Empathy-first layout** — design for someone posting in a vulnerable moment. Post composer is calm, forgiving, no character counter anxiety.
6. **TDD-first** — write failing tests before each service function.

---

## 6.19a — Data Model

### Supabase SQL (run in Supabase dashboard → SQL editor)

```sql
-- Display-name aliases (decoupled from auth.users)
CREATE TABLE community_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Threads (top-level conversations)
CREATE TABLE community_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author_id uuid REFERENCES community_users(id) ON DELETE SET NULL,
  is_weekly_prompt boolean DEFAULT false,
  is_pinned boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  last_post_at timestamptz DEFAULT now()
);

-- Posts (first post = thread body; replies have parent_id set)
CREATE TABLE community_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid REFERENCES community_threads(id) ON DELETE CASCADE,
  author_id uuid REFERENCES community_users(id) ON DELETE SET NULL,
  content text NOT NULL,
  parent_id uuid REFERENCES community_posts(id),
  is_deleted boolean DEFAULT false,
  report_count int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Reports (mod queue — no in-app admin UI needed for v1)
CREATE TABLE community_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid REFERENCES community_posts(id) ON DELETE CASCADE,
  reporter_id uuid REFERENCES community_users(id),
  reason text,
  created_at timestamptz DEFAULT now()
);
```

### RLS policies (run after table creation)

```sql
-- community_users
ALTER TABLE community_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users can view all community profiles" ON community_users FOR SELECT USING (true);
CREATE POLICY "users manage own profile" ON community_users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "users update own profile" ON community_users FOR UPDATE USING (auth.uid() = id);

-- community_threads
ALTER TABLE community_threads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can read threads" ON community_threads FOR SELECT USING (true);
CREATE POLICY "authenticated users can create threads" ON community_threads FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- community_posts
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can read non-deleted posts" ON community_posts FOR SELECT USING (NOT is_deleted);
CREATE POLICY "authenticated users can create posts" ON community_posts FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "users can soft-delete own posts" ON community_posts FOR UPDATE USING (
  auth.uid() = (SELECT id FROM community_users WHERE id = author_id)
);

-- community_reports
ALTER TABLE community_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "authenticated users can report" ON community_reports FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
```

### TypeScript types — add to `src/types/index.ts`

```ts
// ─── Community ────────────────────────────────────────────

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
  replies?: CommunityPost[];
}

export interface CreatePostResult {
  post: CommunityPost;
  crisisDetected: boolean;
}
```

### Service: `src/services/community.ts` (new file)

Write these functions — **TDD: write tests before each function.**

```ts
// Signature contract — implement all of these:

export async function getOrCreateCommunityUser(userId: string): Promise<CommunityUser>
// If row exists in community_users, return it.
// If not, generate displayName "ReturnUser#" + last 4 chars of userId,
// insert, and return. Handle race condition gracefully (upsert).

export async function getThreads(): Promise<CommunityThread[]>
// SELECT threads with post count, joined with community_users for authorDisplayName.
// Sort: pinned first, then lastPostAt DESC.

export async function getThread(threadId: string): Promise<CommunityThread | null>

export async function getPosts(threadId: string): Promise<CommunityPost[]>
// Root posts only (parent_id IS NULL), with replies nested one level.
// Excludes is_deleted posts. Joins community_users for authorDisplayName.

export async function createThread(
  title: string,
  content: string
): Promise<CommunityThread>
// Inserts thread + first post in sequence. Updates lastPostAt.

export async function createPost(
  threadId: string,
  content: string,
  parentId?: string
): Promise<CreatePostResult>
// Inserts post. Updates thread.lastPostAt.
// Runs detectCrisis(content) from 'src/services/coach.ts'.
// Returns { post, crisisDetected } — never blocks on crisis.

export async function reportPost(postId: string, reason: string): Promise<void>
// Inserts to community_reports.
// Increments community_posts.report_count by 1.

export async function deletePost(postId: string): Promise<void>
// Soft-delete only: UPDATE community_posts SET is_deleted = true WHERE id = postId.
// Only works for own posts (RLS enforces this at DB level).
```

### Commit after 19a
```
6.19a: Community data model — Supabase tables, RLS, types, community service
```

---

## 6.19b — Thread List + Thread View UI

### Routing decision

Add Community as a **sub-section of the Coach tab**, not a new tab. Avoids adding a 6th nav icon before validation.

- Coach screen gets a horizontal tab toggle: "Coach" | "Community"
- Community index: `app/community/index.tsx` (rendered inside coach tab frame)
- Thread view: `app/community/thread/[id].tsx`
- New thread: `app/community/new.tsx`
- Guidelines: `app/community/guidelines.tsx`

### Thread list — `app/community/index.tsx`

```
Header row: "Community"   [New post ＋]
─────────────────────────────────────
[Weekly prompt card — brand tinted, "THIS WEEK'S PROMPT" badge, pinned top]
─────────────────────────────────────
Thread card (per thread):
  Title (max 2 lines, ellipsis)
  "ReturnUser#4821  ·  2 hours ago  ·  4 replies"
─────────────────────────────────────
Empty state (no threads yet):
  "Be the first to start a conversation."
  [Start a thread] button
```

- Weekly prompt card: use `colors.brandCard` background, brand Badge `WEEKLY PROMPT`
- Thread cards: standard `Card` component, variant `'default'`
- On press → navigate to `app/community/thread/[id]`

### Thread view — `app/community/thread/[id].tsx`

```
Thread title (heading)
Original post (author alias, timestamp, content)
───────────
Reply 1 (root level)
  └─ Reply 1a (indented — 1 level max, no deeper threading)
Reply 2
───────────
[Reply input bar at bottom — KeyboardAvoidingView, same pattern as Coach input]
```

Interactions:
- Long-press own post → action sheet: "Delete"
- Long-press any post → action sheet: "Report" → reason picker ("Crisis language" | "Spam" | "Harmful content")
- If `crisisDetected` is `true` for a post the current user just submitted: render `CrisisResourceCard` immediately below their post (for that session only — not persisted)

### New thread — `app/community/new.tsx`

- Title input: placeholder "What's on your mind?", maxLength 100
- Body input: placeholder "Share what you've noticed...", minLength 10, maxLength 2000
- Community reminder (2-line text, not a modal blocker): "Observations welcome. No advice. No food morality."
- [Post] button → `createThread()` → navigate to new thread view on success

### Guidelines — `app/community/guidelines.tsx`

Five rules, plain language, no lecturing tone:
1. Use your display name — not your real name.
2. Share observations. Advice-giving is for coaches, not communities.
3. No food morality — no good/bad food, no labelling meals.
4. No promotions or external links.
5. If you're in crisis, support is always here. (Link to crisis resources.)

### Commit after 19b
```
6.19b: Community thread list + thread view UI
```

---

## 6.19c — Weekly Prompt System

**No automation needed in v1.** Admin creates weekly prompt threads manually via Supabase dashboard by setting `is_weekly_prompt = true` and `is_pinned = true`.

**What to build in code:**

1. `getThreads()` already sorts pinned first — no extra logic needed.
2. Thread list renders the pinned weekly-prompt thread with a distinct card style (already spec'd in 6.19b).
3. If no `is_weekly_prompt` thread exists: show a placeholder card — `"Weekly prompt coming soon"` — subtle, no tint.

**Prompt examples (for reference — admin enters these in Supabase):**
- "What has your return looked like this week?"
- "What surprised you about your appetite this week?"
- "What's one thing you noticed about yourself at a meal?"

No code change needed for prompt content — it's just a thread title/body created by admin.

### Commit after 19c
```
6.19c: Weekly prompt styling — pinned card, placeholder if none exists
```

---

## 6.19d — Moderation Infrastructure

### Crisis detection in createPost (already specced in 6.19a service)

`createPost` already returns `CreatePostResult` with `crisisDetected`. The UI in 6.19b already handles showing `CrisisResourceCard`. Nothing more to build — just confirm the integration works end-to-end in tests (covered in 6.19e).

### Report flow

Already in the service (`reportPost`). UI report action sheet is in 6.19b. Nothing additional.

### Guidelines screen

Built in 6.19b. Link from thread list header ("Community guidelines" small pressable near header, or accessible from new-post screen).

### Mod queue (Supabase only — no in-app UI)

Create this view in Supabase dashboard (SQL editor):

```sql
CREATE VIEW community_mod_queue AS
SELECT
  p.id,
  p.content,
  p.report_count,
  p.created_at,
  cu.display_name AS author
FROM community_posts p
LEFT JOIN community_users cu ON p.author_id = cu.id
WHERE p.report_count >= 3
  AND p.is_deleted = false
ORDER BY p.report_count DESC;
```

No app code needed. Mods review this view directly.

### Commit after 19d
```
6.19d: Moderation — crisis integration confirmed, report flow, mod queue view
```

---

## 6.19e — Tests

**File: `__tests__/services/community.test.ts`** (new)

Mock pattern — follow `__tests__/services/user-auth.test.ts` exactly:

```ts
jest.mock('../../src/services/supabase', () => ({
  supabase: {
    from: jest.fn(),
    auth: { getUser: jest.fn() },
  },
  isSupabaseConfigured: () => true,
}));

jest.mock('../../src/services/coach', () => ({
  detectCrisis: jest.fn(),
}));
```

**Tests to write (aim for ≥18 tests):**

```
getOrCreateCommunityUser
  ✓ returns existing user if found
  ✓ creates new user with ReturnUser# alias if not found
  ✓ generated display name uses last 4 chars of userId

getThreads
  ✓ returns array sorted pinned first, then lastPostAt DESC
  ✓ weekly prompt thread appears first when pinned
  ✓ returns empty array when no threads exist

createThread
  ✓ inserts thread and first post
  ✓ returns CommunityThread with correct fields
  ✓ rejects title shorter than 3 chars

createPost
  ✓ inserts reply with correct threadId and parentId
  ✓ returns crisisDetected: false when no crisis detected
  ✓ returns crisisDetected: true when detectCrisis returns true
  ✓ does NOT block insertion when crisis detected

reportPost
  ✓ inserts to community_reports with reason
  ✓ increments report_count on the post

deletePost
  ✓ sets is_deleted: true
  ✓ does NOT call hard-delete (no .delete() call)

getPosts
  ✓ returns root posts with nested replies
  ✓ excludes is_deleted posts
```

### Commit after 19e
```
6.19e: Community tests — 18+ tests, CRUD + crisis routing + report flow
```

---

## File Summary

### New files to create
```
src/services/community.ts
src/types/index.ts                    (add community types)
app/community/index.tsx
app/community/new.tsx
app/community/guidelines.tsx
app/community/thread/[id].tsx
__tests__/services/community.test.ts
```

### Files to modify
```
src/types/index.ts                    (append CommunityUser, CommunityThread, CommunityPost, CreatePostResult)
app/(tabs)/coach.tsx                  (add Community tab toggle, render community index)
```

---

## Verification After Each Sub-Task

```bash
npx jest --no-coverage                # all passing
npx tsc --noEmit                      # zero errors
```

Final check before closing Sprint 11:
- [ ] Thread list loads (mock or real Supabase)
- [ ] New thread screen creates thread + first post
- [ ] Crisis content shows CrisisResourceCard to poster
- [ ] Report flow inserts to community_reports
- [ ] Delete sets is_deleted, not hard-delete
- [ ] No real names or emails surface in any community UI
- [ ] `learn.tsx` WEEKS array has 12 entries (from 6C.1 — already done)

---

## After This Task

Update `CLAUDE.md`:
- Mark `Community module` complete in "What's Built (Phase 6)"
- Test count: 718 → ~736 (estimate)

The next sprint (Sprint 12) is **Revenue Foundation** — RevenueCat, paywall, feature gating.
Create `BUILD-PROMPT-SPRINT12.md` once this is done.
