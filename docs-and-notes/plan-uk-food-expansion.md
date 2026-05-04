> **STATUS UPDATE (2026-04-02):**
> The core gaps described in this plan have been closed in Sprint 17:
> - Barcode scanning: BUILT — `app/eat/barcode-scanner.tsx` (expo-camera, EAN/UPC/Code128)
> - Open Food Facts API: BUILT — `src/services/food-api.ts` (`lookupBarcode()`, offline-safe, 15 tests)
> - User-created foods: BUILT — `src/services/user-foods.ts` (MMKV encrypted CRUD, 13 tests)
> - Search integration: BUILT — `food-database.ts` `searchFoods()` merges user foods + 344 UK foods
> - Remaining gap: "My Foods" management screen (UI to view/edit saved user-created foods)
> - Remaining gap: 344 local foods is still small vs competitors' millions (future: curated expansion)

# UK Food System Expansion Plan

## Deliverables

1. **Handoff prompt** for new chat (below)
2. **ROADMAP.md update** — add Sprint 2B under Sprint 2, update dashboard + dependency map

---

## ROADMAP.md Changes

### 1. Update Progress Dashboard (line 17)
```
Phase 6  Future        ██████░░░░░░░░░░░░░░   26%  ⏳ ACTIVE (Sprint 4)
```
→ No change needed yet (Sprint 2B is additive, doesn't change completion count until done)

### 2. Update Phase 6 task count (line 21)
```
**Phase 6: 12/46 post-launch tasks (11 done + 1 skipped) — Sprints 1-3 complete, Sprint 4 in progress**
```
→ Change to:
```
**Phase 6: 12/49 post-launch tasks (11 done + 1 skipped) — Sprints 1-4 complete, Sprint 2B next**
```

### 3. Update dependency map (after line 277)
Add:
```
#6.8 UK Food DB ←── DONE ✅
 ├─→ #6.20 Food System Expansion (Sprint 2B)
 └─→ #6.7 Recipe System ←── DONE ✅
```

### 4. Insert Sprint 2B section (after Sprint 2, before Sprint 3 — after line 323)
```markdown
### Sprint 2B: Food System Expansion (Week 12-13)

> Strengthen the UK food foundation with concepts from the Indian food system architecture.
> Processing awareness, swap intelligence, alias coverage, and 3x food expansion.

| # | Task | Category | Effort | Status |
|---|------|----------|:------:|:------:|
| 6.20 | **UK food expansion** — Expand from 52 to ~150 UK foods. Split `uk-foods.ts` into 9 category files (proteins, vegetables, carbs, fats, fruits, dairy, drinks, condiments, composite) with barrel re-export. Add takeaway staples, pub food, drinks, condiments, snacks, breakfast items. COFID + Open Food Facts UK sources. | Content | L | [ ] |
| 6.21 | **Processing level + swap intelligence** — Add `ProcessingLevel` type (`minimally_processed` / `processed` / `ultra_processed`) and `betterSwaps` field to `FoodItem`. Classify all foods. Add `getBetterSwaps()` and `getFoodsByProcessingLevel()` service functions. Expand aliases on all foods for UK colloquial search. ~15 new tests. | Enhancement | M | [ ] |
| 6.22 | **Coach swap awareness** — Add processing awareness to coach system prompt. `buildSwapSummary()` generates top 12 swaps by points saved. Coach informed to suggest swaps when user mentions ultra-processed food. No shame — just inform and offer. | Enhancement | S | [ ] |

**Sprint 2B total: 1L + 1M + 1S = ~2 weeks**
```

### 5. Update Sprint execution path (line 517)
```
  Sprint 1 → Sprint 2 → Sprint 3 → Sprint 4 → Sprint 2B → Sprint 5 → Sprint 6 → Sprint 7
```

### 6. Update effort summary (add 3 new items)
Add to effort table:
```
| S | 5 | #6.1, #6.3, #6.16, #6.17, #6.22 |
| M | 5 | #6.2, #6.9, #6.15, #6.18, #6.21 |
| L | 6 | #6.4, #6.5, #6.7, #6.8, #6.14, #6.20 |
```
Update total: `**New from TestFlight feedback: 15 items. Carried forward: 31 items. Food expansion: 3 items. Total: 49 tasks.**`

---

## Handoff Prompt (for new chat)

```markdown
# Task: UK Food System Expansion (Sprint 2B)

## Context
ReturnMethod is a behavioral weight management app (React Native/Expo SDK 55, TypeScript). v1.0.0 is live on TestFlight. The UK food system currently has 52 COFID-based foods in a flat `FoodItem[]` array. We need to expand it with concepts adapted from a separate Indian food system architecture — specifically processing level classification, swap intelligence, and comprehensive alias coverage.

## What to Build (3 tasks)

### Task 1: UK Food Expansion (#6.20) — L
Expand from 52 to ~150 UK foods. Split the single `src/data/foods/uk-foods.ts` into 9 category files with a barrel re-export:

| File | Contents | ~Count |
|------|----------|--------|
| `uk-proteins.ts` | Poultry, red meat, fish, eggs, plant-based | ~30 |
| `uk-vegetables.ts` | All vegetables | ~15 |
| `uk-carbs.ts` | Rice, bread, potato, pasta, cereal | ~15 |
| `uk-fats.ts` | Oils, nuts, seeds, cheese | ~10 |
| `uk-fruits.ts` | Fruits | ~5-8 |
| `uk-dairy.ts` | Milk, yoghurt, cream cheese | ~8 |
| `uk-drinks.ts` | Alcohol, soft drinks, hot drinks | ~15 |
| `uk-condiments.ts` | Sauces, spreads, dips | ~10 |
| `uk-composite.ts` | Takeaway, pub food, snacks, meal deals | ~25 |
| `uk-foods.ts` | **Barrel file** — imports all, re-exports `ukFoods` array |

The barrel preserves the existing import path: `import { ukFoods } from '../data/foods/uk-foods'` — zero downstream changes.

**New food priorities:**
- Takeaway (~8): fish & chips, tikka masala, doner kebab, fried rice, pizza slices, cheeseburger
- Pub food (~4): steak pie, Sunday roast, scampi & chips, ploughman's
- Drinks (~15): lager, wine, spirits, cola, OJ, tea, coffee, protein shake, oat milk
- Condiments (~10): ketchup, mayo, gravy, pesto, peanut butter, soy sauce
- Snacks (~8): digestive, chocolate bar, crisps, flapjack, rice cake, popcorn, dark chocolate
- Breakfast (~5): bacon, sausage, hash brown, Weetabix, cornflakes, full English
- New proteins (~12): steak, ham, smoked mackerel, Quorn, kidney beans, protein powder
- New dairy (~5): semi-skimmed milk, mozzarella, cream cheese, parmesan
- New carbs (~5): crumpet, naan, pitta, couscous
- New fruits (~3): orange, grapes, satsuma

Nutrition source: COFID (McCance & Widdowson) for whole foods, Open Food Facts UK averages for branded/composite. Points = calories (1:1 invariant).

**ID convention:** `gb-{name}` (e.g., `gb-bacon-back`, `gb-lager-pint`, `gb-ketchup`)

### Task 2: Processing Level + Swap Intelligence (#6.21) — M

**Type changes** in `src/types/index.ts`:
- Add `ProcessingLevel = 'minimally_processed' | 'processed' | 'ultra_processed'`
- Add to `FoodItem`: `processingLevel?: ProcessingLevel` and `betterSwaps?: string[]` (food IDs)

**Classification rules:**
- `minimally_processed`: Raw/cooked whole foods (chicken breast, broccoli, eggs, rice, fruit, olive oil, nuts, lentils)
- `processed`: Some transformation (tinned tuna, tinned chickpeas, baked beans, bread, yoghurt, cheese, pasta)
- `ultra_processed`: Factory-made, multiple additives (fish fingers, chicken kiev, chocolate bar, crisps, ready meals, sugary drinks)

**Backfill all existing 52 foods** with processingLevel, betterSwaps (where applicable, ~15-20 foods), and expanded aliases for UK colloquial terms.

**Alias examples:**
- `gb-jacket-potato`: ['baked potato', 'jacket spud', 'baked spud']
- `gb-pasta-cooked`: ['spaghetti', 'penne', 'fusilli', 'spag', 'spag bol']
- `gb-baked-beans`: ['beans', 'heinz beans', 'tin of beans']
- `gb-eggs`: ['boiled egg', 'egg', 'poached egg', 'scrambled egg', 'fried egg']
- `gb-cheddar`: ['cheese', 'mature cheddar', 'cathedral city']

**betterSwaps examples:**
- `gb-chips-oven` → ['gb-new-potatoes', 'gb-sweet-potato']
- `gb-white-bread` → ['gb-wholemeal-bread']
- `gb-white-rice` → ['gb-brown-rice']
- `gb-fish-fingers` → ['gb-cod-fillet', 'gb-salmon-fillet']

**New service functions** in `src/services/food-database.ts`:
- `getBetterSwaps(foodId): FoodItem[]` — resolves swap IDs to FoodItem objects
- `getFoodsByProcessingLevel(level, locale?): FoodItem[]`
- Add `processingLevel?` filter to `FoodSearchOptions` and `searchFoods()`

**New tests** in `__tests__/services/food-database.test.ts`:
- Count threshold: ≥50 → ≥140
- processingLevel: valid enum values, ≥95% coverage
- betterSwaps: all IDs reference existing foods, no self-swaps, ≥15 foods have swaps
- aliases: ≥60% of foods have at least one alias
- New categories: drink (≥10 items), condiment (≥5 items)
- Service functions: getBetterSwaps, getFoodsByProcessingLevel, searchFoods with processingLevel

### Task 3: Coach Swap Awareness (#6.22) — S

**File:** `src/services/coach.ts`

Add to system prompt (COMMUNICATION STYLE section):
```
PROCESSING AWARENESS:
- Foods have a processing level: minimally processed, processed, or ultra-processed
- When a user logs ultra-processed food, acknowledge calmly. No shame. Suggest a swap if one exists
- Frame as information: "That's ultra-processed — here's a similar option with fewer points and more protein"
- Never forbid ultra-processed foods. The method is about awareness, not restriction
```

Add `buildSwapSummary()` helper function:
- Iterates allFoods with betterSwaps, calculates points saved per serving
- Sorts by points saved descending, takes top 12
- Returns compact format: `"Fish fingers → Cod fillet (saves 73pts), Oven chips → New potatoes (saves 136pts)"`

Include swap summary in `buildFoodContext()` output as a `BETTER SWAPS` block.

## Execution Order

1. Types (`src/types/index.ts`) — add ProcessingLevel + extend FoodItem
2. Tests (`__tests__/`) — write new assertions (expect red)
3. Backfill existing 52 foods with processingLevel, betterSwaps, aliases
4. Split uk-foods.ts into 9 category files + barrel
5. Add ~100 new UK foods across category files
6. Add new service functions (food-database.ts)
7. Run tests — expect green
8. Update coach prompt (coach.ts) with processing awareness + swap summary
9. Verify: `npx tsc --noEmit` + `npx jest`

## Critical Files

- `src/types/index.ts` — FoodItem interface (lines 212-227), FoodCategory type (line 201), DietaryTag (line 229)
- `src/data/foods/uk-foods.ts` — current 52 foods, will become barrel file
- `src/services/food-database.ts` — 7 functions, allFoods array on line 13
- `src/services/coach.ts` — buildFoodContext() uses food-database + recipe-service
- `__tests__/services/food-database.test.ts` — 26 existing tests

## Architecture Rules (Do NOT Break)

- Points = calories (1:1) — never changes
- Flat FoodItem[] arrays — no database, no relational schema
- Coach is AI-first — food data surfaces through system prompt context, not complex UI
- Meal logging is manual (freetext proteinSource) — no autocomplete from food DB
- Recipes store pre-calculated ingredient points — not linked to FoodItem
- Barrel file must preserve import path: `import { ukFoods } from '../data/foods/uk-foods'`
- All new foods need: id (gb- prefix), name, locale ('GB'), category, pointsPer100g, proteinPer100g, fibrePer100g, typicalServingG, typicalServingLabel, pointsPerServing, isFreeVeg, dietaryTags
```

---

## What I'll Do Now

1. Update `ROADMAP.md` with Sprint 2B section + dashboard/dependency map changes
2. The handoff prompt above is ready to paste into a new chat
