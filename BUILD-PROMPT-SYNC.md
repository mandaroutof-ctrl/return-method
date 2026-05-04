> **STATUS: COMPLETE — HISTORICAL**
> This was a housekeeping sync sprint completed 2026-03-21 (737 tests / 36 suites).
> Current state: 887 tests / 50 suites. See HANDOFF-PROMPT.md for current reference.

# ReturnMethod — Full Codebase Sync

> Paste this entire prompt into a new Claude Code chat.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first for full project reference.

---

## Purpose

This is a **housekeeping sprint** — no new features. The goal is to bring every file, reference, count, and documentation string into perfect alignment with the actual code that exists on disk right now.

---

## Ground Truth (as of 2026-03-21)

| Item | Expected value |
|------|----------------|
| Tests | 737 / 36 suites ✅ |
| TypeScript | Zero errors ✅ |
| Last feature commit | 6.19e — Community MVP complete |
| Pending commit | 6C.1 lesson files (week9–12) — untracked/modified, not yet committed |

---

## What Needs Doing (in order)

---

### Task 1 — Commit pending 6C.1 lesson files

`git status` will show these as untracked or modified:

```
src/data/lessons/week9.ts      (untracked)
src/data/lessons/week10.ts     (untracked)
src/data/lessons/week11.ts     (untracked)
src/data/lessons/week12.ts     (untracked)
app/(tabs)/learn.tsx           (modified — WEEKS array updated to 12 entries)
__tests__/data/lessons.test.ts (modified — test count updated for 84 lessons)
```

Steps:
1. Read each file before staging to confirm its contents are coherent
2. Run `npx jest __tests__/data/lessons.test.ts --no-coverage` — confirm passing
3. Run `npx tsc --noEmit` — confirm zero errors
4. Stage all 6 files and commit:

```
6C.1: Week 9–12 lesson content — 28 lessons completing the maintenance arc (84 total)
```

---

### Task 2 — Audit and update ROADMAP.md

Read `/Users/abcom/return-method/ROADMAP.md` in full. Then:

1. Find every item that is listed as `[ ]` (not done) but is actually complete in the codebase
2. Find every item listed as `[x]` (done) that might be inaccurate
3. Update the status of every Phase 6 item to match what is actually built:

| Feature | Status |
|---------|--------|
| 629 → 737 tests | Correct to 737 |
| Week 9–12 lessons (6C.1) | Mark complete |
| Community module (6.19) | Mark complete |
| Sprint 10 items | Verify all marked complete |
| Sprint 11 items | Mark complete |
| Sprint 12 items (Revenue) | Ensure listed as next/pending |

Also update the header date and sprint reference at the top of ROADMAP.md.

Commit:
```
docs: ROADMAP.md — Phase 6 sync, Sprint 11 complete, Sprint 12 next
```

---

### Task 3 — Audit src/data/lessons/ barrel file

File: `src/data/lessons/index.ts` (or whatever the barrel re-export is)

1. Read the file
2. Confirm it exports all 12 week files (week1 through week12)
3. If week9–12 are missing from the barrel, add them
4. Confirm `app/(tabs)/learn.tsx` WEEKS array has exactly 12 entries

Commit if changed:
```
fix: lessons barrel — add week9–12 exports
```

---

### Task 4 — Audit src/data/ barrel files

Check each barrel file for completeness:

| File | Should export |
|------|---------------|
| `src/data/lessons/index.ts` | Week 1–12 lesson arrays |
| `src/data/foods/uk-foods.ts` | All 9 category files (344 foods) |
| `src/data/recipes/uk-recipes.ts` | 25 recipes |
| `src/data/restaurants/uk-chains.ts` | 8 chains |
| `src/data/flows/` | 4 decision flows |
| `src/data/content/` | 12 craving redirects + onboarding |

Read each barrel file. If any week or category is missing from its barrel, add it. Commit if changed.

---

### Task 5 — Verify type system completeness

Read `src/types/index.ts` in full. Check:

1. All types referenced in `src/services/community.ts` are exported — `CommunityUser`, `CommunityThread`, `CommunityPost`, `CreatePostResult` ✅ (added in 6.19a)
2. All types referenced in existing screens are exported — no `any` types introduced
3. Any `TODO` type comments that are now resolved — clean them up

Run `npx tsc --noEmit` after any changes.

---

### Task 6 — Verify all screen imports are clean

For each of the new community screens, confirm imports resolve correctly:

```bash
npx tsc --noEmit 2>&1 | grep "community"
```

Should return nothing (zero errors). If there are errors, fix them.

---

### Task 7 — Full test suite verification

Run:

```bash
npx jest --no-coverage 2>&1 | tail -10
```

Expected:
```
Test Suites: 36 passed, 36 total
Tests:       737 passed, 737 total   (or higher if lesson tests were added)
```

If any test is failing, fix the root cause — do not skip or delete tests.

---

### Task 8 — CLAUDE.md final sync

Read CLAUDE.md in full. Make these specific updates:

1. **Test count** — update from 629 to 737 (or actual count after Task 1)
2. **"What's Built"** — confirm 84 lessons is listed, community module is listed
3. **"What's NOT Built"** — only `BAA with Anthropic` should remain
4. **Active build prompt** — update to `BUILD-PROMPT-SPRINT12.md`
5. **Sprint reference** — update header to `Sprint 12 next: Revenue Foundation`

Commit:
```
docs: CLAUDE.md final sync — 737 tests, Sprint 11 complete, Sprint 12 queued
```

---

### Task 9 — BUILD-PROMPT files tidy

`git status` shows these untracked:
- `BUILD-PROMPT-COMMUNITY.md` — now superseded (Sprint 11 done)
- `BUILD-PROMPT-SPRINT10.md` — superseded (Sprint 10 done)

Optionally stage and commit them as historical record:
```
docs: archive BUILD-PROMPT-COMMUNITY.md and BUILD-PROMPT-SPRINT10.md
```

Or leave them untracked — your choice. Do NOT delete them.

---

## Verification Checklist

Run these before closing:

```bash
npx jest --no-coverage         # all suites passing
npx tsc --noEmit               # zero errors
git status                     # no untracked files except intentional ones
```

- [ ] `src/data/lessons/week9–12.ts` committed
- [ ] `app/(tabs)/learn.tsx` WEEKS array = 12 entries, committed
- [ ] `__tests__/data/lessons.test.ts` updated, committed
- [ ] ROADMAP.md reflects actual Phase 6 completion state
- [ ] CLAUDE.md test count = 737 (or actual)
- [ ] CLAUDE.md active sprint = Sprint 12
- [ ] All 36 test suites passing
- [ ] TypeScript: zero errors
- [ ] No stale TODO comments referencing completed tasks

---

## What NOT to do in this sprint

- Do NOT add new features
- Do NOT refactor working code
- Do NOT change test logic (only update counts/content if lesson data changed)
- Do NOT modify the community service or UI (just committed)
- Do NOT rename or move files

---

## After This Task

No new BUILD-PROMPT needed — Sprint 12 prompt already exists at `BUILD-PROMPT-SPRINT12.md`. Paste that into the next session when ready to start revenue.
