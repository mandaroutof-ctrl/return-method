import type { MicroLesson } from '../../types';

/**
 * WEEK 2: HABITS & DEFAULTS
 *
 * Source: Atomic Habits (cue-routine-reward, decisive moments)
 * + Slimming Guide (practical defaults, batch cooking)
 * + Noom (behavioral activation, environment design)
 *
 * One idea per lesson. One action per day. < 2 minutes.
 */

export const week2Lessons: MicroLesson[] = [
  {
    id: 'w2d1',
    week: 2,
    day: 1,
    title: 'The Habit Loop',
    category: 'habits',
    readTimeSeconds: 90,
    tryThisToday: 'Notice one food habit today. When did it happen? What triggered it? What reward did you get? Just notice — no judgement.',
    whyThisWorks: 'Every habit follows a pattern: cue → routine → reward. When you see the loop, you can change the routine while keeping the reward. This is how habits change without willpower.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Habits are not about willpower.',
          body: 'Every habit follows a loop:\n\n1. Cue — something triggers the behaviour\n2. Routine — the behaviour itself\n3. Reward — the benefit you get\n\nThis loop runs automatically, hundreds of times a day. Most of it is invisible.',
        },
        {
          type: 'diagram',
          headline: 'The Habit Loop',
          diagram: 'habit_loop',
          body: 'You cannot delete a habit. But you can replace the routine while keeping the cue and the reward.',
        },
        {
          type: 'text',
          headline: 'Example.',
          body: 'Cue: 4pm energy crash.\nRoutine: chocolate from the cupboard.\nReward: energy boost, taste pleasure.\n\nNew routine: protein snack from the fridge.\nSame cue. Same reward. Different routine.\n\nThe loop stays intact. The behaviour changes.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Notice one food habit. What was the cue? What reward did you actually get?',
        },
      ],
    },
  },
  {
    id: 'w2d2',
    week: 2,
    day: 2,
    title: 'Decisive Moments',
    category: 'habits',
    readTimeSeconds: 90,
    tryThisToday: 'Identify one decisive moment today — the 2-second window where your choice determines the next hours. Make your default choice before you reach it.',
    whyThisWorks: 'Research shows that a few pivotal moments each day determine most of your outcomes. Controlling these "decisive moments" is far more effective than trying to control every minute.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Your day has about five moments that matter.',
          body: 'Not every minute is equal. A few pivotal moments shape everything that follows:\n\n• The moment you wake up and reach for your phone — or water\n• The moment you open the fridge at lunch\n• The moment you walk past the snack aisle\n• The moment you sit down for dinner\n• The moment you think "I deserve a treat"',
        },
        {
          type: 'diagram',
          headline: 'The Decisive Moment',
          diagram: 'decisive_moment',
          body: 'A 2-second window. Your default determines the next hours.',
        },
        {
          type: 'text',
          headline: 'Win the moment, not the day.',
          body: 'You do not need to be perfect all day. You need to win five moments.\n\nThe trick: decide what you will do at each moment before you arrive there. When the moment comes, the decision is already made.\n\nThis is what defaults are for.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Pick your biggest decisive moment. Decide now what you will do when it arrives.',
        },
      ],
    },
  },
  {
    id: 'w2d3',
    week: 2,
    day: 3,
    title: 'Environment Design',
    category: 'habits',
    readTimeSeconds: 100,
    tryThisToday: 'Change one thing in your kitchen. Move protein to eye level. Move snacks out of sight. Make the default choice the easy choice.',
    whyThisWorks: 'Studies consistently show that proximity and visibility predict food choices more than preference or willpower. If you can see it, you eat it. Design your environment, and the behaviour follows.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'You do not need more discipline. You need a better kitchen.',
          body: 'What you eat is largely determined by what you see, what is within reach, and what requires the least effort.\n\nIf crisps are on the counter, you eat crisps.\nIf fruit is on the counter, you eat fruit.\n\nThis is not weakness. This is human.',
        },
        {
          type: 'text',
          headline: 'Practical changes.',
          body: 'Fridge:\n• Protein at eye level\n• Pre-cut vegetables in clear containers\n• Water bottles visible\n\nCupboards:\n• Move snacks to a high shelf or behind other items\n• Put nuts in a measured container, not the bag\n\nCounter:\n• Sparkling water visible\n• Fruit bowl visible\n• Remove biscuit tin',
        },
        {
          type: 'text',
          headline: 'The 20-second rule.',
          body: 'If a behaviour takes more than 20 seconds of effort to start, you are far less likely to do it.\n\nMake good defaults easy (protein pre-portioned, water bottle filled).\nMake less helpful defaults harder (snacks wrapped, in a different room).',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Change one thing in your kitchen. Make the default choice the easy choice.',
        },
      ],
    },
  },
  {
    id: 'w2d4',
    week: 2,
    day: 4,
    title: 'Batch Cooking',
    category: 'habits',
    readTimeSeconds: 100,
    tryThisToday: 'This weekend, cook one protein source in bulk (chicken, eggs, or beans). Portion it out for the week. You just made five days easier.',
    whyThisWorks: 'Decision fatigue is the enemy of structure. When protein is already cooked and portioned, the "what should I eat?" decision disappears. The default becomes the plate formula, automatically.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'The question "What should I eat?" is the enemy.',
          body: 'Every time you face that question without a default, willpower gets spent. By evening, the answer becomes whatever is easiest — usually not protein-first.\n\nBatch cooking removes the question.',
        },
        {
          type: 'text',
          headline: 'The minimum batch.',
          body: 'You do not need meal prep Sunday. You need one batch:\n\n1. Cook one protein source in bulk (roast chicken, hard-boil eggs, cook a pot of lentils)\n2. Wash and cut vegetables\n3. Cook one carb source (rice, quinoa)\n4. Store in portions\n\nTime: 45 minutes. Result: 4-5 days of defaults.',
        },
        {
          type: 'diagram',
          headline: 'Batch Basics',
          diagram: 'batch_cooking',
          body: 'One hour on Sunday. Five days of calm decisions.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'This weekend, cook one protein source in bulk. Portion it for the week.',
        },
      ],
    },
  },
  {
    id: 'w2d5',
    week: 2,
    day: 5,
    title: 'The 10-Minute Rule',
    category: 'habits',
    readTimeSeconds: 80,
    tryThisToday: 'The next time you feel an urge to eat outside structure, set a 10-minute timer. Do something else. Then decide.',
    whyThisWorks: 'Urges peak and fade within 10-15 minutes. By creating a gap between impulse and action, you let the wave pass. This is not suppression — it is surfing.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Urges are waves.',
          body: 'Every craving, every impulse to eat outside structure, follows a wave pattern:\n\n• It rises quickly\n• It peaks at about 10 minutes\n• It fades\n\nIf you can ride the first 10 minutes, the urgency drops dramatically.',
        },
        {
          type: 'text',
          headline: 'The rule.',
          body: 'When you feel the pull to eat outside your rhythm:\n\n1. Notice it. Say to yourself: "This is a wave."\n2. Set a 10-minute timer\n3. Do something else: walk, drink water, move rooms\n4. After 10 minutes, check again\n\nIf still hungry — eat. Properly. Protein first.\nIf the wave passed — carry on.\n\nThis is not restriction. This is awareness.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Next urge: set a 10-minute timer. Then decide.',
        },
      ],
    },
  },
  {
    id: 'w2d6',
    week: 2,
    day: 6,
    title: 'Stacking Habits',
    category: 'habits',
    readTimeSeconds: 90,
    tryThisToday: 'Pick one existing habit you do every day. Stack one ReturnMethod habit onto it: "After I [existing habit], I will [new habit]."',
    whyThisWorks: 'Habit stacking uses the neural pathways of existing habits to anchor new ones. The existing behaviour becomes the cue for the new behaviour. This is one of the most reliable ways to build new habits.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'You already have hundreds of habits.',
          body: 'Brushing your teeth. Making coffee. Checking your phone. Sitting at your desk.\n\nEach of these is a reliable cue — a trigger that fires automatically every day.\n\nThe trick: attach new habits to existing ones.',
        },
        {
          type: 'text',
          headline: 'The formula.',
          body: '"After I [existing habit], I will [new habit]."\n\nExamples:\n• After I pour my morning coffee, I will drink a glass of water\n• After I sit down for lunch, I will put protein on my plate first\n• After I finish dinner, I will log my meal (30 seconds)\n• After I brush my teeth at night, I will fill my water bottle for tomorrow',
        },
        {
          type: 'text',
          headline: 'Start with one.',
          body: 'Do not stack five habits at once. Pick one. Make it automatic. Then add another.\n\nThe goal is not to be perfect. The goal is to build systems that run without thinking.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Complete: "After I _____, I will _____." Pick one stack.',
        },
      ],
    },
  },
  {
    id: 'w2d7',
    week: 2,
    day: 7,
    title: 'Week 2 Review',
    category: 'habits',
    readTimeSeconds: 80,
    tryThisToday: 'Look at your defaults. Which ones are becoming automatic? Which still require effort? The automatic ones are working. Build from there.',
    whyThisWorks: 'Reflection builds metacognition — the ability to think about your own thinking. This is the foundation of lasting behaviour change: noticing patterns, not just following rules.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'What you have built in two weeks.',
          body: 'Week 1: Structure — timing, plate formula, points, return rule.\nWeek 2: Habits — loops, decisive moments, environment, batching.\n\nYou are not following a diet. You are building a system.\n\nSystems do not break when life gets hard. They bend, and you return.',
        },
        {
          type: 'reflection',
          headline: 'Reflect',
          prompt: 'Which new default felt most natural this week? Which decisive moment still catches you off guard?',
        },
        {
          type: 'text',
          headline: 'What comes next.',
          body: 'Week 3 goes deeper — into the emotional patterns that drive food decisions.\n\nNot clinical. Not therapy. Just practical awareness of why you eat when you are not hungry, and what to do about it.\n\nYou are building something durable.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Identify your strongest default. Protect it. Build from it.',
        },
      ],
    },
  },
];
