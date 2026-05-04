import type { MicroLesson } from '../../types';

/**
 * WEEK 6: BEYOND THE SCALE
 *
 * Source: Carisma Slimming Guide (4 stability pillars, adherence > perfection)
 * + CBT (cognitive distortions, all-or-nothing thinking)
 * + Troubleshooting FAQ (plateaus, self-sabotage)
 *
 * One idea per lesson. One action per day. < 2 minutes.
 */

export const week6Lessons: MicroLesson[] = [
  {
    id: 'w6d1',
    week: 6,
    day: 1,
    title: 'What Progress Really Looks Like',
    category: 'identity',
    readTimeSeconds: 100,
    tryThisToday: 'Rate your four stability pillars right now (1-5 each): Weight stability, Energy, Appetite, Emotional calm. Compare to Week 1.',
    whyThisWorks: 'When weight loss stalls, people panic and quit. But weight is just one signal. The four stability pillars show real progress that the scale cannot capture — and they predict long-term success better than any number.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'The scale is one number.',
          body: 'It goes up and down. Water, hormones, salt, sleep — all affect it daily.\n\nIf the scale is your only measure of progress, you will feel like a failure on days when your body is simply being a body.',
        },
        {
          type: 'text',
          headline: 'The four stability pillars.',
          body: 'Real progress shows up in four areas:\n\n1. Weight stability — weekly trends, not daily panic\n2. Energy stability — fewer crashes, steadier afternoons\n3. Appetite stability — hunger becomes predictable\n4. Emotional calm around food — less all-or-nothing thinking\n\nWhen these four stabilise, weight loss becomes a side effect — not a fight.',
        },
        {
          type: 'diagram',
          headline: 'Your Stability Dashboard',
          diagram: 'stability_dashboard',
          body: 'Track all four. When they align, everything else follows.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Score your four pillars (1-5). Which has improved most since Week 1? That is real progress.',
        },
      ],
    },
  },
  {
    id: 'w6d2',
    week: 6,
    day: 2,
    title: 'The Perfectionism Trap',
    category: 'identity',
    readTimeSeconds: 100,
    tryThisToday: 'After any imperfect moment today, say: "Good enough is good enough." Perfectionism is not your friend — consistency is.',
    whyThisWorks: 'All-or-nothing thinking is the single biggest predictor of diet failure. People who aim for 80% consistency outperform those who aim for 100% because perfection is unsustainable and its failure triggers spirals.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Perfectionism feels productive.',
          body: '"I will follow the plan perfectly this week."\n\nIt sounds good. It feels motivated. And it sets you up to fail.\n\nBecause when Monday is perfect and Tuesday is perfect but Wednesday has pizza — perfectionism says: "You ruined it. Start again Monday."',
        },
        {
          type: 'text',
          headline: 'All-or-nothing is the real enemy.',
          body: 'Not the pizza. Not the skipped structure. Not the extra points.\n\nThe real enemy is the thinking pattern that turns one imperfect meal into a three-day spiral.\n\n"I ruined it" → "Might as well keep eating" → "I will start again next week" → guilt → repeat.\n\nThis loop has destroyed more progress than any single food.',
        },
        {
          type: 'diagram',
          headline: 'The Spectrum',
          diagram: 'perfectionism_spectrum',
          body: 'You do not need to be perfect. You need to be consistent enough.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'When something is imperfect: "Good enough is good enough." Then continue.',
        },
      ],
    },
  },
  {
    id: 'w6d3',
    week: 6,
    day: 3,
    title: 'Weight Fluctuation Reality',
    category: 'identity',
    readTimeSeconds: 90,
    tryThisToday: 'If you weigh yourself, look at your weekly average, not today\'s number. If you are trending down or stable, you are on track.',
    whyThisWorks: 'Daily weight can fluctuate 1-2kg from water, salt, hormones, and digestion alone. Reacting to daily numbers creates anxiety that undermines the calm, steady approach that actually produces results.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Daily weight is noise.',
          body: 'Your weight can change 1-2kg in a single day. Water retention, salt intake, hormones, digestion, sleep — all affect the number.\n\nOne day up does not mean you failed. One day down does not mean you succeeded.\n\nThe daily number is noise. The weekly trend is signal.',
        },
        {
          type: 'text',
          headline: 'Weekly trends tell the truth.',
          body: 'Look at your average weight over 7 days. Compare week to week.\n\nIf the weekly average is slowly trending down or holding steady: you are on track.\n\nIf it spikes one morning: your body had extra water. That is physiology, not failure.',
        },
        {
          type: 'text',
          headline: 'Beyond the number.',
          body: 'Better measures of real change:\n\nHow do your clothes fit?\nHow is your energy at 3pm?\nDo you arrive at meals calmer?\nAre you sleeping better?\nDo you recover from slips faster?\n\nThese are the changes that last. The scale catches up.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Check your weekly trend, not today\'s number. If trending right: trust the process.',
        },
      ],
    },
  },
  {
    id: 'w6d4',
    week: 6,
    day: 4,
    title: 'Non-Scale Victories',
    category: 'identity',
    readTimeSeconds: 90,
    tryThisToday: 'Write down three non-scale victories from the past 6 weeks. Energy, mood, clothes, confidence, sleep — anything that changed.',
    whyThisWorks: 'Tracking non-scale victories builds motivation that is independent of weight fluctuations. People who celebrate behavioural wins maintain their methods longer than those who only celebrate scale drops.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'The real wins.',
          body: 'Climbing stairs without thinking about it.\nGetting dressed without dreading it.\nGoing to a restaurant without anxiety.\nWaking up with energy instead of dread.\nCatching a craving and letting it pass.\nSaying "I am good, thanks" without guilt.\n\nNone of these show on a scale. All of them show in your life.',
        },
        {
          type: 'text',
          headline: 'What freedom feels like.',
          body: 'Imagine going to the beach and thinking about the water, not your body.\n\nImagine getting dressed and not thinking about your weight.\n\nImagine eating out and enjoying it — fully — without the guilt after.\n\nThat is freedom. And it comes from the stability you are building, not from a number.',
        },
        {
          type: 'reflection',
          headline: 'Your victories',
          prompt: 'What has changed in 6 weeks that has nothing to do with weight? Energy? Confidence? Sleep? Clothes? Mood? Write your non-scale victories.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Write three non-scale victories. Keep them. Read them when the scale frustrates you.',
        },
      ],
    },
  },
  {
    id: 'w6d5',
    week: 6,
    day: 5,
    title: 'Plateaus Are Normal',
    category: 'identity',
    readTimeSeconds: 100,
    tryThisToday: 'If your weight has stalled: check protein, check liquid points, check consistency. Adjust one thing. Do not restrict more.',
    whyThisWorks: 'Plateaus are a normal physiological response. Your body adapts to a lower intake. The solution is targeted adjustment (more protein, fewer liquid points), not further restriction — which backfires by slowing metabolism further.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'Your body adapts.',
          body: 'After initial weight loss, progress often pauses. This is not failure — it is your body adjusting to a new normal.\n\nPlateaus happen to everyone. They are a sign your body is recalibrating, not that the method stopped working.',
        },
        {
          type: 'text',
          headline: 'Do not restrict more.',
          body: 'The instinct when weight stalls: eat less. Cut more. Restrict harder.\n\nThis backfires. Severe restriction slows your metabolism, increases cravings, and leads to the binge-restrict cycle.\n\nInstead: adjust smartly.',
        },
        {
          type: 'text',
          headline: 'The plateau checklist.',
          body: 'When weight stalls, check these:\n\n1. Is protein still high? (Often it drifts down)\n2. Are liquid points creeping in? (Coffee drinks, juices, alcohol)\n3. Are you consistent 5+ days a week?\n4. Has portion size crept up?\n5. Are you sleeping enough?\n\nUsually one of these has shifted. Fix the drift — do not add restriction.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Run the checklist. Find the drift. Adjust one thing. Not two. One.',
        },
      ],
    },
  },
  {
    id: 'w6d6',
    week: 6,
    day: 6,
    title: 'The Self-Sabotage Loop',
    category: 'identity',
    readTimeSeconds: 100,
    tryThisToday: 'After any off-plan moment, say: "I am not starting over. I am continuing." Then return at the next meal.',
    whyThisWorks: 'Self-sabotage is not a character flaw. It is a pattern: slip → guilt → "I ruined it" → give up → restart. Recognising the pattern as a pattern — not a truth about who you are — is the first step to breaking it.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'The pattern.',
          body: 'Slip → guilt → "I ruined it" → eat more → guilt increases → "I will start again Monday" → Monday arrives → try perfectly → slip → repeat.\n\nThis is not weakness. This is a recognisable pattern. And patterns can be interrupted.',
        },
        {
          type: 'text',
          headline: 'You are not starting over.',
          body: 'Three days off does not erase what came before. A bad week does not reset you to square one.\n\nYou are not starting over. You are continuing.\n\nThe system did not break. You took a break. Now you return. Not punishment. Just structure.',
        },
        {
          type: 'text',
          headline: 'Break the loop.',
          body: 'The interruption point is between "I slipped" and "I ruined it."\n\nOld response: "I had pizza. I ruined it. Might as well have dessert too."\n\nNew response: "I had pizza. That was one meal. I return at the next one."\n\nThe slip already happened. What happens next is your choice. And choosing to return — that is who you are now.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'After any imperfect moment: "I am not starting over. I am continuing."',
        },
      ],
    },
  },
  {
    id: 'w6d7',
    week: 6,
    day: 7,
    title: 'Redefining Success',
    category: 'identity',
    readTimeSeconds: 80,
    tryThisToday: 'Do your weekly check-in. Write your personal definition of success — beyond the scale.',
    whyThisWorks: 'People who define success broadly (energy, stability, consistency, identity) sustain their methods far longer than those with a single metric. Your definition of success shapes what you notice, what you celebrate, and what keeps you going.',
    content: {
      screens: [
        {
          type: 'text',
          headline: 'What does success mean to you?',
          body: 'If success is only a number on a scale, you will feel like a failure on most days.\n\nBut if success includes: consistency, energy, emotional calm, returning after slips, and feeling steady — then you are succeeding right now.',
        },
        {
          type: 'reflection',
          headline: 'Your definition',
          prompt: 'Write your personal definition of success. Include at least three measures that have nothing to do with weight.',
        },
        {
          type: 'text',
          headline: 'Adherence over perfection.',
          body: 'A plan you can repeat forever beats a plan you can not maintain.\n\nThat is not a compromise. That is the strategy.\n\nSuccess is not the perfect week. Success is the method you return to, week after week, without needing to start over.',
        },
        {
          type: 'action',
          headline: 'Try this today',
          prompt: 'Weekly check-in. Then write: "Success for me means ___." Keep it. Own it.',
        },
      ],
    },
  },
];
