# ReturnMethod — Strategic Roadmap (Post-Competitor Analysis)

> Generated 2026-04-02 from 107-screenshot competitor teardown.
> Maps all 9 structural gaps, 10 high-impact opportunities, and 7 must-add features to buildable sprints.
> Current state: v1.1.0, 887 tests / 50 suites, Sprint 13 + Sprint 17 complete. Phase 7 (Sprint 14+) next.

---

## Master Status Map

### 9 Structural Gaps — Coverage Assessment

| # | Gap | Status | Coverage | What Exists | What's Missing |
|---|-----|--------|----------|-------------|----------------|
| G1 | Training-Nutrition Integration | **NOT STARTED** | 0% | No workout logging exists at all | Workout logging, exercise database, training load calculation, nutrition target adjustment |
| G2 | Plateau Detection | **NOT STARTED** | 0% | Weight trend data exists in HealthKit + manual logs | Plateau detection algorithm, protocol recommendations, proactive alerts |
| G3 | Body Recomposition | **NOT STARTED** | 0% | Points system exists, protein tracking exists | Recomp goal mode, lean mass estimation, caloric cycling, body comp metrics |
| G4 | Psychological Layer | **DONE (85%)** | ████████░░ | EMA system, pattern recognition, insights engine, JITAI delivery, vulnerability windows, coach context integration, crisis detection | Mood→food correlation *display* in Progress (data exists, UI partial), long-term behavioral trend reports |
| G5 | Intermediate User | **PARTIAL (40%)** | ████░░░░░░ | 84 lessons (12 weeks including maintenance), advanced decision flows, identity-based framing | No periodization, no macro manipulation strategies, no advanced meal timing, content stops at week 12 |
| G6 | Crash Diet Prevention | **PARTIAL (50%)** | █████░░░░░ | No calorie minimums enforced, protein-first methodology, stability scores (not just weight), points ≠ restriction framing | No lean mass protection score, no rate-of-loss alerts, no "too aggressive" warnings |
| G7 | Transition Moments | **PARTIAL (60%)** | ██████░░░░ | Decision flows (I Slipped, Off Track for Days), "Return at next meal" philosophy, progressive re-entry language in coach | No formal "Return Protocol" for 7+ day lapse, no "goal achieved — now what" flow, no program completion transition |
| G8 | Recovery as First-Class | **PARTIAL (25%)** | ██░░░░░░░░ | HealthKit steps + active calories, cycle phase (energy/exercise notes per phase) | No sleep quality integration, no HRV, no deload protocols, no recovery nutrition, no training readiness score |
| G9 | Long-Term Maintenance | **PARTIAL (30%)** | ███░░░░░░░ | Week 9-12 lessons cover maintenance concepts, stability scores as non-weight metric | No "Forever Mode," no post-12-week program, no longevity/health marker tracking, no maintenance confidence score |

---

### 10 High-Impact Opportunities — Coverage Assessment

| # | Opportunity | Status | What Exists | What's Missing |
|---|-------------|--------|-------------|----------------|
| O1 | Training-Adaptive Nutrition Targets | **NOT STARTED** | BMR calculated once at onboarding. No workout data. | Everything — workout logging → training load → dynamic calorie/macro adjustment |
| O2 | Intelligent Plateau Detection | **NOT STARTED** | Weight data in HealthKit + manual logs. Pattern recognition engine exists (could be extended). | Plateau detection algorithm, multi-variable diagnosis, protocol change recommendations |
| O3 | Body Recomposition Mode | **NOT STARTED** | Protein tracking, points system. | Recomp goal type, maintenance-range caloric targets, lean mass tracking, body comp visualizations |
| O4 | "Return Protocol" — Comeback | **PARTIAL (40%)** | Decision flows handle "I slipped" and "Off track for days." Coach has context awareness. | Formal re-onboarding for 7+ day lapse users, graduated re-ramp protocol, welcome-back screen |
| O5 | Lean Mass Protection Score | **NOT STARTED** | Protein intake tracked, weight trend available. | Score calculation (protein + training + rate of loss + deficit depth), alert UI, coach integration |
| O6 | Transition Protocols | **PARTIAL (30%)** | "Return at next meal" philosophy embedded. Week 12 lessons discuss maintenance. | Goal-achieved flow, program-completed flow, goal-shift wizard, life-event protocols |
| O7 | Contextual Behavioral Intelligence | **DONE (80%)** | EMA check-ins, pattern recognition (mood→food, context→slip, energy→meal quality), insights engine, JITAI delivery, vulnerability windows. | Long-term trend visualization, "Your Behavioral Map" summary screen, sharing insights with coach on demand |
| O8 | Weekly Body Composition Report | **NOT STARTED** | Weight trend data, stability scores, protein tracking, lesson completion data. | Weekly digest generation, body comp estimation, training volume tracking, "3 wins + 1 focus" format |
| O9 | AI-Augmented Coaching | **DONE (75%)** | Claude API with full context (EMA, patterns, cycle, swaps, work schedule, dietary prefs). Crisis detection. Suggestion chips. Action cards. | Coach doesn't reference patterns proactively enough. No coach-initiated check-ins. No multi-turn memory of user's specific goals/blockers across sessions. |
| O10 | "Forever Mode" | **NOT STARTED** | Week 9-12 maintenance lessons exist. Stability scores provide non-weight metrics. | Dedicated maintenance mode activation, shifted goals (performance/longevity), new lesson content post-12, health marker tracking |

---

### 7 Must-Add Features — Coverage Assessment

| # | Feature | Status | What Exists | Gap |
|---|---------|--------|-------------|-----|
| M1 | Food database + barcode scan | **DONE (85%)** | 344 UK foods, search, filter, points, processing levels, swap intelligence, barcode scanner (expo-camera + EAN/UPC/Code128), Open Food Facts API (lookupBarcode), user-created foods CRUD (MMKV encrypted), search merges user foods + UK foods | No "My Foods" management screen (view/edit saved user foods), 344 local foods small vs competitors' millions |
| M2 | Workout logging | **NOT STARTED** | Nothing | Exercise database, set/rep/weight logging, workout templates, PR tracking |
| M3 | Adaptive calorie/macro targets | **NOT STARTED** | BMR calculated once. Points budget static. | Weekly recalculation from weigh-in trend, training load adjustment, metabolic adaptation detection |
| M4 | Progress photos | **NOT STARTED** | Photo meal logging exists (expo-image-picker already installed) | Monthly prompted photos, before/after side-by-side, private encrypted storage, timeline view |
| M5 | Weekly summary with insight | **PARTIAL (20%)** | Pattern insights exist. Stability scores exist. Morning briefing notification template exists. | Consolidated weekly report screen, "3 wins + 1 focus" format, trend arrows, shareable card |
| M6 | Apple Health / Wearable sync | **DONE (70%)** | HealthKit weight read/write, steps, active calories. Health Connect Android stub. | No sleep data, no HRV, no resting heart rate, no workout import from Apple Health |
| M7 | Transition protocols | **PARTIAL (30%)** | Decision flows for slips. Coach context. | Formal goal-achieved protocol, comeback protocol, goal-shift wizard |

---

## The Strategic Tension

> **Core question: Stay pure on behavior/psychology (where ReturnMethod is genuinely differentiated) or expand into tracking (where the market expects parity)?**

### Resolution: **Behavioral-First, Tracking-Second**

ReturnMethod's moat is the psychological layer — EMA, pattern recognition, JITAI, crisis detection, observation-only insights. No competitor has this. Adding workout logging and barcode scanning makes ReturnMethod another tracker. The strategy should be:

1. **Phase 7 (Sprint 14-16):** Deepen the behavioral moat + add lightweight tracking that feeds it
2. **Phase 8 (Sprint 17-20):** Add table-stakes tracking (barcode, progress photos, weekly reports)
3. **Phase 9 (Sprint 21-24):** Build the training-nutrition integration as a premium differentiator
4. **Phase 10 (Sprint 25+):** Forever Mode + advanced intelligence

**Key principle:** Every tracking feature must feed the behavioral intelligence engine. Barcode scanning isn't just convenience — it's higher-fidelity data for pattern recognition. Workout logging isn't just a feature — it's context for "you tend to overeat on rest days."

---

## Phased Roadmap

---

### PHASE 7: Behavioral Moat + Lightweight Tracking (Sprint 14-16)

**Theme:** Deepen what makes ReturnMethod unique. Add the cheapest tracking features that create the most behavioral signal.

**Timeline:** ~6-8 weeks

#### Sprint 14 — Plateau Intelligence + Weekly Report (3 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 7.1 | **Plateau detection algorithm** — Monitor weight trend over rolling 21-day window. Detect plateau (≤0.2kg change over 14+ days with consistent logging). Multi-variable check: are points on target? protein adequate? sleep/stress from EMA? Surface proactive "Your weight has been stable for 3 weeks — here's what the data suggests" insight. | G2, O2 | L | Weight data (HealthKit + manual), pattern recognition engine (extend) |
| 7.2 | **Plateau protocol recommendations** — When plateau detected, generate a specific 2-week protocol: (a) diet break option (maintenance calories for 1 week), (b) meal timing shift, (c) protein increase, (d) "this is actually maintenance — congratulations." Coach context updated with plateau status. | G2, O2 | M | 7.1 |
| 7.3 | **Weekly summary report** — New screen: `app/weekly-report.tsx`. Triggered every Sunday or on-demand from Progress. Shows: weight trend arrow, points adherence %, protein consistency %, top pattern insight of the week, stability score trends, "3 wins" (auto-detected from logs) + "1 focus" (from patterns). Shareable as image card. | M5, O8 | L | Pattern insights, daily logs, stability scores |
| 7.4 | **Weekly report notification** — Sunday evening notification: "Your weekly report is ready." Tapping opens report screen. | M5 | S | 7.3, notification infrastructure |
| 7.5 | **Plateau + weekly report tests** — TDD. Target: 25+ tests across plateau detection, protocol generation, weekly report data assembly. | — | M | 7.1, 7.2, 7.3 |

**Sprint 14 total: 2L + 2M + 1S = ~3 weeks**

---

#### Sprint 15 — Return Protocol + Transition Engine (2 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 7.6 | **Lapse detection** — Track consecutive days without meal logging. After 3 days: coach message "No pressure — whenever you're ready." After 7 days: trigger Return Protocol on next open. | G7, O4 | M | Daily log data, notification infrastructure |
| 7.7 | **Return Protocol screen** — `app/return-protocol.tsx`. Warm welcome-back flow (not onboarding). Shows: days away, last logged weight, 3-step re-ramp (Day 1: just log one meal, Day 2: hit protein target, Day 3: full structure). No shame. "You're here. That's the method working." Adjusts points budget if weight changed. | G7, O4 | L | 7.6, user profile, daily logs |
| 7.8 | **Goal-achieved transition** — When weight reaches target (within 1kg), surface "goal achieved" card on Home. Offer: (a) set new target, (b) enter maintenance mode, (c) shift to body composition focus. Coach congratulates and explains maintenance. | G7, G9, O6, O10 | M | Weight tracking, user profile |
| 7.9 | **Program completion transition** — When Week 12 Day 7 lesson is completed, surface "What's next?" card. Options: (a) revisit favourite lessons, (b) enter maintenance rhythm, (c) explore community. No dead end. | G7, O6 | S | Lesson completion tracking |
| 7.10 | **Transition + return tests** — TDD. Target: 20+ tests. | — | M | 7.6-7.9 |

**Sprint 15 total: 1L + 3M + 1S = ~2 weeks**

---

#### Sprint 16 — Progress Photos + Rate-of-Loss Protection (2 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 7.11 | **Progress photos** — Monthly prompted photo (front/side). `expo-image-picker` already installed. Encrypted local storage (HIPAA — no cloud upload). Timeline view in Progress tab. Before/after side-by-side comparison. Private by default. Optional reminder notification. | M4, G3 | L | expo-image-picker (installed), secure-storage |
| 7.12 | **Rate-of-loss alerts** — If weight dropping >1kg/week for 2+ consecutive weeks, surface gentle alert: "You're losing weight quickly. Rapid loss can include muscle. Consider increasing protein or slowing your deficit." Coach context updated. | G6, O5 | M | Weight tracking data |
| 7.13 | **Lean mass protection score (v1)** — Simple composite score (0-100) based on: protein adequacy (% of target), rate of weight loss (penalize >1kg/wk), meal consistency (% of days with 3+ meals). Display on Progress tab as a gauge. Coach references it. | G6, O5 | M | Protein tracking, weight tracking, daily logs |
| 7.14 | **Progress photo + protection tests** — TDD. Target: 15+ tests. | — | S | 7.11-7.13 |

**Sprint 16 total: 1L + 2M + 1S = ~2 weeks**

---

### Phase 7 Summary

| Metric | Value |
|--------|-------|
| Sprints | 14, 15, 16 |
| Duration | ~6-8 weeks |
| New tests | ~60+ |
| Gaps addressed | G2 (Plateau), G6 (Crash Diet), G7 (Transitions), G9 (Maintenance — partial) |
| Opportunities addressed | O2 (Plateau Detection), O4 (Return Protocol), O5 (Lean Mass — v1), O6 (Transitions), O8 (Weekly Report) |
| Must-adds addressed | M4 (Progress Photos), M5 (Weekly Summary) |
| Strategic value | **Deepens behavioral moat.** Plateau detection + Return Protocol + weekly reports are coach-like features no competitor offers. Progress photos are table stakes. Lean mass score is a category differentiator. |

---

### PHASE 8: Table-Stakes Tracking (Sprint 17-20)

**Theme:** Close feature parity gaps that cause churn. Every feature feeds the behavioral engine.

**Timeline:** ~8-10 weeks

#### Sprint 17 — Food Database Expansion + Barcode (3 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 8.1 | **Open Food Facts API integration** — `src/services/food-api.ts`. Search endpoint for UK products. Map OFF response to `FoodItem` type. Cache results locally (7-day TTL). Fallback to local 344-food database when offline. Rate limiting. | M1 | L | Food database types, network layer |
| 8.2 | **Barcode scanner** — `expo-camera` or `expo-barcode-scanner`. Scan → look up in Open Food Facts by barcode → return `FoodItem`. Quick-add to meal log. Camera permission flow (explain why before requesting). Graceful fallback if denied. | M1 | L | 8.1 |
| 8.3 | **User-created foods** — "Can't find it? Add your own." Form: name, serving size, calories (→ points), protein. Saved to local encrypted storage. Searchable alongside database foods. | M1 | M | Food database service |
| 8.4 | **Food database tests** — TDD. Target: 20+ tests (API integration, barcode lookup, user food CRUD, offline fallback). | — | M | 8.1-8.3 |

**Sprint 17 total: 2L + 2M = ~3 weeks**

---

#### Sprint 18 — Adaptive Targets (2 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 8.5 | **Adaptive target algorithm** — `src/services/adaptive-targets.ts`. Weekly recalculation every Monday from: (a) 7-day weigh-in trend (exponential moving average), (b) actual points consumed vs budget, (c) weight change rate vs expected. If losing faster than expected → slight surplus adjustment. If stalled → slight deficit adjustment. MacroFactor-inspired but simpler. | M3, G2 | L | Weight data, daily log data, onboarding algorithm |
| 8.6 | **Adaptive target UI** — Home screen shows updated points budget with "adjusted" badge when target changes. Tap to see explanation: "Based on your last 2 weeks, we've adjusted your target from X to Y." Coach explains the change conversationally. Settings: "Auto-adjust targets" toggle (default ON). | M3 | M | 8.5 |
| 8.7 | **Adaptive target tests** — TDD. Target: 15+ tests (recalculation scenarios, edge cases, toggle behavior). | — | S | 8.5, 8.6 |

**Sprint 18 total: 1L + 1M + 1S = ~2 weeks**

---

#### Sprint 19 — Sleep + Recovery Data (2 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 8.8 | **Sleep data from HealthKit** — Extend `health-data.ios.ts` to read sleep analysis (time in bed, time asleep, sleep stages if available). Display on Progress tab: "Last night: Xh Ym." 7-day sleep trend. | G8, M6 | M | HealthKit integration (exists) |
| 8.9 | **Sleep → behavioral intelligence** — Feed sleep duration into EMA context tags (`well_rested` / `sleep_deprived` based on <6h threshold). Pattern recognition: detect "poor sleep → overeating next day" correlation. Coach context: include sleep summary. | G8, O7 | M | 8.8, EMA system, pattern recognition |
| 8.10 | **Recovery readiness score (v1)** — Simple daily score based on: sleep hours, EMA energy rating, days since last high-activity day (from active calories), stress level from EMA. Display as "Recovery" card on Home. Not prescriptive — observational: "Your recovery signals suggest a lighter day might feel good." | G8 | L | 8.8, 8.9, EMA data, active calories |
| 8.11 | **Sleep + recovery tests** — TDD. Target: 15+ tests. | — | S | 8.8-8.10 |

**Sprint 19 total: 1L + 2M + 1S = ~2 weeks**

---

#### Sprint 20 — Coach Memory + Proactive Coaching (2 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 8.12 | **Coach conversation persistence (enhanced)** — Sprint 13 adds basic persistence. This sprint adds: conversation summarization (every 20 messages, generate a summary stored separately), user goal/blocker extraction (coach notes "user is struggling with evening snacking" as a persistent fact). Summaries fed into system prompt for continuity. | O9 | L | Coach persistence (Sprint 13), Claude API |
| 8.13 | **Coach proactive check-ins** — Coach can initiate conversation based on: (a) plateau detected, (b) pattern insight generated, (c) 3-day no-logging lapse, (d) goal milestone approaching. Surfaces as a notification → opens coach with pre-loaded context message. | O9 | M | Pattern recognition, plateau detection (7.1), notifications |
| 8.14 | **Coach pattern referencing** — Enhance system prompt so coach naturally references detected patterns: "I noticed you've been finding Tuesday evenings tricky — want to talk through a plan for tonight?" Currently patterns are in context but coach doesn't reference them proactively enough. | O9, O7 | M | Pattern insights, coach system prompt |
| 8.15 | **Coach enhancement tests** — TDD. Target: 15+ tests. | — | S | 8.12-8.14 |

**Sprint 20 total: 1L + 2M + 1S = ~2 weeks**

---

### Phase 8 Summary

| Metric | Value |
|--------|-------|
| Sprints | 17, 18, 19, 20 |
| Duration | ~8-10 weeks |
| New tests | ~65+ |
| Gaps addressed | G2 (Plateau — adaptive), G8 (Recovery — sleep + readiness), M1 (Food DB), M3 (Adaptive targets), M6 (Sleep sync) |
| Opportunities addressed | O7 (Behavioral Intelligence — sleep), O8 (Weekly Report — enhanced data), O9 (AI Coaching — memory + proactive) |
| Must-adds addressed | M1 (Barcode + API), M3 (Adaptive Targets), M6 (Sleep data) |
| Strategic value | **Closes table-stakes gaps.** Barcode scanning and adaptive targets are now expected. Sleep data feeds the behavioral engine (not just a number). Coach memory creates the "it knows me" feeling that drives retention. |

---

### PHASE 9: Training-Nutrition Integration (Sprint 21-24)

**Theme:** Build the moat the competitor analysis identified as the #1 industry gap. This is the category-defining feature.

**Timeline:** ~8-12 weeks

> **STRATEGIC NOTE:** This is the most complex phase. It requires workout logging infrastructure that doesn't exist. The decision to build this should be validated with user demand data from Phase 7-8 analytics. If users aren't asking for workout logging, this phase should be reconsidered in favor of deepening the behavioral/nutrition side.

#### Sprint 21 — Workout Logging Foundation (3 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 9.1 | **Exercise database** — `src/data/exercises/`. 80-100 common exercises (compound + isolation). Types: `Exercise` (id, name, muscleGroups, category: push/pull/legs/core/cardio, equipment). Searchable. | G1, M2 | L | New type definitions |
| 9.2 | **Workout logging service** — `src/services/workout.ts`. Types: `WorkoutLog` (date, exercises, duration, RPE), `ExerciseSet` (weight, reps, RPE). CRUD operations. Storage in encrypted MMKV (body data = PHI-adjacent). | G1, M2 | L | 9.1, secure storage |
| 9.3 | **Workout logging UI** — New tab or Eat tab expansion. Quick log: select exercises → enter sets/reps/weight → save. Workout templates ("Last Tuesday's workout"). Timer. Minimal, not gym-bro — calm, quiet, same design language. | G1, M2 | XL | 9.1, 9.2 |
| 9.4 | **Apple Health workout import** — Read workout data from HealthKit (type, duration, calories). Auto-populate workout log for users who use Apple Watch. Reduces manual entry friction. | G1, M6 | M | HealthKit integration, 9.2 |
| 9.5 | **Workout tests** — TDD. Target: 25+ tests. | — | M | 9.1-9.4 |

**Sprint 21 total: 2L + 1XL + 2M = ~3 weeks**

---

#### Sprint 22 — Training Load + Nutrition Connection (3 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 9.6 | **Training load calculation** — `src/services/training-load.ts`. Weekly volume (sets × weight), RPE-weighted load, muscle group distribution. Rolling 7-day and 28-day load averages. Acute:chronic workload ratio (injury risk signal). | G1, O1 | L | 9.2 |
| 9.7 | **Training-adaptive nutrition targets** — Extend adaptive target algorithm (8.5) with training load input. High-volume training day → +10-15% calorie target, +20g protein. Rest day → standard target. Carb timing suggestion: more carbs around training. | G1, O1 | L | 9.6, 8.5 (adaptive targets) |
| 9.8 | **Training-nutrition UI** — Home screen: "Training day — your protein target is higher today." Progress tab: training volume trend alongside weight trend. Coach context: includes training load + nutrition adjustment rationale. | G1, O1 | M | 9.6, 9.7 |
| 9.9 | **Training-nutrition tests** — TDD. Target: 20+ tests. | — | M | 9.6-9.8 |

**Sprint 22 total: 2L + 2M = ~3 weeks**

---

#### Sprint 23 — Body Recomposition Mode (2 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 9.10 | **Recomp goal type** — New option in onboarding/settings: "Improve body composition" alongside "Lose weight" and "Maintain." Sets calorie target at maintenance (not deficit). Protein target elevated (+0.3g/kg). Messaging: "The scale may not move much. That's the point." | G3, O3 | M | Onboarding, adaptive targets |
| 9.11 | **Lean mass estimation (v2)** — Enhanced from v1 (7.13). Navy method body fat % estimation (waist + neck measurements, optional). If measurements not provided, estimate from protein intake + training frequency + rate of weight change. Display on Progress: estimated lean mass vs fat mass trend. | G3, O3, O5 | L | 7.13 (lean mass v1), body measurements input |
| 9.12 | **Body recomp report** — Weekly report (extends 7.3) for recomp users: estimated lean mass change, training volume trend, protein consistency, "your body is changing even if the scale isn't." | G3, O3, O8 | M | 9.11, 7.3 |
| 9.13 | **Recomp tests** — TDD. Target: 15+ tests. | — | S | 9.10-9.12 |

**Sprint 23 total: 1L + 2M + 1S = ~2 weeks**

---

#### Sprint 24 — Recovery Protocols + Training Readiness (2 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 9.14 | **Training readiness score** — Enhanced from recovery score (8.10). Inputs: sleep quality, EMA energy + stress, days since last hard session, acute:chronic workload ratio. Output: "Ready to push," "Moderate day," "Recovery day." Displayed on Home before workout. | G8 | L | 8.10, 9.6, 8.8 |
| 9.15 | **Deload recommendations** — After 4 consecutive weeks of increasing training load, suggest a deload week: "Your training volume has been climbing. A lighter week helps your body adapt." Auto-adjust nutrition slightly (maintenance calories during deload). | G8 | M | 9.6 (training load) |
| 9.16 | **Recovery nutrition protocols** — Post-workout nutrition suggestions based on session type. Heavy resistance: "Protein + carbs within 2 hours." Light cardio: "Normal meal timing is fine." Surfaced as coach context + optional notification. | G8 | M | 9.2, food database |
| 9.17 | **Recovery + readiness tests** — TDD. Target: 15+ tests. | — | S | 9.14-9.16 |

**Sprint 24 total: 1L + 2M + 1S = ~2 weeks**

---

### Phase 9 Summary

| Metric | Value |
|--------|-------|
| Sprints | 21, 22, 23, 24 |
| Duration | ~8-12 weeks |
| New tests | ~75+ |
| Gaps addressed | G1 (Training-Nutrition — **the big one**), G3 (Body Recomp), G8 (Recovery — complete) |
| Opportunities addressed | O1 (Training-Adaptive Targets), O3 (Recomp Mode), O5 (Lean Mass — v2) |
| Must-adds addressed | M2 (Workout Logging) |
| Strategic value | **Category-defining.** First app where training and nutrition talk to each other. Recomp mode captures an orphaned user segment. Recovery protocols complete the picture. This phase is the #1 long-term differentiator but highest complexity. |

---

### PHASE 10: Forever Mode + Advanced Intelligence (Sprint 25-28)

**Theme:** Solve the unsolvable — long-term retention after goal achievement. Make the app permanent health infrastructure.

**Timeline:** ~8-10 weeks

#### Sprint 25 — Forever Mode Foundation (3 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 10.1 | **Maintenance mode activation** — When user hits goal weight (or manually selects), app transitions to "Maintenance" mode. Points budget set to maintenance. Messaging shifts: "You're in rhythm. Let's keep it that way." Home screen adapts: less urgency, more celebration. | G9, O10 | L | Goal-achieved transition (7.8), adaptive targets |
| 10.2 | **Post-12-week lesson content** — Weeks 13-16 (16 lessons): Advanced behavioral patterns, seasonal eating, social mastery, travel protocols, stress inoculation, identity consolidation. Unlocked in maintenance mode. | G5, G9, O10 | L | Lesson system, maintenance mode |
| 10.3 | **Performance goals** — New goal types beyond weight: "Hit a strength PR," "Maintain for 6 months," "Improve sleep consistency," "Increase daily steps to X." Each has its own tracking metric and celebration. | G9, O10 | M | Training data (if available), HealthKit data |
| 10.4 | **Maintenance confidence score** — Rolling 30-day score: weight stability (within ±1kg of goal), consistency of logging, protein adherence, pattern stability. Displayed on Progress. "You've been in rhythm for 47 days." | G9, O10 | M | Weight data, daily logs, patterns |
| 10.5 | **Forever mode tests** — TDD. Target: 20+ tests. | — | M | 10.1-10.4 |

**Sprint 25 total: 2L + 3M = ~3 weeks**

---

#### Sprint 26 — Advanced Behavioral Intelligence (2 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 10.6 | **Behavioral trend map** — `app/behavioral-map.tsx`. Visual summary of all detected patterns over time. Shows: top vulnerability windows, strongest correlations (stress→snacking, sleep→energy), seasonal trends, improvement over time ("This pattern was detected 12 times in month 1, 3 times in month 3"). | O7, G4 | L | Pattern recognition data (long-term) |
| 10.7 | **Coach-initiated behavioral reviews** — Monthly, coach summarizes: "Here's what I've noticed about your patterns this month." Generated from pattern data, not generic. User can respond and discuss. | O9, O7 | M | Coach memory (8.12), pattern recognition |
| 10.8 | **Intermediate user content** — Advanced lessons on: macro cycling, diet breaks, refeed strategies, advanced meal timing, carb periodization. Positioned as "Level 2" content for users past week 12. | G5 | L | Lesson system, forever mode |
| 10.9 | **Advanced intelligence tests** — TDD. Target: 15+ tests. | — | S | 10.6-10.8 |

**Sprint 26 total: 2L + 1M + 1S = ~2 weeks**

---

#### Sprint 27 — Life Event Protocols (2 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 10.10 | **Life event protocols** — `src/data/protocols/`. Travel protocol (how to eat on the road). Illness protocol (recovery nutrition, don't track calories when sick). New job protocol (meal prep adjustments). Holiday protocol (social eating strategies). Each is a 3-5 step guided flow like decision flows. | G7, O6 | L | Decision flow infrastructure |
| 10.11 | **Goal-shift wizard** — User wants to change goal (lose → maintain, maintain → recomp, recomp → cut). Guided transition: recalculates targets, adjusts messaging, preserves history. No "start over" feeling. | G7, O6 | M | Adaptive targets, goal types |
| 10.12 | **Protocol tests** — TDD. Target: 15+ tests. | — | S | 10.10-10.11 |

**Sprint 27 total: 1L + 1M + 1S = ~2 weeks**

---

#### Sprint 28 — Health Markers + Longevity (2 weeks)

| ID | Task | Gap/Opp | Size | Dependencies |
|----|------|---------|------|--------------|
| 10.13 | **Health marker tracking** — Optional manual entry: blood pressure, resting heart rate, blood glucose, cholesterol (from lab results). Trend visualization on Progress. Not diagnostic — observational: "Your resting heart rate has been trending down over 3 months." | G9, O10 | M | Progress screen, encrypted storage |
| 10.14 | **HRV integration** — Read HRV from HealthKit (if Apple Watch). Feed into recovery readiness score. Display trend. Correlate with behavioral patterns. | G8, M6 | M | HealthKit, recovery score |
| 10.15 | **Longevity dashboard** — Synthesis screen for Forever Mode users: health markers, body comp trends, behavioral stability, consistency over months. The "I'm healthy and staying that way" view. | G9, O10 | L | 10.13, 10.14, maintenance confidence score |
| 10.16 | **Health marker tests** — TDD. Target: 15+ tests. | — | S | 10.13-10.15 |

**Sprint 28 total: 1L + 2M + 1S = ~2 weeks**

---

### Phase 10 Summary

| Metric | Value |
|--------|-------|
| Sprints | 25, 26, 27, 28 |
| Duration | ~8-10 weeks |
| New tests | ~65+ |
| Gaps addressed | G5 (Intermediate User — complete), G7 (Transitions — complete), G9 (Maintenance — complete) |
| Opportunities addressed | O6 (Transition Protocols — complete), O7 (Behavioral Intelligence — complete), O10 (Forever Mode — complete) |
| Strategic value | **Solves the industry's retention endgame.** No competitor has a compelling product for the user who has succeeded. Forever Mode converts "I pay while I'm trying" to "I pay because this is part of my identity." |

---

## Complete Gap Closure Map

| Gap | Phase 7 | Phase 8 | Phase 9 | Phase 10 | Final Coverage |
|-----|---------|---------|---------|----------|---------------|
| G1: Training-Nutrition | — | — | **FULL** (Sprint 21-22) | — | 100% |
| G2: Plateau | **FULL** (Sprint 14) | Enhanced (Sprint 18) | — | — | 100% |
| G3: Body Recomp | — | — | **FULL** (Sprint 23) | — | 100% |
| G4: Psychological | Already 85% | Sleep context (Sprint 19) | — | Behavioral map (Sprint 26) | 100% |
| G5: Intermediate | — | — | — | **FULL** (Sprint 26) | 100% |
| G6: Crash Diet | **FULL** (Sprint 16) | — | — | — | 100% |
| G7: Transitions | **CORE** (Sprint 15) | — | — | **FULL** (Sprint 27) | 100% |
| G8: Recovery | — | Sleep (Sprint 19) | **FULL** (Sprint 24) | HRV (Sprint 28) | 100% |
| G9: Maintenance | Partial (Sprint 15) | — | — | **FULL** (Sprint 25-28) | 100% |

| Opportunity | Phase 7 | Phase 8 | Phase 9 | Phase 10 | Final Coverage |
|-------------|---------|---------|---------|----------|---------------|
| O1: Training-Adaptive Targets | — | — | **FULL** (Sprint 22) | — | 100% |
| O2: Plateau Detection | **FULL** (Sprint 14) | — | — | — | 100% |
| O3: Body Recomp Mode | — | — | **FULL** (Sprint 23) | — | 100% |
| O4: Return Protocol | **FULL** (Sprint 15) | — | — | — | 100% |
| O5: Lean Mass Score | v1 (Sprint 16) | — | v2 (Sprint 23) | — | 100% |
| O6: Transition Protocols | Core (Sprint 15) | — | — | **FULL** (Sprint 27) | 100% |
| O7: Behavioral Intelligence | Already 80% | Sleep (Sprint 19) | — | **FULL** (Sprint 26) | 100% |
| O8: Weekly Report | **FULL** (Sprint 14) | Enhanced (Sprint 23) | — | — | 100% |
| O9: AI Coaching | Already 75% | **FULL** (Sprint 20) | — | Enhanced (Sprint 26) | 100% |
| O10: Forever Mode | — | — | — | **FULL** (Sprint 25-28) | 100% |

| Must-Add | Phase 7 | Phase 8 | Phase 9 | Phase 10 | Final Coverage |
|----------|---------|---------|---------|----------|---------------|
| M1: Food DB + Barcode | — | **FULL** (Sprint 17) | — | — | 100% |
| M2: Workout Logging | — | — | **FULL** (Sprint 21) | — | 100% |
| M3: Adaptive Targets | — | **FULL** (Sprint 18) | Enhanced (Sprint 22) | — | 100% |
| M4: Progress Photos | **FULL** (Sprint 16) | — | — | — | 100% |
| M5: Weekly Summary | **FULL** (Sprint 14) | — | — | — | 100% |
| M6: Wearable Sync | Already 70% | Sleep (Sprint 19) | Workouts (Sprint 21) | HRV (Sprint 28) | 100% |
| M7: Transition Protocols | Core (Sprint 15) | — | — | **FULL** (Sprint 27) | 100% |

---

## Dependency Chain (Critical Path)

```
Sprint 13 (Investor Demo — CURRENT)
  │
  ├─→ Phase 7: Behavioral Moat
  │    Sprint 14: Plateau + Weekly Report
  │    Sprint 15: Return Protocol + Transitions (depends on: notification infra ✅)
  │    Sprint 16: Progress Photos + Lean Mass v1
  │
  ├─→ Phase 8: Table Stakes
  │    Sprint 17: Barcode + Food API (independent — can start anytime)
  │    Sprint 18: Adaptive Targets (depends on: weight trend data)
  │    Sprint 19: Sleep + Recovery (depends on: HealthKit ✅)
  │    Sprint 20: Coach Memory (depends on: Sprint 13 coach persistence)
  │
  ├─→ Phase 9: Training-Nutrition (THE MOAT)
  │    Sprint 21: Workout Logging (independent foundation)
  │    Sprint 22: Training Load → Nutrition (depends on: 21 + 18)
  │    Sprint 23: Body Recomp (depends on: 22 + 16.lean-mass-v1)
  │    Sprint 24: Recovery Protocols (depends on: 22 + 19)
  │
  └─→ Phase 10: Forever Mode
       Sprint 25: Maintenance Mode (depends on: 15.goal-achieved + 18.adaptive)
       Sprint 26: Advanced Intelligence (depends on: pattern data maturity)
       Sprint 27: Life Event Protocols (depends on: decision flow infra ✅)
       Sprint 28: Health Markers + Longevity (depends on: 25)
```

**Parallelization opportunities:**
- Sprint 17 (Barcode) can run in parallel with Sprint 14-15 (different domains)
- Sprint 19 (Sleep) can run in parallel with Sprint 18 (Adaptive Targets)
- Sprint 27 (Life Events) can run in parallel with Sprint 26 (Advanced Intelligence)

---

## Estimated Total Effort

| Phase | Sprints | Duration | New Tests | Cumulative Tests |
|-------|---------|----------|-----------|------------------|
| Current | Sprint 13 | 2-3 weeks | ~30 | ~800 |
| Phase 7 | Sprint 14-16 | 6-8 weeks | ~60 | ~860 |
| Phase 8 | Sprint 17-20 | 8-10 weeks | ~65 | ~925 |
| Phase 9 | Sprint 21-24 | 8-12 weeks | ~75 | ~1000 |
| Phase 10 | Sprint 25-28 | 8-10 weeks | ~65 | ~1065 |
| **Total** | **16 sprints** | **~30-43 weeks** | **~295** | **~1065** |

---

## Decision Gates

Before committing to each phase, validate with data:

| Gate | Question | Data Source | Go/No-Go Criteria |
|------|----------|-------------|-------------------|
| Phase 8 entry | Are users hitting plateau and churning? | PostHog retention + weekly report engagement | >20% of week-4+ users plateau without action |
| Phase 9 entry | Do users want workout logging in THIS app? | In-app survey, coach conversation analysis, App Store reviews | >30% of active users mention fitness/training |
| Phase 10 entry | Do goal-achievers churn? | PostHog cohort: users who hit target weight | >50% churn within 30 days of goal achievement |

---

## What This Roadmap Does NOT Include (Conscious Exclusions)

| Excluded | Why |
|----------|-----|
| Leaderboards | Toxic in weight/body comp context — creates shame |
| Points/XP gamification | Infantilizing; rewards app opens, not progress |
| Social friend feeds | Low engagement, high noise — community forum is sufficient |
| Food morality colours (red/green for food) | Core brand principle — never |
| Streak mechanics | Anti-pattern for vulnerable users — consistency score instead |
| Calorie "remaining" framing | Encourages restriction mentality |
| Human coaching marketplace | Doesn't scale; AI coaching is the play |
| Body type / somatotype features | Pseudoscience — rejected in research phase |

---

*This roadmap addresses all 9 structural gaps, all 10 high-impact opportunities, and all 7 must-add features identified in the 107-screenshot competitor analysis. Every gap reaches 100% coverage by Phase 10. Total: 64 tasks across 16 sprints.*
