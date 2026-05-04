import type { MicroLesson } from '../../types';

/**
 * WEEK 1: STRUCTURE BASICS
 *
 * Source: Carisma Slimming Guide (universal principles)
 * + Atomic Habits (defaults, systems thinking)
 * + Noom (CBT micro-learning)
 *
 * One idea per lesson. One action per day. < 2 minutes.
 */

export const week1Lessons: MicroLesson[] = [
  {
    id: 'w1d1',
    week: 1,
    day: 1,
    title: 'The One Rule',
    category: 'structure',
    readTimeSeconds: 90,
    tryThisToday: 'The next time something goes off plan, say to yourself: "I return at the next meal." That is the only rule you need today.',
    whyThisWorks: 'Most plans fail not because people slip up, but because one slip triggers a spiral. The Return Rule breaks this pattern by making recovery automatic, not emotional.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Most plans are fragile.',
          body: 'Too many rules. Too much perfection. Too many decisions every single day.\n\nWhen life gets busy, emotional, or unpredictable, fragile plans break.',
        },
        {
          type: 'text',
          headline: 'This system has one rule.',
          body: 'Return at the next meal.\n\nYou had pizza last night? Return at lunch.\nYou skipped structure for two days? Return now.\nYou ate emotionally? Return at the next meal.\n\nNo reset. No guilt. No starting over. Just return.',
        },
        {
          type: 'diagram',
          headline: 'The Return Rule',
          diagram: 'return_rule',
          body: 'Slip-ups are information, not failure. Returning is what matters.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'The next time something goes off plan, say: "I return at the next meal."',
        },
      ],
    },
  },
  {
    id: 'w1d2',
    week: 1,
    day: 2,
    title: 'Structure, Not Willpower',
    category: 'structure',
    readTimeSeconds: 90,
    tryThisToday: 'Pick a consistent time for your first meal today. Write it down. That is your default.',
    whyThisWorks: 'When your day has rhythm, hunger loses its urgency. Consistent timing teaches your body when to expect food, making appetite calmer and more predictable.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Willpower is limited.',
          body: 'It depletes throughout the day. By evening, when most people struggle most, willpower is at its lowest.\n\nThat is why we do not rely on it.',
        },
        {
          type: 'text',
          headline: 'We build defaults instead.',
          body: 'A default is your automatic choice. Not strict. Not perfect. Just steady.\n\nWhen decisions pile up, your brain chooses chaos: skipping meals then overeating, "I ruined it" thinking, starting over every Monday.\n\nDefaults break that loop.',
        },
        {
          type: 'diagram',
          headline: 'Your Daily Rhythm',
          diagram: 'timing_rhythm',
          body: 'Morning: calm and clean. Lunch: structured. Dinner: flexible with room for real life.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Pick your first-meal time. Keep it consistent this week.',
        },
      ],
    },
  },
  {
    id: 'w1d3',
    week: 1,
    day: 3,
    title: 'The Morning',
    category: 'structure',
    readTimeSeconds: 100,
    tryThisToday: 'Tomorrow morning, have sparkling water as your first drink. When hunger hits, wait 10 minutes before deciding.',
    whyThisWorks: 'Morning hunger usually comes in waves that pass within 10 minutes. Sparkling water creates a feeling of fullness that eases the transition. Most people adapt within 7-14 days.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Most plans do not fall apart at breakfast.',
          body: 'They fall apart later — when hunger is higher, life is busier, and willpower is spent.\n\nThat is why we keep mornings simple: save your energy for the hours that matter most.',
        },
        {
          type: 'text',
          headline: 'Your morning tools.',
          body: 'Water or sparkling water — the biggest help. It reduces urgency around food.\n\nBlack coffee or plain tea — reduces appetite noise.\n\nOne rule: If hunger hits, wait 10 minutes first. Hunger comes in waves. Then decide.',
        },
        {
          type: 'text',
          headline: 'Safety first.',
          body: 'If you feel dizzy, shaky, or unwell — eat. Safety always comes first.\n\nIf mornings are consistently difficult after 7 days, the non-fasting track keeps the same structure with different timing. Both work.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Stock sparkling water. Tomorrow morning, make it your first drink.',
        },
      ],
    },
  },
  {
    id: 'w1d4',
    week: 1,
    day: 4,
    title: 'Protein First',
    category: 'structure',
    readTimeSeconds: 90,
    tryThisToday: 'At your next meal, put protein on the plate first. One to two palm-sized portions. Then add everything else.',
    whyThisWorks: 'Protein is the most satiating macronutrient. It keeps you full for hours, preserves muscle during weight loss, and prevents the afternoon crash that drives cravings.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'If people are constantly hungry, the plan will fail.',
          body: 'That is why appetite stability is non-negotiable.\n\nThe main lever for appetite stability is protein. When most of your meals start with a strong protein source, hunger gets quieter, energy stays steadier, and the plan becomes easier to follow.',
        },
        {
          type: 'text',
          headline: 'The visual rule.',
          body: 'One to two palm-sized portions of protein at each main meal.\n\nYour open palm, the thickness of your hand. Roughly 30-40 grams.\n\nChicken, fish, eggs, Greek yoghurt, tofu, beans — pick what you like and can easily repeat.',
        },
        {
          type: 'diagram',
          headline: 'The Plate Formula',
          diagram: 'plate_formula',
          body: 'Protein first. Vegetables next. Carbs last. Fats purposeful.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'At your next meal, protein goes on the plate first.',
        },
      ],
    },
  },
  {
    id: 'w1d5',
    week: 1,
    day: 5,
    title: 'Points: Your Simple Budget',
    category: 'structure',
    readTimeSeconds: 100,
    tryThisToday: 'Look at what you eat today. Roughly estimate the points (1 calorie = 1 point). Vegetables are free. Just notice — no judgement.',
    whyThisWorks: 'A simple budgeting system reduces food decisions to one question: "Does this fit?" This replaces the mental gymnastics of good/bad food thinking with calm, practical maths.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'We do not track calories. We track points.',
          body: 'Points are a way to budget energy without making eating feel like homework.\n\nThe rule: for most foods, 1 calorie = 1 point.\n\nThe exception: non-starchy vegetables are zero points. They help you feel full without tightening your day.',
        },
        {
          type: 'text',
          headline: 'What counts.',
          body: 'Protein foods, carbohydrates, fats, sauces, oils, drinks with sugar or milk — all count as points.\n\nLeafy greens, peppers, tomatoes, mushrooms, broccoli, courgette, cucumber — free. Eat as much as you want.\n\nThis is intentional. Vegetables give you volume, fibre, and satisfaction without touching your budget.',
        },
        {
          type: 'text',
          headline: 'No forbidden foods.',
          body: 'Nothing is banned. Everything has points. The question is whether you want to spend your points on it.\n\nThat is choice, not restriction.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Just notice your points today. No judgement. Awareness before action.',
        },
      ],
    },
  },
  {
    id: 'w1d6',
    week: 1,
    day: 6,
    title: 'Real Life Happens',
    category: 'structure',
    readTimeSeconds: 90,
    tryThisToday: 'If you eat out this weekend, start with protein from the menu. Then vegetables. Then choose one carb. Enjoy it. Return to structure tomorrow.',
    whyThisWorks: 'Systems that cannot survive a dinner out are fragile. The plate formula works everywhere — at home, restaurants, family meals. One indulgent meal does not break the system. Returning is what counts.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'This method was designed for real life.',
          body: 'Family meals. Dinners out. Late nights. Social eating. Shared plates.\n\nWe do not fight your culture. We design around it.',
        },
        {
          type: 'text',
          headline: 'The plate formula works everywhere.',
          body: 'At a restaurant: Find protein on the menu. Add vegetables if available. Choose one carb. Enjoy.\n\nAt a family dinner: Eat what is served. Apply protein-first when possible. One meal does not undo progress.\n\nLate dinner: Keep it simpler. Eat slowly, start with protein. Return to rhythm tomorrow.',
        },
        {
          type: 'text',
          headline: 'Friday night example.',
          body: 'Dinner out. You had pasta, bread, wine.\n\nSaturday morning: return to structure. Clean morning, lunch on rhythm, dinner calm.\n\nNo guilt. No compensation. Just rhythm.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'If eating out this weekend, start with protein. Then enjoy your meal.',
        },
      ],
    },
  },
  {
    id: 'w1d7',
    week: 1,
    day: 7,
    title: 'Your Week in Review',
    category: 'structure',
    readTimeSeconds: 80,
    tryThisToday: 'Answer one question honestly: "What felt doable this week?" That is where you build from.',
    whyThisWorks: 'Reflection without judgement builds self-awareness. Awareness is the foundation of lasting change — it turns autopilot behaviour into conscious choice.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'What to expect after Week 1.',
          body: 'Days 1-3 were probably the hardest. Hunger waves, food thoughts, habit cravings.\n\nBy day 4-7, mornings likely felt calmer. Hunger became less urgent.\n\nThis is normal. You are adapting.',
        },
        {
          type: 'reflection',
          headline: 'Reflect',
          prompt: 'What felt doable this week? What felt hard? No judgement — this is information.',
        },
        {
          type: 'text',
          headline: 'What you have built this week.',
          body: 'The Return Rule — your safety net.\nA daily rhythm — your structure.\nProtein first — your appetite anchor.\nPoints awareness — your budget.\nReal-life flexibility — your freedom.\n\nThese are your defaults. Next week, we go deeper.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Write down: "What felt doable?" Build from that.',
        },
      ],
    },
  },
];
