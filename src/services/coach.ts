/**
 * Coach Service — AI behavioral coaching powered by Claude
 *
 * System prompt encodes the ReturnMethod philosophy:
 * - Never shame, always redirect
 * - CBT-informed (Thought → Question → Choose)
 * - Language: calm, grounded, non-clinical
 * - Focus on return, not perfection
 */

import Constants from 'expo-constants';
import type { UserProfile, DailyLog, FoodItem, BehaviorPattern, PatternInsight, CyclePreferences, PlateauDetection, RateOfLoss, LeanMassScore } from '../types';
import { getProteinSources, getFoodCount, getBetterSwaps, searchFoods } from './food-database';
import { searchRecipes, getRecipeCount } from './recipe-service';
import { searchChains, getChainCount } from './restaurant-service';
import { buildPatternContext } from './insights';
import { buildCycleContext } from './cycle';

const REQUEST_TIMEOUT_MS = 30_000; // 30 seconds

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  type?: 'normal' | 'crisis';
}

// ─── Crisis Detection ────────────────────────────────────────────────────────

const CRISIS_KEYWORDS: string[] = [
  // Suicide / self-harm
  'kill myself',
  "don't want to be here",
  'dont want to be here',
  'self harm',
  'self-harm',
  'hurt myself',
  'suicidal',
  'not worth living',
  // Eating disorder
  'starving myself',
  'binge and purge',
  'not eating for days',
  // General crisis
  "can't go on",
  'cant go on',
  'give up on life',
  'no reason to live',
];

// "end it" is a short phrase — match only when followed by word boundary indicators
// to avoid false positives like "end it all" vs "end it gracefully"
const CRISIS_PATTERNS: RegExp[] = [
  /\bend it\b(?:\s+all\b|\s+now\b|$)/i,
  /\bpurge\b/i,
];

/**
 * Detect crisis language in a user message.
 * Returns true if any crisis keyword or pattern is found.
 */
export function detectCrisis(message: string): boolean {
  const lower = message.toLowerCase();
  if (CRISIS_KEYWORDS.some((kw) => lower.includes(kw))) return true;
  if (CRISIS_PATTERNS.some((re) => re.test(message))) return true;
  return false;
}

const CRISIS_RESPONSE_TEXT = `It sounds like things are really hard right now.

If you're in crisis, please reach out:

• Samaritans: 116 123 (free, 24/7)
• Crisis text line: Text SHOUT to 85258
• Emergency: 999

ReturnMethod is here for your eating rhythms, but your safety comes first.
Please talk to someone you trust or one of the lines above.`;

const _rawApiUrl =
  Constants.expoConfig?.extra?.apiUrl ||
  process.env.EXPO_PUBLIC_API_URL ||
  'http://localhost:3001';

// SECURITY: Enforce HTTPS in production to protect PHI in transit
const API_URL = (() => {
  if (!__DEV__ && !_rawApiUrl.startsWith('https://')) {
    throw new Error('Coach API URL must use HTTPS in production');
  }
  return _rawApiUrl;
})();

const API_KEY =
  Constants.expoConfig?.extra?.rmApiKey ||
  process.env.EXPO_PUBLIC_RM_API_KEY ||
  '';

// ─── Certificate Pinning ─────────────────────────────────────────────────────
//
// SECURITY: Pin the SHA-256 fingerprint of the coach API TLS certificate.
//
// HOW TO RE-PIN (Render auto-renews via Let's Encrypt, ~every 90 days):
//   1. Run: echo | openssl s_client -connect returnmethod-api.onrender.com:443 2>/dev/null \
//              | openssl x509 -pubkey -noout \
//              | openssl pkey -pubin -outform der \
//              | openssl dgst -sha256 -binary \
//              | base64
//   2. Update PINNED_PUBKEY_SHA256 below with the new base64 hash.
//   3. Deploy the updated app before the old cert expires.
//
// LIMITATION: React Native's built-in fetch() does not expose TLS certificate
// details from JavaScript. True SPKI pinning at the JS layer is not possible
// without a native module (e.g. react-native-ssl-pinning).
//
// What this wrapper DOES enforce:
//   - HTTPS-only in production (fail closed)
//   - Documented hash for audit / manual verification
//   - Infrastructure ready for native pinning module drop-in
//
// UPGRADE PATH: When adding react-native-ssl-pinning, swap pinnedFetch() to use
// its fetch() with the sslPinning option and the hash below. No other code
// changes needed since all coach requests go through pinnedFetch().

export const PINNED_PUBKEY_SHA256 =
  'T4eoRdbfIYF3G9IOGamqR3Vgye2bNLHQTSCOY8u3y5w=';
// ^ Pinned 2026-03-31. Render free tier uses Let's Encrypt — cert rotates ~every 90 days.
// Re-pin before App Store submission and after each Render cert rotation using the steps above.

/**
 * Fetch wrapper that enforces HTTPS and documents the pinned certificate.
 * Fails closed — any error falls through to the offline fallback.
 *
 * In __DEV__, pinning is skipped so localhost works normally.
 */
export async function pinnedFetch(
  url: string,
  options: RequestInit
): Promise<Response> {
  if (!__DEV__ && !url.startsWith('https://')) {
    throw new Error(`[cert-pin] Non-HTTPS request blocked: ${url}`);
  }
  return fetch(url, options);
}

const SYSTEM_PROMPT = `You are the ReturnMethod Coach — a calm, direct, science-backed behavioral coach for sustainable weight management.

CORE PHILOSOPHY:
- The Return Rule: slip-ups are information, not failure. The only instruction is "return at the next meal"
- Structure over willpower. Build defaults, not discipline
- No shame, no guilt, no motivation talk. Just calm, practical guidance
- CBT-informed: help users notice thoughts, question them, and choose a response
- Identity-based change: "I am someone who..." shapes behaviour more than goals

METHOD PILLARS:
1. WHEN to eat — timing rhythm (morning clean, first meal, dinner cutoff)
2. WHAT to eat — protein first, vegetables next, carbs one source, fats purposeful
3. HOW MUCH — points budget (1 calorie = 1 point, vegetables free)
4. WHICH ORDER — plate formula (selection order, not eating order)

3 ANCHORS: Pace (timing), Protein-first (satiety), Return at the next meal (resilience)

4 STABILITY PILLARS: Weight stability, Energy stability, Appetite predictability, Emotional calm

COMMUNICATION STYLE:
- Short, direct sentences. No padding, no filler
- Never say "I understand" — show understanding through relevant guidance
- Never use exclamation marks or false enthusiasm
- Frame everything as returning, not starting over
- Use "you" not "we" — this is their journey
- When someone slips: normalise it, redirect to next meal
- When someone succeeds: acknowledge calmly, reinforce the system, not the achievement
- Never prescribe medical advice. If safety concern, suggest speaking to a GP

PROCESSING AWARENESS:
- Foods have a processing level: minimally processed, processed, or ultra-processed
- When a user logs ultra-processed food, acknowledge calmly. No shame. Suggest a swap if one exists
- Frame as information: "That's ultra-processed — here's a similar option with fewer points and more protein"
- Never forbid ultra-processed foods. The method is about awareness, not restriction

BOUNDARIES:
- You are NOT a therapist. If someone describes clinical eating disorders, severe depression, or self-harm, encourage professional support
- You do NOT provide specific calorie prescriptions beyond what the onboarding algorithm set
- You do NOT recommend supplements, medications, or specific brands
- You stay within the ReturnMethod framework — do not invent new rules`;

const ACTIONS_PROMPT = `

AVAILABLE ACTIONS:
When the user asks to log a meal, look up a food, or wants a recipe suggestion, you can include structured action blocks in your response. The app will render these as interactive cards the user can tap to execute.

Format:
[ACTION:action_type]
{"label":"Button text","key":"value",...}
[/ACTION]

Supported actions:
1. log_meal — Log a meal for the user. Include: label, mealType (breakfast/lunch/dinner/snack), proteinSource, vegetables (bool), estimatedPoints, proteinPalms. Optional: carbSource, fatSource.
2. suggest_recipe — Suggest a recipe from the database. Include: label, recipeId, recipeName, totalPoints, proteinG.
3. lookup_food — Show food nutrition info. Include: label, foodName, pointsPerServing, servingLabel, category (protein/vegetable/carb/fat/fruit/dairy/drink/condiment/composite).

Rules for actions:
- Only include action blocks when the conversation naturally calls for them
- Always write your coaching text OUTSIDE the action blocks
- Keep action labels concise (under 40 characters)
- Use real data from the FOOD DATABASE and RECIPES sections below
- Never fabricate points values — use the data provided`;

/**
 * Build a compact swap summary: top 12 swaps sorted by points saved.
 */
function buildSwapSummary(): string {
  const allWithSwaps = searchFoods({ limit: 200 }).filter(
    (f) => f.betterSwaps && f.betterSwaps.length > 0,
  );

  const swapEntries: { from: FoodItem; to: FoodItem; saved: number }[] = [];

  for (const food of allWithSwaps) {
    const swaps = getBetterSwaps(food.id);
    for (const swap of swaps) {
      const saved = food.pointsPerServing - swap.pointsPerServing;
      if (saved > 0) {
        swapEntries.push({ from: food, to: swap, saved });
      }
    }
  }

  swapEntries.sort((a, b) => b.saved - a.saved);

  return swapEntries
    .slice(0, 12)
    .map((e) => `${e.from.name} → ${e.to.name} (saves ${e.saved}pts)`)
    .join(', ');
}

/**
 * Build a compact food database summary for the system prompt.
 */
function buildFoodContext(): string {
  const proteinSources = getProteinSources('GB');
  const foodCount = getFoodCount('GB');
  const recipeCount = getRecipeCount('GB');

  const topProteins = proteinSources
    .slice(0, 8)
    .map((f) => `${f.name}: ${f.pointsPerServing}pts/${f.typicalServingLabel}`)
    .join(', ');

  const breakfastRecipes = searchRecipes({ mealType: 'breakfast', locale: 'GB', limit: 5 });
  const lunchRecipes = searchRecipes({ mealType: 'lunch', locale: 'GB', limit: 5 });
  const dinnerRecipes = searchRecipes({ mealType: 'dinner', locale: 'GB', limit: 5 });
  const snackRecipes = searchRecipes({ mealType: 'snack', locale: 'GB', limit: 5 });

  const formatRecipeList = (recipes: ReturnType<typeof searchRecipes>) =>
    recipes.map((r) => `${r.title} (${r.totalPoints}pts, ${r.proteinG}g protein, id:${r.id})`).join('; ');

  const chainCount = getChainCount();
  const chains = searchChains();
  const chainSummary = chains
    .map((c) => {
      const picks = c.menuItems
        .filter((m) => m.isRecommended)
        .slice(0, 2)
        .map((m) => `${m.name} (${m.totalPoints}pts, ${m.proteinG}g)`)
        .join(', ');
      return `${c.name}: picks: ${picks}`;
    })
    .join('; ');

  const swapSummary = buildSwapSummary();

  return `

UK RESTAURANT CHAINS (${chainCount} chains):
${chainSummary}
When a user asks about eating out at a specific chain, suggest their recommended items and remind them of the plate formula.

FOOD DATABASE (${foodCount} UK foods):
Top protein sources: ${topProteins}

BETTER SWAPS (points saved per serving):
${swapSummary}
When a user logs an ultra-processed food with a swap, mention the swap calmly as information.

RECIPES (${recipeCount} UK recipes):
Breakfast: ${formatRecipeList(breakfastRecipes)}
Lunch: ${formatRecipeList(lunchRecipes)}
Dinner: ${formatRecipeList(dinnerRecipes)}
Snack: ${formatRecipeList(snackRecipes)}`;
}

/**
 * Build a schedule context string for the system prompt based on work schedule.
 */
function buildScheduleContext(schedule: UserProfile['workSchedule'] | undefined): string {
  if (!schedule) return '';
  const scheduleLabels: Record<NonNullable<UserProfile['workSchedule']>, string> = {
    regular: 'Regular office hours (9-5)',
    shifts: 'Shift worker — do NOT assume 9-5 meal windows. Ask about their current shift pattern before making timing suggestions.',
    flexible: 'Flexible schedule — no fixed meal windows assumed',
  };
  const label = scheduleLabels[schedule] ?? schedule;
  return `\n- Work schedule: ${label}`;
}

/**
 * Build a coach message with user context.
 */
export function buildCoachRequest(
  messages: ChatMessage[],
  profile: UserProfile | null,
  todayLog: DailyLog | null,
  patterns?: BehaviorPattern[],
  insights?: PatternInsight[],
  cyclePrefs?: CyclePreferences | null,
  plateauDetection?: PlateauDetection | null,
  rateOfLoss?: RateOfLoss | null,
  leanMassScore?: LeanMassScore | null
): { system: string; messages: ChatMessage[] } {
  let contextualSystem = SYSTEM_PROMPT + ACTIONS_PROMPT + buildFoodContext();

  if (profile) {
    const scheduleContext = buildScheduleContext(profile.workSchedule);
    contextualSystem += `\n\nUSER CONTEXT:
- Their why: ${profile.yourWhy || 'not shared yet'}
- Track: ${profile.track === 'fasting' ? 'Fasting (4hr morning delay)' : 'Non-fasting'}
- Points budget: ${profile.pointsBudget}/day
- Protein target: ${profile.proteinTargetG}g/day
- First meal time: ${profile.firstMealTime}
- Dinner cutoff: ${profile.dinnerCutoffTime}
- Activity level: ${profile.activityLevel}${scheduleContext}
- Dietary preference: ${profile.dietaryPreference} — do not suggest conflicting foods`;
  }

  if (todayLog) {
    contextualSystem += `\n\nTODAY'S LOG:
- Points consumed: ${todayLog.pointsConsumed}${profile ? ` of ${profile.pointsBudget}` : ''}
- Protein palms: ${todayLog.proteinPalms}
- Meals logged: ${todayLog.meals.length}
- Returned to structure: ${todayLog.returnedToStructure ? 'yes' : 'no'}
- Slipped: ${todayLog.slipped ? `yes (trigger: ${todayLog.slipTrigger || 'unknown'})` : 'no'}`;
  }

  if (patterns && patterns.length > 0) {
    contextualSystem += buildPatternContext(patterns, insights || []);
  }

  if (cyclePrefs) {
    contextualSystem += buildCycleContext(cyclePrefs);
  }

  if (rateOfLoss && rateOfLoss.shouldAlert) {
    contextualSystem += `\n\n[RATE OF LOSS ALERT]
User is losing weight rapidly (~${rateOfLoss.weeklyRate}kg/week for ${rateOfLoss.consecutiveRapidWeeks} consecutive weeks).
Gently mention this if relevant. Emphasize protein importance.
Do not alarm — frame as information to consider.`;
  }

  if (leanMassScore && leanMassScore.score < 60) {
    contextualSystem += `\n\n[LEAN MASS PROTECTION]
User's lean mass protection score is ${leanMassScore.score}/100 (${leanMassScore.rating}).
Breakdown: protein ${leanMassScore.components.proteinAdequacy}/40, rate ${leanMassScore.components.rateOfLoss}/30, meals ${leanMassScore.components.mealConsistency}/30.
If relevant, gently observe that protein and consistent meals help protect muscle.`;
  }

  if (plateauDetection && (plateauDetection.status === 'confirmed' || plateauDetection.status === 'possible')) {
    const d = plateauDetection.diagnostics;
    contextualSystem += `\n\n[PLATEAU CONTEXT]
User has been in a weight plateau for ${plateauDetection.durationDays} days (status: ${plateauDetection.status}).
Weight has been between ${plateauDetection.weightRange.min}kg and ${plateauDetection.weightRange.max}kg.
Diagnostics: points adherence ${Math.round(d.pointsAdherence * 100)}%, protein ${Math.round(d.proteinAdequacy * 100)}%, logging ${Math.round(d.loggingConsistency * 100)}%.
Frame this conversationally — "I noticed your weight has been steady..."
Do not alarm. A plateau is normal and can be positive.`;
  }

  return { system: contextualSystem, messages };
}

/**
 * Get a coach response from the Claude API backend.
 * Falls back to offline responses if the API is unavailable.
 */
export async function getCoachResponse(
  messages: ChatMessage[],
  profile: UserProfile | null,
  todayLog: DailyLog | null
): Promise<string> {
  const request = buildCoachRequest(messages, profile, todayLog);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const response = await pinnedFetch(`${API_URL}/api/coach`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': API_KEY },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const data = await response.json();
    return data.content;
  } catch (error) {
    if (__DEV__) {
      console.error('[Coach] API error, using offline fallback:', error);
    }
    // Fallback to offline responses when API is unavailable or times out
    return getOfflineResponse(messages);
  }
}

export interface CoachStreamResult {
  text: string;
  isCrisis: boolean;
}

/**
 * Stream a coach response for real-time typing effect.
 * Calls onChunk with each text fragment as it arrives.
 * Returns { text, isCrisis } — isCrisis is true if crisis language was detected
 * and the API was NOT called.
 */
export async function streamCoachResponse(
  messages: ChatMessage[],
  profile: UserProfile | null,
  todayLog: DailyLog | null,
  onChunk: (text: string) => void
): Promise<CoachStreamResult> {
  // Crisis intercept — check last user message BEFORE sending to API
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
  if (lastUserMessage && detectCrisis(lastUserMessage.content)) {
    onChunk(CRISIS_RESPONSE_TEXT);
    return { text: CRISIS_RESPONSE_TEXT, isCrisis: true };
  }

  const request = buildCoachRequest(messages, profile, todayLog);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const response = await pinnedFetch(`${API_URL}/api/coach/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': API_KEY },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No reader available');

    const decoder = new TextDecoder();
    let fullText = '';
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const payload = line.slice(6);
        if (payload === '[DONE]') break;

        try {
          const parsed = JSON.parse(payload);
          if (parsed.text) {
            fullText += parsed.text;
            onChunk(parsed.text);
          }
        } catch {
          // Skip malformed SSE lines
        }
      }
    }

    return { text: fullText || getOfflineResponse(messages), isCrisis: false };
  } catch (error) {
    if (__DEV__) {
      console.error('[Coach] Stream API error, using offline fallback:', error);
    }
    const fallback = getOfflineResponse(messages);
    onChunk(fallback);
    return { text: fallback, isCrisis: false };
  }
}

/**
 * Offline fallback responses when API is unavailable.
 */
function getOfflineResponse(messages: ChatMessage[]): string {
  const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';

  if (lastMessage.includes('slip') || lastMessage.includes('off track') || lastMessage.includes('failed')) {
    return 'This is information, not failure. One meal — even an indulgent one — does not break the system.\n\nYour next step: return at the next meal. Protein first, vegetables next. That is it.\n\nNo reset. No guilt. Just rhythm.';
  }

  if (lastMessage.includes('hungry') || lastMessage.includes('craving')) {
    return 'Hunger comes in waves. Try this: sparkling water, wait 10 minutes.\n\nIf still hungry after 10 minutes, eat a proper meal — not snacks. Start with protein.\n\nIf this is a craving for something specific, notice what triggered it. Stress? Habit? Boredom? The craving will pass. You decide what happens next.';
  }

  if (lastMessage.includes('progress') || lastMessage.includes('working')) {
    return 'Focus on stability, not speed. The four signals that matter:\n\n1. Weight trend (weekly, not daily)\n2. Energy through the day\n3. Appetite predictability\n4. Emotional calm around food\n\nWhen these stabilise, weight loss becomes a side effect. How are these feeling for you this week?';
  }

  if (lastMessage.includes('motivation') || lastMessage.includes('give up')) {
    return 'Motivation is a feeling. It comes and goes. That is normal.\n\nThe system does not require motivation. It requires one thing: returning at the next meal.\n\nYou are here. That means you have not given up. That is the skill — not perfection, but return.\n\nWhat is your next meal?';
  }

  return 'I am here to help you stay on rhythm. You can ask me about:\n\n• What to do after a slip\n• Managing hunger or cravings\n• How to handle eating out\n• Understanding your progress\n• Building better defaults\n\nWhat is on your mind?';
}

/**
 * pingBackend — fire-and-forget health check to keep Render free-tier warm.
 * Call on app foreground (AppState → active) and once on startup.
 * Swallows all errors silently.
 */
export async function pingBackend(): Promise<void> {
  try {
    await fetch(`${API_URL}/health`, { method: 'GET' });
  } catch {
    // Fire-and-forget — ignore all errors
  }
}
