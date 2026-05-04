import type { MicroLesson } from '../../types';

/**
 * WEEK 8: THE LONG GAME
 *
 * Source: Carisma Slimming Guide (adherence > perfection, permanence)
 * + Meal Building Practical (blood sugar sequence, batch cooking)
 * + Timing Strategy (sleep, recovery)
 * + Philosophy (defaults > decisions, structure > willpower)
 *
 * One idea per lesson. One action per day. < 2 minutes.
 */

export const week8Lessons: MicroLesson[] = [
  {
    id: 'w8d1',
    week: 8,
    day: 1,
    title: 'From Method to Lifestyle',
    category: 'advanced',
    readTimeSeconds: 100,
    tryThisToday: 'Notice one part of the method that now feels automatic — not forced. That is lifestyle. That is permanent.',
    whyThisWorks: 'The transition from "following a method" to "living this way" happens gradually. Noticing the shift — things that used to take effort now feel natural — reinforces the identity change and makes permanence feel possible.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'This is not a diet.',
          body: 'Diets are temporary. You are "on" them. You "finish" them. You "fall off" them.\n\nThis is different. You are not finishing. You are not falling off. You are building a way of living that works around your real life.\n\nWhen people ask "is this permanent?" — the answer is yes. But not because it is rigid. Because it is flexible enough to last.',
        },
        {
          type: 'text',
          headline: 'What permanence feels like.',
          body: 'It does not feel like discipline. It feels like this:\n\nYou eat protein first without thinking about it.\nYou return after slips without drama.\nYou handle restaurants without anxiety.\nYou do not call yourself "good" or "bad" based on what you ate.\n\nThis is not willpower. This is who you have become.',
        },
        {
          type: 'text',
          headline: 'Defaults become identity.',
          body: 'Structure > Willpower.\nDefaults > Decisions.\nAdherence > Perfection.\n\nThese are not rules to follow. They are principles you now live by.\n\nOnce structure becomes your default, you maintain it naturally. You are not white-knuckling forever. You built habits that feel normal.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Notice one thing that is now automatic. That is your lifestyle, not your diet.',
        },
      ],
    },
  },
  {
    id: 'w8d2',
    week: 8,
    day: 2,
    title: 'The Blood Sugar Sequence',
    category: 'advanced',
    readTimeSeconds: 90,
    tryThisToday: 'At your next meal, try eating in this order: protein and vegetables first, then carbs. Notice your energy 2 hours later.',
    whyThisWorks: 'Eating protein and vegetables before carbohydrates blunts the blood sugar spike from the carbs. This means steadier energy, fewer afternoon crashes, and calmer appetite — the same meal, just a different order.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Same food. Different order. Different result.',
          body: 'The plate formula tells you WHAT goes on the plate. But there is an advanced technique: eating order.\n\nProtein and vegetables first → then carbs.\n\nThis is not about restriction. It is about biology. Eating protein before carbs blunts the blood sugar spike.',
        },
        {
          type: 'diagram',
          headline: 'Stable Glucose',
          diagram: 'glucose_curve',
          body: 'Protein first = steadier energy, fewer crashes, calmer appetite.',
        },
        {
          type: 'text',
          headline: 'The practical version.',
          body: 'You do not need to eat in strict sequence. Just start with protein.\n\n1. Take a few bites of protein first\n2. Eat your vegetables\n3. Then enjoy your carbs\n\nSame meal, same enjoyment, better energy two hours later.\n\nIf you eat slowly and enjoy your meal, this is optional. The plate formula already has you covered. This is a refinement, not a rule.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'At your next meal: protein first, then veg, then carbs. Check your energy at 3pm.',
        },
      ],
    },
  },
  {
    id: 'w8d3',
    week: 8,
    day: 3,
    title: 'Sleep, Stress, and Structure',
    category: 'advanced',
    readTimeSeconds: 100,
    tryThisToday: 'Tonight, finish dinner 3 hours before bed. Notice how you sleep.',
    whyThisWorks: 'Poor sleep increases hunger hormones, reduces willpower, and makes cravings stronger. The dinner cutoff (3 hours before sleep) improves sleep quality, which in turn makes structure easier the next day. It is a positive cycle.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Sleep is part of the method.',
          body: 'Bad sleep → more hunger → more cravings → worse decisions → more stress → worse sleep.\n\nThis cycle is real. And it explains why "bad weeks" often start with bad sleep, not bad food.\n\nSleep is not separate from your method. It is part of it.',
        },
        {
          type: 'text',
          headline: 'The dinner cutoff.',
          body: 'Eating too close to sleep keeps glucose higher overnight, increases digestion load, and makes sleep lighter and less refreshing.\n\nAim to finish dinner about 3 hours before sleep:\n\nSleep 22:30 → finish dinner by 19:30\nSleep 23:30 → finish dinner by 20:30\nSleep 00:30 → finish dinner by 21:30\n\nThis is not rigid. It is a target. Get close when you can.',
        },
        {
          type: 'text',
          headline: 'Stress and structure.',
          body: 'Stress depletes the same resources willpower uses. On stressful days, defaults matter even more.\n\nThe answer is not "try harder when stressed." It is "lean on structure when stressed."\n\nYour defaults carry you through hard days. That is what they are for.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Finish dinner 3 hours before bed tonight. Notice your sleep quality.',
        },
      ],
    },
  },
  {
    id: 'w8d4',
    week: 8,
    day: 4,
    title: 'Component Cooking',
    category: 'advanced',
    readTimeSeconds: 90,
    tryThisToday: 'This weekend, prep 2-3 proteins and 3-4 vegetables. Mix and match all week. No full meal prep needed.',
    whyThisWorks: 'Batch cooking full meals is tedious and leads to food boredom. Prepping components — proteins, vegetables, carb bases, and sauces — lets you assemble different meals quickly all week. More variety, less effort.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Prep components, not meals.',
          body: 'Full meal prep is exhausting and boring. Eating the same chicken and broccoli for 5 days is not sustainable.\n\nInstead: prep components. Cook proteins, wash and chop vegetables, prepare carb bases. Then mix and match all week.',
        },
        {
          type: 'diagram',
          headline: 'Component System',
          diagram: 'batch_cooking',
          body: 'Prep the building blocks. Assemble different meals all week.',
        },
        {
          type: 'text',
          headline: 'Sunday for 30 minutes.',
          body: 'Proteins: grill chicken, boil eggs, cook mince\nVegetables: wash salad, chop peppers, roast a tray of mixed veg\nCarbs: cook rice or pasta, have wraps ready\nSauces: two options (pesto, simple dressing)\n\nMonday: chicken + salad + rice + pesto\nTuesday: eggs + roasted veg + wrap\nWednesday: mince + peppers + rice + dressing\n\nSame effort. Different meals. Structure without boredom.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'This weekend: 30 minutes. 2-3 proteins, 3-4 veg. Mix and match all week.',
        },
      ],
    },
  },
  {
    id: 'w8d5',
    week: 8,
    day: 5,
    title: 'When Life Gets Hard',
    category: 'advanced',
    readTimeSeconds: 100,
    tryThisToday: 'Think about your biggest disruption risk (holiday, work crisis, family event). Pre-decide your minimum: what one thing will you maintain?',
    whyThisWorks: 'Major life disruptions (illness, grief, work crises, relationship changes) test everything. Having a pre-decided minimum — one non-negotiable — means you always have something to return to, no matter how hard things get.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Life will get hard.',
          body: 'Not maybe. Will.\n\nIllness. Grief. Work crises. Relationship stress. Moving house. Family emergencies.\n\nThese are not excuses. They are reality. And any method that cannot survive them is not a method — it is a fantasy.',
        },
        {
          type: 'text',
          headline: 'Your non-negotiable minimum.',
          body: 'When everything falls apart, you do not need to maintain the full method. You need a minimum.\n\nPick one:\n"I will eat protein at one meal today."\n"I will return at the next meal."\n"I will keep my morning calm."\n\nThat is your floor. Everything else is optional. The floor is non-negotiable.',
        },
        {
          type: 'text',
          headline: 'Returning after disruption.',
          body: 'Two weeks off. A month off. It does not matter.\n\nYou are still here. You still know the structure. The method did not break — life happened.\n\nReturn. Not with punishment. Not with a "restart." Just with your next structured meal.\n\nYou have already proven you can do this. The evidence is in the past 8 weeks.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Pre-decide your minimum for when things get hard. One non-negotiable. Write it down.',
        },
      ],
    },
  },
  {
    id: 'w8d6',
    week: 8,
    day: 6,
    title: 'Your Personal Method',
    category: 'advanced',
    readTimeSeconds: 90,
    tryThisToday: 'Write your personal method summary: your timing, your plate formula adjustments, your social strategy, your identity statement. This is YOUR version.',
    whyThisWorks: 'Generic methods fail because they do not account for individual life patterns. After 8 weeks of experimentation, you know what works for you. Codifying your personal version makes the method truly yours — and personal methods last.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'The method is yours now.',
          body: 'Over 8 weeks, you have taken a framework and made it personal.\n\nYour timing is not the same as someone else\'s. Your triggers are unique. Your social life is different. Your relationship with food is yours.\n\nThe principles are universal. The application is personal.',
        },
        {
          type: 'reflection',
          headline: 'Your personal method',
          prompt: 'Write your personalised version:\n\n1. My timing: ___\n2. My protein staples: ___\n3. My social strategy: ___\n4. My emotional toolkit: ___\n5. My identity statement: "I am someone who ___"\n6. My non-negotiable minimum: ___',
        },
        {
          type: 'text',
          headline: 'Nobody else has this.',
          body: 'This is not a generic plan downloaded from the internet. This is a method you built through 8 weeks of practice, reflection, and real-life testing.\n\nYour defaults. Your strategies. Your identity.\n\nThis is how permanence works. Not by following someone else\'s rules forever — by making the method yours.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Write your personal method card. Keep it on your phone. This is your reference.',
        },
      ],
    },
  },
  {
    id: 'w8d7',
    week: 8,
    day: 7,
    title: 'The Return Journey',
    category: 'advanced',
    readTimeSeconds: 80,
    tryThisToday: 'Do your final check-in. Compare your stability scores, your identity statement, and your relationship with food to Week 1. Write what changed.',
    whyThisWorks: 'Completing the 8-week programme is not an ending — it is the beginning of living with your method permanently. Reflecting on the full journey consolidates your identity and creates a foundation you can return to forever.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Eight weeks.',
          body: 'Week 1-2: You built structure.\nWeek 3-4: You faced emotions and built resilience.\nWeek 5-6: You became someone new and redefined success.\nWeek 7-8: You mastered real life and made the method yours.\n\nYou are not finishing a programme. You are beginning a way of life.',
        },
        {
          type: 'reflection',
          headline: 'The full journey',
          prompt: 'Compare now to Week 1:\n\nHow has your relationship with food changed?\nWhat used to scare you that feels manageable now?\nWhat is your identity statement today?\nWhat are you most proud of?',
        },
        {
          type: 'text',
          headline: 'The one rule that started it all.',
          body: 'Return at the next meal.\n\nIt was the first thing you learned. And it is the only thing you will ever need.\n\nNo matter what happens — travel, stress, celebrations, hard weeks, hard months — this rule holds.\n\nYou are someone who returns. That is who you are now.\n\nAnd that is permanent.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Final check-in. Write what changed. Keep your personal method. Return whenever you need it.',
        },
      ],
    },
  },
];
