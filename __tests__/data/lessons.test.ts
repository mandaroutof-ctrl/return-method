import { week1Lessons } from '../../src/data/lessons/week1';
import { week2Lessons } from '../../src/data/lessons/week2';
import { week3Lessons } from '../../src/data/lessons/week3';
import { week4Lessons } from '../../src/data/lessons/week4';
import { week5Lessons } from '../../src/data/lessons/week5';
import { week6Lessons } from '../../src/data/lessons/week6';
import { week7Lessons } from '../../src/data/lessons/week7';
import { week8Lessons } from '../../src/data/lessons/week8';
import { week9Lessons } from '../../src/data/lessons/week9';
import { week10Lessons } from '../../src/data/lessons/week10';
import { week11Lessons } from '../../src/data/lessons/week11';
import { week12Lessons } from '../../src/data/lessons/week12';
import { decisionFlows } from '../../src/data/flows/decision-flows';
import { cravingRedirects } from '../../src/data/cravings';
import type { MicroLesson, LessonCategory } from '../../src/types';

const allLessons: MicroLesson[] = [
  ...week1Lessons,
  ...week2Lessons,
  ...week3Lessons,
  ...week4Lessons,
  ...week5Lessons,
  ...week6Lessons,
  ...week7Lessons,
  ...week8Lessons,
  ...week9Lessons,
  ...week10Lessons,
  ...week11Lessons,
  ...week12Lessons,
];

const validCategories: LessonCategory[] = [
  'structure',
  'habits',
  'emotions',
  'identity',
  'advanced',
];

const validDiagramTypes = [
  'plate_formula',
  'timing_rhythm',
  'habit_loop',
  'decisive_moment',
  'emotional_interruption',
  'glucose_curve',
  'identity_layers',
  'return_rule',
  'batch_cooking',
  'identity_evidence',
  'stability_dashboard',
  'perfectionism_spectrum',
];

// ─── Lesson count ───────────────────────────────────────

describe('Lesson data integrity', () => {
  it('contains exactly 84 lessons (7 per week × 12 weeks)', () => {
    expect(allLessons).toHaveLength(84);
  });

  it.each([
    ['week1', week1Lessons],
    ['week2', week2Lessons],
    ['week3', week3Lessons],
    ['week4', week4Lessons],
    ['week5', week5Lessons],
    ['week6', week6Lessons],
    ['week7', week7Lessons],
    ['week8', week8Lessons],
    ['week9', week9Lessons],
    ['week10', week10Lessons],
    ['week11', week11Lessons],
    ['week12', week12Lessons],
  ])('%s has exactly 7 lessons', (_name, lessons) => {
    expect(lessons).toHaveLength(7);
  });

  // ─── Required fields ─────────────────────────────────

  describe('required fields', () => {
    it.each(allLessons.map((l) => [l.id, l]))('%s has all required fields', (_id, lesson) => {
      expect(lesson.id).toBeTruthy();
      expect(typeof lesson.id).toBe('string');
      expect(lesson.week).toBeGreaterThanOrEqual(1);
      expect(lesson.week).toBeLessThanOrEqual(12);
      expect(lesson.day).toBeGreaterThanOrEqual(1);
      expect(lesson.day).toBeLessThanOrEqual(7);
      expect(lesson.title).toBeTruthy();
      expect(typeof lesson.title).toBe('string');
      expect(validCategories).toContain(lesson.category);
      expect(lesson.content).toBeDefined();
      expect(lesson.content.screens).toBeDefined();
      expect(lesson.content.screens.length).toBeGreaterThan(0);
      expect(lesson.tryThisToday).toBeTruthy();
      expect(lesson.readTimeSeconds).toBeGreaterThan(0);
      expect(lesson.readTimeSeconds).toBeLessThanOrEqual(180);
    });
  });

  // ─── Unique IDs ───────────────────────────────────────

  it('has unique lesson IDs', () => {
    const ids = allLessons.map((l) => l.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  // ─── Week/day consistency ─────────────────────────────

  it('lessons match their week file', () => {
    const weekArrays: MicroLesson[][] = [
      week1Lessons,
      week2Lessons,
      week3Lessons,
      week4Lessons,
      week5Lessons,
      week6Lessons,
      week7Lessons,
      week8Lessons,
      week9Lessons,
      week10Lessons,
      week11Lessons,
      week12Lessons,
    ];
    weekArrays.forEach((lessons, index) => {
      const expectedWeek = index + 1;
      lessons.forEach((lesson) => {
        expect(lesson.week).toBe(expectedWeek);
      });
    });
  });

  it('each week has days 1-7', () => {
    const weekArrays: MicroLesson[][] = [
      week1Lessons,
      week2Lessons,
      week3Lessons,
      week4Lessons,
      week5Lessons,
      week6Lessons,
      week7Lessons,
      week8Lessons,
      week9Lessons,
      week10Lessons,
      week11Lessons,
      week12Lessons,
    ];
    weekArrays.forEach((lessons) => {
      const days = lessons.map((l) => l.day).sort();
      expect(days).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });
  });

  // ─── Screen content ───────────────────────────────────

  it('all screens have valid types', () => {
    const validTypes = ['text', 'diagram', 'reflection', 'action'];
    allLessons.forEach((lesson) => {
      lesson.content.screens.forEach((screen) => {
        expect(validTypes).toContain(screen.type);
      });
    });
  });

  it('diagram screens reference valid diagram types', () => {
    allLessons.forEach((lesson) => {
      lesson.content.screens
        .filter((s) => s.type === 'diagram' && s.diagram)
        .forEach((screen) => {
          expect(validDiagramTypes).toContain(screen.diagram);
        });
    });
  });

  it('read time is under 3 minutes for all lessons', () => {
    allLessons.forEach((lesson) => {
      expect(lesson.readTimeSeconds).toBeLessThanOrEqual(180);
    });
  });

  // ─── No shame language ────────────────────────────────

  it('contains no shame language', () => {
    // Words that should never appear as prescriptive labels.
    // Some may appear in negating/deconstructive context (e.g. "no forbidden foods",
    // "replaces good/bad food thinking") — those are allowed.
    const shamePatterns = [
      { word: 'cheat', allowedContexts: [] },
      { word: 'guilty', allowedContexts: [] },
      { word: 'sinful', allowedContexts: [] },
      { word: 'naughty', allowedContexts: [] },
    ];

    allLessons.forEach((lesson) => {
      const allText = [
        lesson.title,
        lesson.tryThisToday,
        lesson.whyThisWorks || '',
        ...lesson.content.screens.map((s) => `${s.headline || ''} ${s.body || ''} ${s.prompt || ''}`),
      ].join(' ').toLowerCase();

      shamePatterns.forEach(({ word }) => {
        expect(allText).not.toContain(word);
      });
    });
  });
});

// ─── Decision Flows ─────────────────────────────────────

describe('Decision flow data integrity', () => {
  it('contains at least 4 flows', () => {
    expect(decisionFlows.length).toBeGreaterThanOrEqual(4);
  });

  it('each flow has required fields', () => {
    decisionFlows.forEach((flow) => {
      expect(flow.id).toBeTruthy();
      expect(flow.title).toBeTruthy();
      expect(flow.trigger).toBeTruthy();
      expect(flow.steps.length).toBeGreaterThan(0);
    });
  });

  it('each flow has unique ID', () => {
    const ids = decisionFlows.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all step references point to existing steps', () => {
    decisionFlows.forEach((flow) => {
      const stepIds = new Set(flow.steps.map((s) => s.id));
      flow.steps.forEach((step) => {
        if (step.nextStepId) {
          expect(stepIds).toContain(step.nextStepId);
        }
        step.options?.forEach((option) => {
          expect(stepIds).toContain(option.nextStepId);
        });
      });
    });
  });
});

// ─── Craving Redirects ──────────────────────────────────

describe('Craving redirect data integrity', () => {
  it('contains at least 12 craving redirects', () => {
    expect(cravingRedirects.length).toBeGreaterThanOrEqual(12);
  });

  it('each redirect has required fields', () => {
    cravingRedirects.forEach((redirect) => {
      expect(redirect.craving).toBeTruthy();
      expect(redirect.youNeed).toBeTruthy();
      expect(redirect.eatThisInstead).toBeTruthy();
      expect(redirect.whyThisWorks).toBeTruthy();
    });
  });

  it('no duplicate cravings', () => {
    const cravings = cravingRedirects.map((r) => r.craving.toLowerCase());
    expect(new Set(cravings).size).toBe(cravings.length);
  });
});
