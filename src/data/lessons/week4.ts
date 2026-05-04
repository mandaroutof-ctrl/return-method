import type { MicroLesson } from '../../types';

/**
 * WEEK 4: EMOTIONAL RESILIENCE
 *
 * Source: CBT advanced (cognitive distortions, self-compassion)
 * + Acceptance & Commitment Therapy (values-based action)
 * + Slimming Guide (evening patterns, social pressure, boredom)
 *
 * One idea per lesson. One action per day. < 2 minutes.
 */

export const week4Lessons: MicroLesson[] = [
  {
    id: 'w4d1',
    week: 4,
    day: 1,
    title: 'The Habit-Emotion Connection',
    category: 'emotions',
    readTimeSeconds: 100,
    tryThisToday: 'Notice one habit today that is driven by an emotion rather than a decision. Just observe the connection.',
    whyThisWorks: 'Most habits we want to change are emotionally driven, not logically driven. Understanding this connection means you stop blaming yourself and start redesigning the loop.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Habits are emotional, not logical.',
          body: 'In Week 2, you learned the habit loop: cue → routine → reward.\n\nWhat we did not say then: the cue is almost always an emotion.\n\nStress → eat. Boredom → scroll and snack. Loneliness → order food. Exhaustion → sugar.',
        },
        {
          type: 'text',
          headline: 'The emotional cue.',
          body: 'When you feel an urge to eat off plan, the feeling came first. Always.\n\nThe food is the response. The emotion is the trigger.\n\nOnce you see this, the entire dynamic shifts. You stop asking "why can I not control myself?" and start asking "what am I feeling right now?"',
        },
        {
          type: 'diagram',
          headline: 'The Emotional Interruption',
          diagram: 'emotional_interruption',
          body: 'Emotion → Urge → Pause → Choose. The pause is where change lives.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Notice one food habit driven by emotion. Name the emotion. No action needed — just notice.',
        },
      ],
    },
  },
  {
    id: 'w4d2',
    week: 4,
    day: 2,
    title: 'Evening Patterns',
    category: 'emotions',
    readTimeSeconds: 100,
    tryThisToday: 'Tonight, after dinner, brush your teeth early. Notice if the craving still comes. If it does, wait 10 minutes.',
    whyThisWorks: 'Evening eating accounts for 40-60% of off-plan consumption for most people. The trigger is rarely hunger — it is decompression. Changing the cue (teeth brushed = kitchen closed) rewires the loop.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Evenings are the hardest.',
          body: 'Willpower is lowest. The day is done. The sofa calls. And with it, food.\n\nEvening eating is rarely about hunger. Dinner was enough. This is about unwinding, rewarding yourself, or filling the gap between dinner and sleep.',
        },
        {
          type: 'text',
          headline: 'The evening loop.',
          body: 'Cue: sit down after dinner\nRoutine: snack, graze, or eat something sweet\nReward: comfort, distraction, relaxation\n\nThe reward is real. You genuinely feel better — briefly. Then comes the guilt loop.',
        },
        {
          type: 'text',
          headline: 'Redesign the evening.',
          body: 'Keep the reward, change the routine:\n\nBrush your teeth after dinner. This signals "kitchen closed" to your brain.\n\nMake herbal tea your evening ritual.\n\nIf a craving hits: wait 10 minutes. It usually passes.\n\nIf you still want something after 10 minutes: have it. Intentionally. Within your points. No guilt.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Brush your teeth after dinner tonight. See what happens.',
        },
      ],
    },
  },
  {
    id: 'w4d3',
    week: 4,
    day: 3,
    title: 'Social Pressure',
    category: 'emotions',
    readTimeSeconds: 90,
    tryThisToday: 'Next time someone pushes food on you, try: "I am good, thanks." No explanation needed. Practice the phrase now.',
    whyThisWorks: 'Social pressure is one of the top 3 reasons people break structure. Having a rehearsed, simple response removes the decision-making in the moment. You do not owe anyone an explanation about what you eat.',
    content: {
      screens: [
        {
          type: 'text',
          headline: '"Go on, have some."',
          body: 'Family meals. Office cakes. Friends who push food. Partners who bring treats.\n\nSocial pressure is real. And it is one of the most common reasons structure breaks — not because you wanted the food, but because saying no felt harder than eating.',
        },
        {
          type: 'text',
          headline: 'You do not owe an explanation.',
          body: 'You do not need to explain your eating. Ever.\n\nSimple responses:\n"I am good, thanks."\n"Maybe later."\n"I just ate."\n\nNo mention of diets, plans, or methods. No justification. Short, warm, final.',
        },
        {
          type: 'text',
          headline: 'When it is someone close.',
          body: 'Partners or family who feel threatened by your changes: this is about them, not you.\n\nA calm conversation helps: "I am trying something for my health. I do not need you to join, but I need you not to push food on me."\n\nIf they continue: that is their pattern. You can hold your boundary without conflict.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Rehearse your phrase: "I am good, thanks." Say it out loud. It is ready when you need it.',
        },
      ],
    },
  },
  {
    id: 'w4d4',
    week: 4,
    day: 4,
    title: 'Boredom Eating',
    category: 'emotions',
    readTimeSeconds: 90,
    tryThisToday: 'Next time you reach for food out of boredom, do one thing for 5 minutes first: walk, stretch, tidy one thing. Then decide if you still want the food.',
    whyThisWorks: 'Boredom is the most underestimated eating trigger. Unlike stress or sadness, it does not feel emotional — it just feels like wanting food. Recognising boredom as the real trigger lets you address the actual need: stimulation.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'The most common trigger nobody talks about.',
          body: 'Stress gets the attention. But boredom drives more off-plan eating than any other emotion.\n\nIt does not feel dramatic. It just feels like... wanting something. Opening the fridge. Scanning the cupboard. Not hungry — just... nothing better to do.',
        },
        {
          type: 'text',
          headline: 'What boredom actually needs.',
          body: 'Boredom is a signal that your brain wants stimulation. Food is stimulating — it gives dopamine, flavour, and something to do.\n\nBut boredom does not need food. It needs engagement.\n\nAnything that occupies your hands or mind for 5 minutes breaks the loop: a walk, a message, a task, movement.',
        },
        {
          type: 'text',
          headline: 'The 5-minute redirect.',
          body: 'When you catch yourself reaching for food from boredom:\n\n1. Notice: "I am not hungry. I am bored."\n2. Do one thing for 5 minutes (not food)\n3. After 5 minutes, check: do you still want to eat?\n\nMost of the time, the urge dissolves. If it does not — eat intentionally.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Next boredom snack urge: 5 minutes of anything else first. Then decide.',
        },
      ],
    },
  },
  {
    id: 'w4d5',
    week: 4,
    day: 5,
    title: 'The Self-Compassion Switch',
    category: 'emotions',
    readTimeSeconds: 100,
    tryThisToday: 'After any off-plan moment today, say to yourself: "This is hard. I am doing something difficult. I can return." Notice how different that feels from blame.',
    whyThisWorks: 'Research shows self-compassion leads to better food choices than self-criticism. People who are kind to themselves after a slip eat less at the next meal. Guilt does the opposite — it drives more eating.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Guilt does not help.',
          body: 'This might be the most important thing you read.\n\nGuilt after eating does not make you eat less. It makes you eat more.\n\nThe shame spiral — "I ate badly, I am bad, might as well keep eating" — is the single biggest engine of weight gain. Not the food. The guilt about the food.',
        },
        {
          type: 'text',
          headline: 'Self-compassion is more effective.',
          body: 'Self-compassion is not "letting yourself off the hook." It is treating yourself the way you would treat a friend.\n\nA friend says: "I ate the whole pizza." You say: "That is OK. What do you want to do at the next meal?"\n\nYou would never say: "You are disgusting. You have no willpower." But you say it to yourself constantly.',
        },
        {
          type: 'text',
          headline: 'The switch.',
          body: 'After any slip, replace the guilt script:\n\nOld: "I ruined it. I have no control."\nNew: "This is hard. I am doing something difficult. I can return."\n\nThis is not weakness. This is the strategy that actually works. Research proves it: self-compassion after a slip leads to less eating at the next meal. Guilt leads to more.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'After any off-plan moment: "This is hard. I am doing something difficult. I can return."',
        },
      ],
    },
  },
  {
    id: 'w4d6',
    week: 4,
    day: 6,
    title: 'Building Your Toolkit',
    category: 'emotions',
    readTimeSeconds: 90,
    tryThisToday: 'Write your personal emotional eating toolkit: your main trigger, your pause strategy, your comfort alternatives, and your self-compassion phrase. Keep it on your phone.',
    whyThisWorks: 'Personalised tools are more effective than generic advice. By now you know your patterns. Writing them down makes the strategies concrete and accessible when you need them most.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'You now have the tools.',
          body: 'Over the past two weeks, you have built real emotional awareness:\n\nYou know the difference between physical and emotional hunger.\nYou have mapped your triggers.\nYou have the 10-minute pause.\nYou have a comfort menu.\nYou can reframe thoughts.\nYou have a stress protocol.\nYou understand evening patterns and social pressure.',
        },
        {
          type: 'text',
          headline: 'Make it personal.',
          body: 'Write your own toolkit:\n\n1. My main trigger: ___\n2. My pause strategy: ___\n3. My comfort alternatives: ___\n4. My reframe phrase: ___\n5. My evening strategy: ___\n6. My social response: "___"\n\nThis is your personal emotional blueprint. It is different from everyone else\'s because your patterns are different.',
        },
        {
          type: 'reflection',
          headline: 'Your toolkit',
          prompt: 'Fill in your personal toolkit. What works for you specifically? Write it down — the act of writing makes it real.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Write your toolkit on your phone. It is your emergency plan for tough moments.',
        },
      ],
    },
  },
  {
    id: 'w4d7',
    week: 4,
    day: 7,
    title: 'The Emotional Foundation',
    category: 'emotions',
    readTimeSeconds: 80,
    tryThisToday: 'Do your weekly check-in. Then answer: "How has my relationship with food changed in 4 weeks?" Write honestly.',
    whyThisWorks: 'Four weeks of consistent practice creates measurable change. Reflecting on the full journey — not just this week — helps you see progress that daily fluctuations hide.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Four weeks.',
          body: 'Week 1: You built structure.\nWeek 2: You understood your habits.\nWeek 3: You faced your emotions.\nWeek 4: You built resilience.\n\nYou are no longer just following a plan. You are understanding how you work.',
        },
        {
          type: 'reflection',
          headline: 'The bigger picture',
          prompt: 'How has your relationship with food changed in 4 weeks? What used to bother you that feels calmer now? What still feels hard?',
        },
        {
          type: 'text',
          headline: 'What comes next.',
          body: 'The structure is set. The habits are forming. The emotional awareness is growing.\n\nYou are becoming someone who returns. Someone who does not need perfection. Someone who handles real life.\n\nThat identity — not the rules, not the points — is what lasts.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Weekly check-in. Then write: "How has my relationship with food changed?"',
        },
      ],
    },
  },
];
