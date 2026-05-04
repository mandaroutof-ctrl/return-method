import type { DecisionFlow } from '../../types';

/**
 * Decision Flows — Interactive "If this → do this" tools.
 *
 * Design rule: Neutral diamonds. No good/bad colour logic.
 * Every path leads to a calm action, never shame.
 */

export const decisionFlows: DecisionFlow[] = [
  {
    id: 'flow_slipped',
    title: 'I Slipped',
    trigger: 'You went off structure',
    icon: 'return',
    steps: [
      {
        id: 's1',
        type: 'reassurance',
        text: 'This is information, not failure. One meal — even an indulgent one — does not break the system. Returning does.',
        nextStepId: 's2',
      },
      {
        id: 's2',
        type: 'question',
        text: 'What happened?',
        options: [
          { label: 'Social meal / dinner out', nextStepId: 's3a' },
          { label: 'Stress or emotional eating', nextStepId: 's3b' },
          { label: 'Skipped structure / forgot', nextStepId: 's3c' },
          { label: 'Craving took over', nextStepId: 's3d' },
        ],
      },
      {
        id: 's3a',
        type: 'reassurance',
        text: 'Social eating is part of real life. This is what the method is designed for. You did not fail — you lived.',
        nextStepId: 's4',
      },
      {
        id: 's3b',
        type: 'reassurance',
        text: 'Emotional eating makes sense — food does help temporarily. This is a coping strategy, not a character flaw. The goal is not to stop feeling, but to notice the pattern.',
        nextStepId: 's4',
      },
      {
        id: 's3c',
        type: 'reassurance',
        text: 'Structure slips when life gets busy. That is normal. The system does not require perfection — just returning.',
        nextStepId: 's4',
      },
      {
        id: 's3d',
        type: 'reassurance',
        text: 'Cravings come in waves. This one passed through you. Next time, the 10-minute pause might catch it. This time, you learned something.',
        nextStepId: 's4',
      },
      {
        id: 's4',
        type: 'action',
        text: 'Your next meal plan:\n\n1. Protein first (one palm portion)\n2. Add vegetables for volume\n3. Choose one carb\n4. Drink water\n\nThat is it. You are back on rhythm.',
      },
    ],
  },
  {
    id: 'flow_eating_out',
    title: 'Eating Out Tonight',
    trigger: 'Restaurant or social dinner planned',
    icon: 'restaurant',
    steps: [
      {
        id: 's1',
        type: 'reassurance',
        text: 'Eating out is not a problem to solve. It is real life. The plate formula works at restaurants too.',
        nextStepId: 's2',
      },
      {
        id: 's2',
        type: 'action',
        text: '1. Find protein on the menu (grilled, baked — not fried if possible)\n2. Order vegetables (salad, side, or ask for extra)\n3. Choose ONE carb (bread, rice, or pasta — pick one, not all)\n4. Skip stacking extras mindlessly (bread basket + pasta + dessert)\n5. Enjoy your meal',
        nextStepId: 's3',
      },
      {
        id: 's3',
        type: 'question',
        text: 'Will alcohol be involved?',
        options: [
          { label: 'Yes', nextStepId: 's4a' },
          { label: 'No', nextStepId: 's4b' },
        ],
      },
      {
        id: 's4a',
        type: 'action',
        text: 'Keep it simple. No sugary mixers. Treat it as part of your dinner points. One or two drinks, then water.\n\nTomorrow: clean morning, return to rhythm.',
      },
      {
        id: 's4b',
        type: 'action',
        text: 'You are in good shape. Enjoy your meal, protein-first approach, and return to rhythm tomorrow.\n\nNo compensation. No guilt. Just your next meal.',
      },
    ],
  },
  {
    id: 'flow_hungry',
    title: 'Really Hungry Right Now',
    trigger: 'Hunger feels urgent or overwhelming',
    icon: 'flame',
    steps: [
      {
        id: 's1',
        type: 'question',
        text: 'When did this hunger start?',
        options: [
          { label: 'Morning (during clean period)', nextStepId: 's2a' },
          { label: 'Afternoon (3-5pm)', nextStepId: 's2b' },
          { label: 'Evening (after dinner)', nextStepId: 's2c' },
        ],
      },
      {
        id: 's2a',
        type: 'action',
        text: 'Hunger comes in waves. Try this:\n\n1. Sparkling water (one glass, cold)\n2. Wait 10 minutes\n3. Move a little — even a few minutes of walking\n\nIf still hungry after 10 minutes, eat a proper meal (not snacks). If this happens every morning after 7 days, the non-fasting track might be better for you.',
      },
      {
        id: 's2b',
        type: 'question',
        text: 'Was lunch high in protein?',
        options: [
          { label: 'Yes — had 1-2 palm portions', nextStepId: 's3a' },
          { label: 'Not really / skipped protein', nextStepId: 's3b' },
        ],
      },
      {
        id: 's3a',
        type: 'action',
        text: 'If lunch was high-protein and you are still hungry, have a small protein snack: Greek yoghurt, a handful of nuts, or a protein shake.\n\nCount it toward your points. This is normal — some days need more.',
      },
      {
        id: 's3b',
        type: 'action',
        text: 'Low protein at lunch is usually the cause of the 4pm crash.\n\nTomorrow: increase protein at lunch (add an extra palm portion). This should fix the afternoon slide.\n\nFor now: have a protein snack. No guilt.',
      },
      {
        id: 's2c',
        type: 'question',
        text: 'Is this physical hunger or a craving?',
        options: [
          { label: 'Physical — my stomach is genuinely empty', nextStepId: 's4a' },
          { label: 'Craving — I want something specific (sweet, salty)', nextStepId: 's4b' },
        ],
      },
      {
        id: 's4a',
        type: 'action',
        text: 'If genuinely hungry after dinner, your dinner might need more protein or more vegetables for volume.\n\nTonight: have a small protein snack within your points.\nTomorrow: build dinner bigger — more protein, more veg.',
      },
      {
        id: 's4b',
        type: 'action',
        text: 'Evening cravings are often habit, not hunger.\n\nTry: brush your teeth, drink water or herbal tea, wait 10 minutes.\n\nIf it persists: have a small planned treat within your points. This is intentional, not failure.\n\nThe goal is awareness, not suppression.',
      },
    ],
  },
  {
    id: 'flow_fell_off',
    title: 'Off Track for Days',
    trigger: 'Haven\'t followed structure for multiple days',
    icon: 'heart',
    steps: [
      {
        id: 's1',
        type: 'reassurance',
        text: 'You are here. That means you have not given up.\n\nDays off do not erase what came before. The system did not break — you took a break. Returning is the skill.',
        nextStepId: 's2',
      },
      {
        id: 's2',
        type: 'question',
        text: 'How long has it been?',
        options: [
          { label: '2-3 days', nextStepId: 's3a' },
          { label: 'A week or more', nextStepId: 's3b' },
        ],
      },
      {
        id: 's3a',
        type: 'action',
        text: 'Three days off is painful, not fatal.\n\nReturn today. Not Monday. Not tomorrow. Today.\n\nYour next meal: protein first, vegetables, one carb.\n\nNo punishment week. No compensation. Just rhythm.',
      },
      {
        id: 's3b',
        type: 'action',
        text: 'A week or more feels heavy. But here is the truth: returning after a longer break is harder, but the method still holds.\n\nStart with just ONE anchor today: make your next meal protein-first.\n\nThat is it. One meal. One return. The rest follows.\n\nIf you need support, the coach is here.',
        nextStepId: 's4',
      },
      {
        id: 's4',
        type: 'reflection',
        text: 'What triggered the break? Stress? Life event? Exhaustion? Boredom?\n\nThis is not blame — it is data. Understanding your triggers helps the structure flex around them next time.',
      },
    ],
  },
];
