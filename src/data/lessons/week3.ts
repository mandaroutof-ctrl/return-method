import type { MicroLesson } from '../../types';

/**
 * WEEK 3: EMOTIONAL PATTERNS
 *
 * Source: CBT principles (thought → feeling → behaviour)
 * + Slimming Guide (trigger awareness, comfort eating)
 * + Noom (cognitive reframing, emotional regulation)
 *
 * One idea per lesson. One action per day. < 2 minutes.
 */

export const week3Lessons: MicroLesson[] = [
  {
    id: 'w3d1',
    week: 3,
    day: 1,
    title: 'Why We Eat When Not Hungry',
    category: 'emotions',
    readTimeSeconds: 100,
    tryThisToday: 'Before you eat anything today, ask yourself: "Am I physically hungry, or is something else going on?" Just notice. No judgement.',
    whyThisWorks: 'Awareness is the first step to change. Most emotional eating happens on autopilot. Simply pausing to ask the question begins to separate physical hunger from emotional hunger.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Not all eating is about hunger.',
          body: 'Sometimes we eat because we are stressed. Bored. Lonely. Celebrating. Tired. Procrastinating.\n\nThis is completely normal. Food has always been tied to emotion — it is comfort, culture, and connection.',
        },
        {
          type: 'text',
          headline: 'Two kinds of hunger.',
          body: 'Physical hunger builds gradually. It is in your stomach. Any food will do. It goes away when you eat enough.\n\nEmotional hunger arrives suddenly. It is in your head. It wants something specific. It does not go away when you are full.',
        },
        {
          type: 'text',
          headline: 'This is not a problem to fix.',
          body: 'Emotional eating is a coping strategy. It works — temporarily. Food genuinely soothes.\n\nThe goal is not to stop eating emotionally. The goal is to notice when it happens, so you can choose whether food is what you actually need.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Before each meal or snack, pause and ask: "Am I hungry, or am I feeling something?" Just notice.',
        },
      ],
    },
  },
  {
    id: 'w3d2',
    week: 3,
    day: 2,
    title: 'Your Trigger Map',
    category: 'emotions',
    readTimeSeconds: 100,
    tryThisToday: 'Write down your top 3 eating triggers. When do you most often eat off plan? What is happening around you?',
    whyThisWorks: 'Triggers are predictable. Once you map them, they lose their invisibility. You cannot change a pattern you cannot see.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Every off-plan meal has a trigger.',
          body: 'A trigger is the moment before the decision. Something happens — and you reach for food.\n\nTriggers are not weaknesses. They are patterns. And patterns can be understood.',
        },
        {
          type: 'text',
          headline: 'Common triggers.',
          body: 'Stress at work — you eat to decompress.\nBoredom at home — food fills the gap.\nSocial pressure — everyone else is eating.\nTiredness — sugar feels like energy.\nLoneliness — food is company.\nReward — "I deserve this."\n\nMost people have 2-3 main triggers that drive 80% of their off-plan eating.',
        },
        {
          type: 'reflection',
          headline: 'Map your triggers',
          prompt: 'Think about the last 3 times you ate off plan. What was happening? Where were you? How were you feeling? Write down what you notice.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Identify your top 3 triggers. Write them down. This is data, not blame.',
        },
      ],
    },
  },
  {
    id: 'w3d3',
    week: 3,
    day: 3,
    title: 'The Pause',
    category: 'emotions',
    readTimeSeconds: 90,
    tryThisToday: 'When a craving or urge hits today, set a 10-minute timer. Do one thing: walk, make tea, text someone. Then decide.',
    whyThisWorks: 'Urges are like waves — they peak and pass within 10-15 minutes. A pause does not suppress the craving; it lets the wave pass so you can make a conscious choice.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Between trigger and response, there is a gap.',
          body: 'Most of the time, we do not notice it. Trigger happens, food appears, and it feels automatic.\n\nBut the gap is there. And it can be widened.',
        },
        {
          type: 'text',
          headline: 'The 10-minute pause.',
          body: 'When a craving hits, do not fight it. Just pause.\n\nSet a timer for 10 minutes.\nDo one small thing: make tea, walk to another room, send a message, step outside.\n\nAfter 10 minutes, check: is the craving still there? If yes, eat — intentionally. If no, you just surfed the wave.',
        },
        {
          type: 'text',
          headline: 'This is not suppression.',
          body: 'The pause is not about saying no. It is about creating space to choose.\n\nSometimes you will eat after the pause. That is fine. But now it is a choice, not a reflex.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Next craving: set a 10-minute timer. Do one thing. Then decide.',
        },
      ],
    },
  },
  {
    id: 'w3d4',
    week: 3,
    day: 4,
    title: 'Comfort Eating Decoded',
    category: 'emotions',
    readTimeSeconds: 100,
    tryThisToday: 'Write a list of 5 things that comfort you that are not food. Keep it on your phone. Next time you want comfort, try one first.',
    whyThisWorks: 'Comfort eating fills a real need — the need for soothing. Building a menu of non-food comforts gives you options. Over time, you choose food less often because you have alternatives.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Comfort eating works.',
          body: 'That is why we do it. Food releases dopamine. It soothes. It distracts. It fills a gap.\n\nThe problem is not that it works. The problem is that it is often the only tool we have.',
        },
        {
          type: 'text',
          headline: 'What you actually need.',
          body: 'When you reach for comfort food, you usually need one of these:\n\nCalm — you are overwhelmed\nConnection — you are lonely\nReward — you feel unappreciated\nDistraction — you are bored or anxious\nSelf-soothing — you are in pain\n\nFood is one solution. It is not the only one.',
        },
        {
          type: 'text',
          headline: 'Build your comfort menu.',
          body: 'Write 5 non-food things that genuinely comfort you:\n\nA hot bath. A walk. Calling someone. Watching something good. Reading. Music. A cup of tea. Fresh air. A nap.\n\nKeep this list visible. When comfort eating pulls, try one of these first. If food still wins — eat without guilt.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Write your "comfort menu" — 5 non-food things that soothe you. Save it on your phone.',
        },
      ],
    },
  },
  {
    id: 'w3d5',
    week: 3,
    day: 5,
    title: 'Reframing Thoughts',
    category: 'emotions',
    readTimeSeconds: 100,
    tryThisToday: 'Catch one all-or-nothing food thought today. Rewrite it: "I had one biscuit" instead of "I ruined everything."',
    whyThisWorks: 'CBT research shows that changing how you talk to yourself about food directly changes how you behave. All-or-nothing thinking is the single biggest predictor of diet failure.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Your thoughts shape your eating.',
          body: 'Not the food. Not the craving. The thought you have about yourself after you eat.\n\n"I had a biscuit" is neutral.\n"I have no willpower" is a story.\n\nThe story is what drives the spiral.',
        },
        {
          type: 'text',
          headline: 'Common food thought traps.',
          body: 'All-or-nothing: "I ate pizza, so the day is ruined."\nLabelling: "I am weak / greedy / hopeless."\nFortune telling: "I will never be able to do this."\nShould-ing: "I should not have eaten that."\n\nThese are thinking patterns, not facts. They feel real, but they are not reality.',
        },
        {
          type: 'text',
          headline: 'The reframe.',
          body: 'Notice the thought. Name the pattern. Rewrite it.\n\n"I ruined the day" → "I had one off-plan meal. My next meal is on rhythm."\n"I have no willpower" → "I used food to cope. That is human."\n"I will never get this right" → "I returned before. I can return again."',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Catch one all-or-nothing thought about food. Rewrite it with the facts only.',
        },
      ],
    },
  },
  {
    id: 'w3d6',
    week: 3,
    day: 6,
    title: 'Stress and Structure',
    category: 'emotions',
    readTimeSeconds: 90,
    tryThisToday: 'On your next stressful day, simplify: just keep protein at every meal. Let everything else be flexible. Structure bends, it does not break.',
    whyThisWorks: 'Stress depletes the same mental resources that willpower uses. A simplified structure — just protein-first — requires almost no decision-making and keeps you on rhythm even on hard days.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Stress is the biggest threat to structure.',
          body: 'When stress rises, your brain prioritises survival. It craves quick energy (sugar, carbs), avoids effort (skips meals, grabs takeaway), and seeks comfort (familiar foods).\n\nThis is biology, not weakness.',
        },
        {
          type: 'text',
          headline: 'Structure bends.',
          body: 'On stressful days, do not aim for perfection. Aim for one anchor: protein at every meal.\n\nThat is it. If protein is present, the meal is structured enough.\n\nEverything else — timing, points, vegetables — can flex. The structure bends so it does not break.',
        },
        {
          type: 'text',
          headline: 'Your stress protocol.',
          body: '1. Acknowledge the stress (do not pretend it is fine)\n2. Simplify to one rule: protein-first\n3. Let timing flex if needed\n4. Return to full structure when the stress passes\n\nThis is not failure. This is intelligent adaptation.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'If today is stressful, simplify: protein at every meal. Let the rest be flexible.',
        },
      ],
    },
  },
  {
    id: 'w3d7',
    week: 3,
    day: 7,
    title: 'Emotions: Your Week in Review',
    category: 'emotions',
    readTimeSeconds: 80,
    tryThisToday: 'Answer honestly: "What is my main eating trigger?" Write it down. Awareness of this one thing changes everything.',
    whyThisWorks: 'Naming your primary trigger is the single most powerful insight from this module. Once you see it clearly, every future slip becomes predictable — and therefore manageable.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'What you learned this week.',
          body: 'Emotional eating is normal, not broken.\nYou have specific triggers — and now you can name them.\nThe 10-minute pause creates space for choice.\nComfort has many forms, not just food.\nThoughts drive spirals — reframing stops them.\nStress days need simpler structure, not more willpower.',
        },
        {
          type: 'reflection',
          headline: 'Reflect',
          prompt: 'What is your main eating trigger? When you feel that trigger this coming week, what will you do instead? Write it down.',
        },
        {
          type: 'text',
          headline: 'What is shifting.',
          body: 'You are not just following a method now. You are understanding yourself.\n\nStructure gave you the framework. Habits gave you the defaults. Emotional awareness gives you the resilience.\n\nNext week: building on this with deeper strategies.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Name your main trigger. Write down your plan for when it shows up.',
        },
      ],
    },
  },
];
