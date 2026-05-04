> **STATUS: COMPLETE — HISTORICAL**
> 28 lessons (Weeks 9–12) delivered, completing the maintenance arc. 84 lessons total.
> See HANDOFF-PROMPT.md for current state.

# ReturnMethod — 6C.1: Week 9–12 Lesson Content

> Paste this entire prompt into a new Claude Code chat.
> Working directory: /Users/mandar/Documents/ReturnMethod-transfer
> Read CLAUDE.md first for full project reference.

---

## Ground Truth (as of 2026-03-21)

| Item | Value |
|------|-------|
| Tests | 686 / 35 suites ✅ |
| TypeScript | Zero errors ✅ |
| Last commit | `1ecae3f` — Docs: Sprint 10 closeout + Sprint 11 plan |
| Lessons | 56 (weeks 1–8) — extending to 84 (weeks 1–12) |

---

## Goal

Write **28 new lessons** (weeks 9–12, 7 per week) that complete the 12-week program arc. These are the maintenance phase — the most important content in the whole app. The method's core promise is "Return at the next meal, forever." Weeks 9–12 make that forever believable.

---

## Exact File Format

Every lesson must match the structure in `src/data/lessons/week8.ts` precisely. Here is the canonical shape:

```ts
import type { MicroLesson } from '../../types';

export const week9Lessons: MicroLesson[] = [
  {
    id: 'w9d1',                           // pattern: w{week}d{day}
    week: 9,                              // 9, 10, 11, or 12
    day: 1,                               // 1–7
    title: 'The Shift',                   // short, no punctuation
    category: 'advanced',                 // ALL weeks 9-12 use 'advanced'
    readTimeSeconds: 90,                  // 60–180, aim for 80–100
    tryThisToday: '...',                  // one concrete, calm action
    whyThisWorks: '...',                  // 1–2 sentences, science/psychology
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Short headline.',
          body: 'Body copy.\n\nUse short paragraphs and line breaks.\nNever exceed 4 sentences per paragraph.',
        },
        {
          type: 'diagram',               // optional — only if a diagram genuinely adds value
          headline: 'Diagram title',
          diagram: 'return_rule',        // see valid diagram types below
          body: 'One sentence caption.',
        },
        {
          type: 'reflection',            // use max once per lesson, not every lesson
          headline: 'Reflection title',
          prompt: 'Open question for the user to write in.',
        },
        {
          type: 'action',               // ALWAYS the last screen
          headline: 'Try this today',
          prompt: 'One calm, specific action.',
        },
      ],
    },
  },
];
```

### Valid `category` values
`'structure'` | `'habits'` | `'emotions'` | `'identity'` | `'advanced'`
→ Use `'advanced'` for all 28 new lessons (weeks 9–12).

### Valid `diagram` values (only reference these — no others exist)
`'plate_formula'` | `'timing_rhythm'` | `'habit_loop'` | `'decisive_moment'` | `'emotional_interruption'` | `'glucose_curve'` | `'identity_layers'` | `'return_rule'` | `'batch_cooking'` | `'identity_evidence'` | `'stability_dashboard'` | `'perfectionism_spectrum'`

### Valid screen `type` values
`'text'` | `'diagram'` | `'reflection'` | `'action'`

### Screen count per lesson
- 3–4 screens minimum, maximum 5
- Always end with an `action` screen
- Use `reflection` sparingly — max 1 per lesson, not required every lesson
- Use `diagram` only where it genuinely aids understanding

---

## Content Arc — All 28 Lessons

### Week 9: Maintenance Mindset
*Theme: The goal shifts from "losing" to "sustaining rhythm." The method does not end — it evolves.*
*Category: `advanced`*

| Day | ID | Title | Core message |
|-----|----|-------|-------------|
| 1 | `w9d1` | The Shift | Weight loss ends. Rhythm continues. The method does not finish — it deepens. |
| 2 | `w9d2` | What Maintenance Actually Means | Not holding a number. Holding a practice. Success redefined as consistency, not scale. |
| 3 | `w9d3` | The Invisible Wins | Non-scale victories: energy, appetite, relationship with food. These are the real outcomes. |
| 4 | `w9d4` | Recalibrating Your Points | Maintenance calories are higher than deficit calories. How to gently adjust without fear. |
| 5 | `w9d5` | Hunger Signals in Maintenance | As weight stabilises, hunger patterns change. Learning to trust them again. |
| 6 | `w9d6` | The Maintenance Mindset Trap | Why "I've made it" thinking causes drift. Success is a practice, not a finish line. |
| 7 | `w9d7` | One Year From Now | Identity projection. What does "I am someone who returns" look like in 12 months? |

**Suggested diagram uses in week 9:** `stability_dashboard` (w9d3), `return_rule` (w9d7)

---

### Week 10: Life Challenges
*Theme: The method must survive real disruption — travel, illness, grief, work stress, social pressure. These are not exceptions; they are the test.*
*Category: `advanced`*

| Day | ID | Title | Core message |
|-----|----|-------|-------------|
| 1 | `w10d1` | Travel and Rhythm | Hotels, airports, restaurants, different time zones. The minimum that travels with you. |
| 2 | `w10d2` | Illness and Recovery | When you are sick, structure is the first thing to go. What to keep, what to release. |
| 3 | `w10d3` | Grief and Food | Loss changes appetite unpredictably — both directions. No prescription, only compassion. |
| 4 | `w10d4` | Work Crises | 14-hour days, no lunch break, ordering in. The emergency version of the plate formula. |
| 5 | `w10d5` | Social Pressure | People who push food. Families who equate love with eating. Staying yourself, quietly. |
| 6 | `w10d6` | The Drift and the Return | Recognising drift without panic. 3 signs you are drifting; 1 action to return. |
| 7 | `w10d7` | Your Disruption Strategy | Build a personal disruption plan: your minimum, your return trigger, your anchor meal. |

**Suggested diagram uses in week 10:** `return_rule` (w10d6), `decisive_moment` (w10d7)

---

### Week 11: Identity Consolidation
*Theme: The transition from "doing the method" to "being the kind of person who does this." Behavioural identity, not outcome identity.*
*Category: `advanced`*

| Day | ID | Title | Core message |
|-----|----|-------|-------------|
| 1 | `w11d1` | Who You Are Now | The difference between someone "on a diet" and someone who "eats this way." Identity, not rules. |
| 2 | `w11d2` | The Evidence File | Collecting proof of identity: every return, every structured meal, every time you chose rhythm. |
| 3 | `w11d3` | Talking About It | How to describe what you do without triggering diet culture conversations. Language that deflects. |
| 4 | `w11d4` | When Old Patterns Return | Stress reverts old neural pathways. Why regression is not failure; it is neuroscience. |
| 5 | `w11d5` | Identity Under Pressure | How strong identity resists external pressure. "I am someone who…" as a sentence that protects. |
| 6 | `w11d6` | The Long Forgiveness | Months, not weeks. Forgiving extended drift — coming back after a long time away. |
| 7 | `w11d7` | Writing Your Identity Statement | Craft your permanent "I am someone who…" statement. Evidence-backed, present tense, yours. |

**Suggested diagram uses in week 11:** `identity_layers` (w11d1), `identity_evidence` (w11d2), `perfectionism_spectrum` (w11d4)

---

### Week 12: Long-Term Anchoring
*Theme: Making the method yours permanently. Customise, simplify, own it. This is not the end — it is the beginning of living with it forever.*
*Category: `advanced`*

| Day | ID | Title | Core message |
|-----|----|-------|-------------|
| 1 | `w12d1` | Your Permanent Minimum | The single non-negotiable you will carry forever. One anchor. One return. Forever. |
| 2 | `w12d2` | Seasons of the Method | The method looks different in summer, winter, high-stress periods, calm periods. That is fine. |
| 3 | `w12d3` | Letting Go of Tracking | When to stop counting points and start trusting your calibration. Signs you are ready. |
| 4 | `w12d4` | Teaching Without Preaching | If people ask how you did it. How to share without converting. |
| 5 | `w12d5` | The Method in 10 Years | Long-term identity projection. Building a relationship with food that lasts a lifetime. |
| 6 | `w12d6` | Your Personal Method Card | Distilling your entire practice into one card: timing, protein, return rule, identity statement. |
| 7 | `w12d7` | Return | The final lesson. The only lesson that was ever needed. "Return at the next meal." That is it. That is all. |

**Suggested diagram uses in week 12:** `habit_loop` (w12d3), `return_rule` (w12d7)

---

## Content Voice Rules — CRITICAL

Read these before writing a single word.

**Use these words:** return, rhythm, anchor, notice, sustain, choose, practice, structure, long-term, nourish, observe

**Never use these words or phrases:**
- "well done", "congratulations", "you've made it", "you did it" — maintenance is not a trophy
- "cheat", "guilty", "sinful", "naughty", "bad food", "good food", "clean eating"
- "you must", "you should", "you need to", "you have to" — observation only, no prescription
- "diet", "dieting", "on a diet", "off a diet" — this is not a diet
- "goal weight", "target weight", "dream body" — outcome language is banned
- "stay strong", "keep fighting", "stay motivated" — motivation pressure is banned
- "perfect", "perfection", "flawless" — except to deconstruct perfectionism

**Tone compass:**
- Calm, precise, slightly literary — not cheerful, not clinical
- Second person ("you") throughout — personal, direct, never preachy
- Short sentences. Short paragraphs. One idea per paragraph.
- Never two ideas in one sentence.
- Never a list longer than 5 items.
- Observations feel true before they are said — write lines users will recognise from their own life

**Identity-based framing in weeks 11–12:**
- "I am someone who returns." (not "I am trying to return.")
- "I am someone who eats protein first." (not "I am trying to eat protein first.")
- Past tense for evidence: "You have now returned after a slip 47 times. That is who you are."

---

## TDD — Write Tests First

**Before writing any lesson files**, update `__tests__/data/lessons.test.ts` to fail on the new content. This is the red step.

```ts
// ─── Changes to make in lessons.test.ts ──────────────

// 1. Add imports at top:
import { week9Lessons } from '../../src/data/lessons/week9';
import { week10Lessons } from '../../src/data/lessons/week10';
import { week11Lessons } from '../../src/data/lessons/week11';
import { week12Lessons } from '../../src/data/lessons/week12';

// 2. Update allLessons to include all 84:
const allLessons: MicroLesson[] = [
  ...week1Lessons, ...week2Lessons, ...week3Lessons, ...week4Lessons,
  ...week5Lessons, ...week6Lessons, ...week7Lessons, ...week8Lessons,
  ...week9Lessons, ...week10Lessons, ...week11Lessons, ...week12Lessons,
];

// 3. Update count test:
it('contains exactly 84 lessons (7 per week × 12 weeks)', () => {
  expect(allLessons).toHaveLength(84);
});

// 4. Add to the .each table:
['week9', week9Lessons],
['week10', week10Lessons],
['week11', week11Lessons],
['week12', week12Lessons],

// 5. Update week range validation (currently checks 1–8):
expect(lesson.week).toBeLessThanOrEqual(12);   // was 8

// 6. Add to the weekArrays arrays in 'lessons match their week file'
// and 'each week has days 1-7' tests:
week9Lessons,
week10Lessons,
week11Lessons,
week12Lessons,
```

Run `npx jest __tests__/data/lessons.test.ts --no-coverage` — it should **fail** with "module not found" errors. That is the red step. Then write the lesson files to make it green.

---

## Files to Create / Modify

### New files (create all 4):
- `src/data/lessons/week9.ts`
- `src/data/lessons/week10.ts`
- `src/data/lessons/week11.ts`
- `src/data/lessons/week12.ts`

### Modify these files:

**`__tests__/data/lessons.test.ts`** — update as shown above (TDD first, before creating lesson files)

**`app/(tabs)/learn.tsx`** — add 4 entries to the `WEEKS` array (around line 30):
```ts
import { week9Lessons } from '../../src/data/lessons/week9';
import { week10Lessons } from '../../src/data/lessons/week10';
import { week11Lessons } from '../../src/data/lessons/week11';
import { week12Lessons } from '../../src/data/lessons/week12';

// In the WEEKS array, add after week8:
{ title: 'Week 9: Maintenance', desc: 'The goal shifts. The rhythm stays.', lessons: week9Lessons },
{ title: 'Week 10: Life Challenges', desc: 'Travel, stress, disruption. The method bends.', lessons: week10Lessons },
{ title: 'Week 11: Identity', desc: 'You are someone who returns. Permanently.', lessons: week11Lessons },
{ title: 'Week 12: Long Game', desc: 'Make it yours. Make it forever.', lessons: week12Lessons },
```

**`CLAUDE.md`** — update "What's Built" to mark 6C.1 complete (56 → 84 lessons)

---

## Verification Checklist

After writing all 4 files:

```bash
npx jest __tests__/data/lessons.test.ts --no-coverage   # Must pass: 84 lessons, all fields valid
npx tsc --noEmit                                         # Must be zero errors
```

Manual checks before committing:
- [ ] All 4 week files export `week{N}Lessons` matching the naming convention
- [ ] All IDs follow `w{week}d{day}` pattern (e.g. `w9d1` through `w12d7`)
- [ ] All 28 lessons have `category: 'advanced'`
- [ ] All 28 lessons have `readTimeSeconds` between 60 and 180
- [ ] No lesson uses `week` outside 9–12
- [ ] No lesson uses `day` outside 1–7
- [ ] No shame language (grep for: cheat, guilty, sinful, naughty, "bad food", "good food")
- [ ] No "well done", "congratulations", "you've made it"
- [ ] All `diagram` references use only valid diagram type strings from the list above
- [ ] All screens end with an `action` type screen
- [ ] `learn.tsx` WEEKS array has 12 entries

---

## Commit Message

```
6C.1: Week 9–12 lesson content — 28 lessons, 84 total (maintenance → identity → long-game arcs)
```

---

## After This Task

Update `CLAUDE.md`:
- "What's Built" → add: `**Week 9–12 lesson content** — 28 lessons completing the maintenance arc; 84 total (6C.1)`
- Test count: 686 → same (no new service tests, just data integrity tests already in suite)

The next task in Sprint 11 is Community MVP (6.19a–e) — see `BUILD-PROMPT-SPRINT11.md` for those specs.
