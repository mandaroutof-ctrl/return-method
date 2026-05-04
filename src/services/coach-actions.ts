/**
 * Coach Actions Service — parses structured action blocks from coach responses
 * and generates context-aware suggestion chips.
 *
 * Action format in coach responses:
 * [ACTION:action_type]
 * {"label":"...","key":"value",...}
 * [/ACTION]
 */

import type {
  CoachAction,
  CoachActionType,
  CoachActionData,
  SuggestionChip,
  UserProfile,
  DailyLog,
} from '../types';

const VALID_ACTION_TYPES: CoachActionType[] = [
  'log_meal',
  'suggest_recipe',
  'lookup_food',
  'set_reminder',
];

const ACTION_BLOCK_REGEX = /\[ACTION:(\w+)\]\s*\n([\s\S]*?)\n\[\/ACTION\]/g;

/**
 * Parse structured action blocks from a coach response.
 * Returns clean text (action blocks removed) and parsed actions.
 */
export const parseActionsFromResponse = (
  text: string
): { cleanText: string; actions: CoachAction[] } => {
  if (!text) {
    return { cleanText: '', actions: [] };
  }

  const actions: CoachAction[] = [];

  // Extract all action blocks
  const cleanText = text
    .replace(ACTION_BLOCK_REGEX, (_match, type: string, jsonStr: string) => {
      if (!VALID_ACTION_TYPES.includes(type as CoachActionType)) {
        return '';
      }

      try {
        const parsed = JSON.parse(jsonStr.trim());
        const { label, ...data } = parsed;

        if (!label) return '';

        actions.push({
          type: type as CoachActionType,
          label,
          data: data as CoachActionData,
        });
      } catch {
        // Skip malformed JSON
      }

      return '';
    })
    // Clean up extra blank lines left by removed blocks
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { cleanText, actions };
};

/**
 * Format a CoachAction into the block string format
 * used in system prompt examples.
 */
export const formatActionBlock = (action: CoachAction): string => {
  const payload = JSON.stringify({ label: action.label, ...action.data });
  return `[ACTION:${action.type}]\n${payload}\n[/ACTION]`;
};

/**
 * Generate context-aware suggestion chips based on user state.
 * Returns 2-4 chips that guide the next interaction.
 */
export const getSuggestionChips = (
  profile: UserProfile | null,
  dailyLog: DailyLog | null
): SuggestionChip[] => {
  const chips: SuggestionChip[] = [];
  const mealsLogged = dailyLog?.meals.length ?? 0;
  const pointsConsumed = dailyLog?.pointsConsumed ?? 0;
  const budget = profile?.pointsBudget ?? 0;
  const pointsRemaining = budget > 0 ? budget - pointsConsumed : 0;

  // Always offer meal logging if no meals or room for more
  if (mealsLogged === 0) {
    chips.push({
      label: 'Log a meal',
      prompt: 'Help me log my last meal',
    });
  } else if (mealsLogged < 4) {
    chips.push({
      label: 'Log another meal',
      prompt: 'Help me log my next meal',
    });
  }

  // Suggest recipe when budget has room
  if (pointsRemaining > 200 || !budget) {
    chips.push({
      label: 'Suggest a recipe',
      prompt: `Suggest a recipe${pointsRemaining > 0 ? ` under ${pointsRemaining} points` : ''}`,
    });
  }

  // Points check when meals have been logged
  if (mealsLogged > 0 && budget > 0) {
    chips.push({
      label: 'Points remaining',
      prompt: `I have used ${pointsConsumed} of my ${budget} points. How am I doing?`,
    });
  }

  // Context-aware extras
  if (dailyLog?.slipped) {
    chips.push({
      label: 'Help me return',
      prompt: 'I slipped. Help me return at my next meal.',
    });
  } else if (mealsLogged === 0) {
    chips.push({
      label: 'What should I eat?',
      prompt: 'What should I have for my next meal?',
    });
  }

  // Ensure we always have at least 2 chips
  if (chips.length < 2) {
    const fallbacks: SuggestionChip[] = [
      { label: 'How am I doing?', prompt: 'How am I doing today?' },
      { label: 'Quick meal idea', prompt: 'Give me a quick meal idea' },
      { label: 'Protein sources', prompt: 'What are good protein sources?' },
    ];
    for (const fb of fallbacks) {
      if (chips.length >= 2) break;
      if (!chips.some((c) => c.label === fb.label)) {
        chips.push(fb);
      }
    }
  }

  return chips.slice(0, 4);
};
