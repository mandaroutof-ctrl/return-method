import type { MicroLesson } from '../../types';

/**
 * WEEK 5: IDENTITY FOUNDATION
 *
 * Source: Atomic Habits (identity-based change)
 * + Carisma Slimming Guide (defaults > decisions, structure > willpower)
 * + ACT (values-based action)
 *
 * One idea per lesson. One action per day. < 2 minutes.
 */

export const week5Lessons: MicroLesson[] = [
  {
    id: 'w5d1',
    week: 5,
    day: 1,
    title: 'Beyond the Plan',
    category: 'identity',
    readTimeSeconds: 100,
    tryThisToday: 'Complete this sentence: "I am becoming someone who ___." Write it down. Keep it visible.',
    whyThisWorks: 'Research shows identity-based goals are more durable than outcome-based goals. "I am someone who returns at the next meal" outlasts "I want to lose 10kg" because it changes the decision-making process, not just the target.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'You have the structure. Now what?',
          body: 'Over four weeks, you built structure, understood habits, faced emotions, and developed resilience.\n\nBut here is what really happened: you started becoming someone different.\n\nNot someone on a plan. Someone with a way of life.',
        },
        {
          type: 'text',
          headline: 'Identity, not outcomes.',
          body: 'Most plans focus on outcomes: lose weight, hit a number, fit in a dress.\n\nBut outcomes are temporary targets. Identity is permanent.\n\n"I want to lose weight" vs "I am someone who returns at the next meal."\n\nThe first is a goal. The second is who you are.',
        },
        {
          type: 'diagram',
          headline: 'Change from the inside',
          diagram: 'identity_layers',
          body: 'Outcomes change when behaviours change. Behaviours change when beliefs change.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Complete the sentence: "I am becoming someone who ___." Write it somewhere you will see it.',
        },
      ],
    },
  },
  {
    id: 'w5d2',
    week: 5,
    day: 2,
    title: '"I Am Someone Who..."',
    category: 'identity',
    readTimeSeconds: 90,
    tryThisToday: 'Before your next meal, say: "I am someone who eats protein first." Then do it. Notice how the statement changes the action.',
    whyThisWorks: 'When you cast a vote for your identity before acting, the behaviour becomes self-reinforcing. Each action is evidence. Evidence builds belief. Belief drives more action.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'The most powerful sentence.',
          body: '"I am someone who..."\n\n...returns at the next meal.\n...eats protein first.\n...does not need perfection.\n...handles social meals calmly.\n...brushes their teeth after dinner.\n\nThese are not aspirations. They are descriptions of what you have already started doing.',
        },
        {
          type: 'text',
          headline: 'Every action is a vote.',
          body: 'You do not need to be perfect to claim an identity. You need a majority of votes.\n\nEvery structured meal is a vote for "I am someone who eats well."\nEvery return after a slip is a vote for "I am someone who does not spiral."\n\nYou have been casting these votes for weeks. The identity is already forming.',
        },
        {
          type: 'diagram',
          headline: 'The Evidence Loop',
          diagram: 'identity_evidence',
          body: 'Small actions create evidence. Evidence shapes belief. Belief drives more action.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Before your next meal: "I am someone who eats protein first." Then do it.',
        },
      ],
    },
  },
  {
    id: 'w5d3',
    week: 5,
    day: 3,
    title: 'Collecting Evidence',
    category: 'identity',
    readTimeSeconds: 90,
    tryThisToday: 'At the end of today, write down three things you did that prove your new identity. They can be small.',
    whyThisWorks: 'The brain believes what it sees repeatedly. By actively noticing your own positive actions, you build a case file for your new identity. This counteracts the negativity bias that makes you remember failures and forget successes.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Your brain has a negativity bias.',
          body: 'You remember the slip. You forget the 6 structured meals before it.\n\nYou notice the one bad day. You overlook the 13 good ones.\n\nThis is not your fault — it is how brains work. Negative experiences are stickier. But it distorts your self-image.',
        },
        {
          type: 'text',
          headline: 'Become an evidence collector.',
          body: 'Actively notice the proof that your identity is changing:\n\n"I returned after a slip without spiralling."\n"I ate protein first at lunch."\n"I said no to the office cake without drama."\n"I noticed I was bored-eating and stopped."\n\nThese are evidence. They count. Write them down.',
        },
        {
          type: 'reflection',
          headline: 'Your evidence today',
          prompt: 'What are three things you did recently — however small — that show your identity is shifting? Write them here.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Tonight, write three pieces of evidence. They can be tiny. They all count.',
        },
      ],
    },
  },
  {
    id: 'w5d4',
    week: 5,
    day: 4,
    title: 'Defaults Are Identity',
    category: 'identity',
    readTimeSeconds: 90,
    tryThisToday: 'Notice one default you have built over the past weeks. Name it. Acknowledge it as part of who you are now.',
    whyThisWorks: 'Defaults are identity made visible. When you eat protein first without thinking about it, that is not discipline — it is who you are. Recognising this shift from effort to automatic is the marker of real change.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Remember Week 1?',
          body: 'Eating protein first took effort. Timing your meals felt rigid. Counting points was new.\n\nNow? Some of those things are becoming automatic. You reach for protein without the internal debate. You notice when you are bored-eating.\n\nThat shift from effort to automatic? That is identity change happening.',
        },
        {
          type: 'text',
          headline: 'Defaults prove identity.',
          body: 'Structure > Willpower was always the philosophy.\n\nBut here is the deeper truth: your defaults reveal who you are.\n\nSomeone who automatically structures lunch is not "on a diet." They are someone who eats with intention.\n\nSomeone who returns after a slip is not "trying again." They are someone who does not spiral.',
        },
        {
          type: 'text',
          headline: 'Name your defaults.',
          body: 'What do you now do automatically that you used to have to force?\n\nProtein first? Timing your meals? The evening teeth-brush? Checking in with your hunger?\n\nEach one is a default. Each default is identity. You built these. They are yours.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Name one default that has become automatic. Say: "I am someone who does this now."',
        },
      ],
    },
  },
  {
    id: 'w5d5',
    week: 5,
    day: 5,
    title: 'The Stories You Tell',
    category: 'identity',
    readTimeSeconds: 100,
    tryThisToday: 'Catch one old story you tell about yourself ("I always fail", "I have no willpower"). Rewrite it as evidence-based: "I have returned X times. That is proof I do not give up."',
    whyThisWorks: 'The stories we repeat become our beliefs. Beliefs drive behaviour. By consciously rewriting your narrative from failure-based to evidence-based, you change the operating system, not just the app.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'You have a story about yourself.',
          body: 'Everyone does.\n\n"I always start but never finish."\n"I have no willpower."\n"I am an emotional eater."\n"I can not do this."\n\nThese stories feel like facts. They are not. They are narratives built from selected evidence — usually the worst evidence.',
        },
        {
          type: 'text',
          headline: 'Rewrite with real evidence.',
          body: 'Old story: "I always fail at diets."\nNew story: "I have tried many times. Each time I learned something. This time, I have been consistent for 5 weeks."\n\nOld story: "I have no willpower."\nNew story: "I do not rely on willpower. I use structure. And it is working."\n\nThe new stories are not fantasy. They are based on what you have actually done.',
        },
        {
          type: 'reflection',
          headline: 'Your old story',
          prompt: 'What is one old story you tell about yourself with food? Write it down. Then rewrite it based on the evidence from the past 5 weeks.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Catch one old story. Rewrite it with evidence. The evidence is in your actions.',
        },
      ],
    },
  },
  {
    id: 'w5d6',
    week: 5,
    day: 6,
    title: 'Identity Under Pressure',
    category: 'identity',
    readTimeSeconds: 100,
    tryThisToday: 'The next time pressure hits — stress, social, emotional — say your identity statement before deciding. "I am someone who ___." Then decide.',
    whyThisWorks: 'Identity is easy when life is calm. The real test is pressure. Having a rehearsed identity statement gives you an anchor in chaotic moments — it replaces the old default ("I deserve this / I will start Monday") with a calmer one.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Calm days are easy.',
          body: 'When life is smooth, structure holds naturally. Meals are timed. Protein comes first. Points stay on track.\n\nBut identity is not tested on calm days. It is tested on hard ones.\n\nStressful work week. Emotional evening. Social pressure at dinner. Travel. Exhaustion.',
        },
        {
          type: 'text',
          headline: 'Your identity statement is an anchor.',
          body: 'When pressure hits, your brain reverts to old patterns. "I deserve this." "I will start again Monday." "Just this once."\n\nYour identity statement interrupts that loop:\n\n"I am someone who returns at the next meal."\n"I am someone who does not need perfection."\n"I am someone who handles hard days."\n\nSay it before deciding. Not after.',
        },
        {
          type: 'text',
          headline: 'Pressure does not break identity.',
          body: 'A slip under pressure is not identity failure. It is a human response.\n\nWhat matters: do you return? If yes, your identity held. The slip was a moment. The return is the pattern.\n\nEvery return under pressure is the strongest evidence you can collect.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'When pressure comes: say your identity statement before you decide anything about food.',
        },
      ],
    },
  },
  {
    id: 'w5d7',
    week: 5,
    day: 7,
    title: 'Your Identity Blueprint',
    category: 'identity',
    readTimeSeconds: 80,
    tryThisToday: 'Do your weekly check-in. Write your full identity statement. Then list 5 pieces of evidence from the past 5 weeks.',
    whyThisWorks: 'Consolidating your identity with evidence at a milestone moment creates a reference point you can return to. This blueprint becomes your anchor during future challenges.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Five weeks.',
          body: 'You built structure. You understood habits. You faced emotions. You built resilience. You started becoming someone new.\n\nThis is not a plan you are following. This is a person you are becoming.',
        },
        {
          type: 'reflection',
          headline: 'Your identity blueprint',
          prompt: 'Write your full identity statement: "I am someone who..."\n\nThen list 5 pieces of evidence from the past 5 weeks that prove it. Small actions count.',
        },
        {
          type: 'text',
          headline: 'Belief comes after proof.',
          body: 'You do not have to believe it fully yet. Belief comes after proof. And you have been building proof every single day.\n\nStructure first. Belief follows.\n\nKeep collecting evidence. The identity will catch up.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Weekly check-in. Then write your identity blueprint: statement + 5 evidence points.',
        },
      ],
    },
  },
];
