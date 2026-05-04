import {
  generateInsights,
  getUnshownInsights,
  markInsightShown,
  markInsightAcknowledged,
  markInsightDismissed,
  buildPatternContext,
  generatePlateauInsight,
} from '../../src/services/insights';
import type { BehaviorPattern, PatternInsight, BehaviorPatternType, PlateauDetection } from '../../src/types';

// ─── Helpers ──────────────────────────────────────────────

function makePattern(overrides: Partial<BehaviorPattern> = {}): BehaviorPattern {
  return {
    id: 'pat_' + Math.random().toString(36).slice(2),
    type: 'slip_time_cluster',
    confidence: 0.8,
    description: 'Your slips tend to cluster on Mondays.',
    evidenceDates: ['2026-03-01', '2026-03-08'],
    firstDetected: '2026-03-01T00:00:00Z',
    lastDetected: '2026-03-08T00:00:00Z',
    occurrenceCount: 5,
    ...overrides,
  };
}

function makeInsight(overrides: Partial<PatternInsight> = {}): PatternInsight {
  return {
    id: 'ins_' + Math.random().toString(36).slice(2),
    patternId: 'pat_test',
    observationText: 'Test observation.',
    generatedAt: '2026-03-01T00:00:00Z',
    ...overrides,
  };
}

function daysAgoIso(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

// ─── Template Generation ──────────────────────────────────

describe('generateInsights', () => {
  it('generates insight from a pattern with no existing insights', () => {
    const patterns = [makePattern()];
    const result = generateInsights(patterns, []);
    expect(result).toHaveLength(1);
    expect(result[0].patternId).toBe(patterns[0].id);
    expect(result[0].observationText).toBeTruthy();
    expect(result[0].generatedAt).toBeTruthy();
  });

  it('generates insights for all pattern types', () => {
    const types: BehaviorPatternType[] = [
      'slip_time_cluster',
      'meal_timing_drift',
      'craving_time_map',
      'mood_food_correlation',
      'context_slip_link',
      'energy_meal_quality',
    ];

    for (const type of types) {
      const patterns = [makePattern({ id: `pat_${type}`, type })];
      const result = generateInsights(patterns, []);
      expect(result).toHaveLength(1);
      expect(result[0].observationText.length).toBeGreaterThan(10);
    }
  });

  it('limits to max 2 new insights per day', () => {
    const patterns = [
      makePattern({ id: 'p1', type: 'slip_time_cluster' }),
      makePattern({ id: 'p2', type: 'meal_timing_drift' }),
      makePattern({ id: 'p3', type: 'craving_time_map' }),
    ];

    const result = generateInsights(patterns, []);
    expect(result).toHaveLength(2); // Max 2 per day
  });

  it('respects daily limit with existing insights from today', () => {
    const patterns = [makePattern({ id: 'p_new' })];
    const existing = [
      makeInsight({ patternId: 'p_old1', generatedAt: new Date().toISOString() }),
      makeInsight({ patternId: 'p_old2', generatedAt: new Date().toISOString() }),
    ];

    const result = generateInsights(patterns, existing);
    // Should not add more since 2 already generated today
    expect(result).toHaveLength(2);
  });

  it('skips patterns on 7-day cooldown', () => {
    const pattern = makePattern({ id: 'p_cool' });
    const existing = [
      makeInsight({ patternId: 'p_cool', generatedAt: daysAgoIso(3) }),
    ];

    const result = generateInsights([pattern], existing);
    // Should not generate new insight (3 days < 7 day cooldown)
    expect(result).toHaveLength(1); // Only the existing one
  });

  it('generates insight after 7-day cooldown expires', () => {
    const pattern = makePattern({ id: 'p_expired' });
    const existing = [
      makeInsight({ patternId: 'p_expired', generatedAt: daysAgoIso(8) }),
    ];

    const result = generateInsights([pattern], existing);
    expect(result).toHaveLength(2); // Existing + new
    expect(result[1].patternId).toBe('p_expired');
  });

  it('respects 30-day cooldown for dismissed insights', () => {
    const pattern = makePattern({ id: 'p_dismissed' });
    const existing = [
      makeInsight({
        patternId: 'p_dismissed',
        generatedAt: daysAgoIso(10),
        dismissedAt: daysAgoIso(10),
      }),
    ];

    const result = generateInsights([pattern], existing);
    // Should not generate (10 days < 30 day dismiss cooldown)
    expect(result).toHaveLength(1);
  });

  it('generates after 30-day dismiss cooldown expires', () => {
    const pattern = makePattern({ id: 'p_dismiss_expired' });
    const existing = [
      makeInsight({
        patternId: 'p_dismiss_expired',
        generatedAt: daysAgoIso(35),
        dismissedAt: daysAgoIso(31),
      }),
    ];

    const result = generateInsights([pattern], existing);
    expect(result).toHaveLength(2);
  });

  it('appends new insights to existing array', () => {
    const existing = [makeInsight({ id: 'existing_1', patternId: 'old' })];
    const patterns = [makePattern({ id: 'new_pat' })];

    const result = generateInsights(patterns, existing);
    expect(result[0].id).toBe('existing_1');
    expect(result.length).toBe(2);
  });
});

// ─── Tone Validation ──────────────────────────────────────

describe('tone validation', () => {
  const PRESCRIPTIVE_WORDS = ['should', 'must', "don't", 'stop', 'avoid', 'try to', 'need to'];

  it('never uses prescriptive language in generated insights', () => {
    const types: BehaviorPatternType[] = [
      'slip_time_cluster',
      'meal_timing_drift',
      'craving_time_map',
      'mood_food_correlation',
      'context_slip_link',
      'energy_meal_quality',
    ];

    for (const type of types) {
      const pattern = makePattern({ id: `pat_tone_${type}`, type });
      const result = generateInsights([pattern], []);
      const text = result[0].observationText.toLowerCase();

      for (const word of PRESCRIPTIVE_WORDS) {
        expect(text).not.toContain(word);
      }
    }
  });
});

// ─── Insight Lifecycle ────────────────────────────────────

describe('getUnshownInsights', () => {
  it('returns insights not yet shown', () => {
    const insights = [
      makeInsight({ id: 'i1' }),
      makeInsight({ id: 'i2', shownAt: '2026-03-01T00:00:00Z' }),
      makeInsight({ id: 'i3' }),
    ];

    const unshown = getUnshownInsights(insights);
    expect(unshown).toHaveLength(2);
    expect(unshown.map((i) => i.id)).toEqual(['i1', 'i3']);
  });

  it('excludes dismissed insights', () => {
    const insights = [
      makeInsight({ id: 'i1', dismissedAt: '2026-03-01T00:00:00Z' }),
      makeInsight({ id: 'i2' }),
    ];

    const unshown = getUnshownInsights(insights);
    expect(unshown).toHaveLength(1);
    expect(unshown[0].id).toBe('i2');
  });

  it('returns empty array when all are shown', () => {
    const insights = [
      makeInsight({ id: 'i1', shownAt: '2026-03-01T00:00:00Z' }),
    ];
    expect(getUnshownInsights(insights)).toHaveLength(0);
  });
});

describe('markInsightShown', () => {
  it('sets shownAt timestamp on the correct insight', () => {
    const insights = [
      makeInsight({ id: 'i1' }),
      makeInsight({ id: 'i2' }),
    ];

    const result = markInsightShown(insights, 'i1');
    expect(result[0].shownAt).toBeTruthy();
    expect(result[1].shownAt).toBeUndefined();
  });
});

describe('markInsightAcknowledged', () => {
  it('sets acknowledgedAt timestamp', () => {
    const insights = [makeInsight({ id: 'i1', shownAt: '2026-03-01T00:00:00Z' })];
    const result = markInsightAcknowledged(insights, 'i1');
    expect(result[0].acknowledgedAt).toBeTruthy();
  });
});

describe('markInsightDismissed', () => {
  it('sets dismissedAt timestamp', () => {
    const insights = [makeInsight({ id: 'i1', shownAt: '2026-03-01T00:00:00Z' })];
    const result = markInsightDismissed(insights, 'i1');
    expect(result[0].dismissedAt).toBeTruthy();
  });
});

// ─── Coach Context ────────────────────────────────────────

describe('buildPatternContext', () => {
  it('returns empty string when no patterns', () => {
    expect(buildPatternContext([], [])).toBe('');
  });

  it('includes pattern descriptions', () => {
    const patterns = [
      makePattern({ description: 'Slips cluster on Mondays' }),
    ];

    const context = buildPatternContext(patterns, []);
    expect(context).toContain('PATTERN OBSERVATIONS');
    expect(context).toContain('Slips cluster on Mondays');
  });

  it('limits to top 3 patterns', () => {
    const patterns = [
      makePattern({ id: 'p1', description: 'Pattern 1', confidence: 0.9 }),
      makePattern({ id: 'p2', description: 'Pattern 2', confidence: 0.8 }),
      makePattern({ id: 'p3', description: 'Pattern 3', confidence: 0.7 }),
      makePattern({ id: 'p4', description: 'Pattern 4', confidence: 0.6 }),
    ];

    const context = buildPatternContext(patterns, []);
    expect(context).toContain('Pattern 1');
    expect(context).toContain('Pattern 2');
    expect(context).toContain('Pattern 3');
    expect(context).not.toContain('Pattern 4');
  });

  it('includes shown insights that are not dismissed', () => {
    const patterns = [makePattern()];
    const insights = [
      makeInsight({
        observationText: 'Your energy dips after lunch.',
        shownAt: '2026-03-01T00:00:00Z',
      }),
    ];

    const context = buildPatternContext(patterns, insights);
    expect(context).toContain('Your energy dips after lunch.');
  });

  it('excludes dismissed insights from context', () => {
    const patterns = [makePattern()];
    const insights = [
      makeInsight({
        observationText: 'Dismissed observation.',
        shownAt: '2026-03-01T00:00:00Z',
        dismissedAt: '2026-03-02T00:00:00Z',
      }),
    ];

    const context = buildPatternContext(patterns, insights);
    expect(context).not.toContain('Dismissed observation.');
  });

  it('includes confidence percentage', () => {
    const patterns = [makePattern({ confidence: 0.85 })];
    const context = buildPatternContext(patterns, []);
    expect(context).toContain('85%');
  });

  it('marks acknowledged insights', () => {
    const patterns = [makePattern()];
    const insights = [
      makeInsight({
        observationText: 'Acked insight.',
        shownAt: '2026-03-01T00:00:00Z',
        acknowledgedAt: '2026-03-01T01:00:00Z',
      }),
    ];

    const context = buildPatternContext(patterns, insights);
    expect(context).toContain('(acknowledged)');
  });
});

// ─── Plateau Insights ────────────────────────────────────

describe('generatePlateauInsight', () => {
  const basePlateau: PlateauDetection = {
    status: 'confirmed',
    startDate: '2026-03-01',
    durationDays: 21,
    weightRange: { min: 74.9, max: 75.1, change: 0.2 },
    diagnostics: { pointsAdherence: 0.85, proteinAdequacy: 0.8, loggingConsistency: 0.9 },
    detectedAt: '2026-03-22T10:00:00Z',
  };

  it('generates insight for confirmed plateau', () => {
    const result = generatePlateauInsight(basePlateau, []);
    expect(result).not.toBeNull();
    expect(result!.observationText).toContain('weight has been steady');
    expect(result!.observationText).toContain('3 weeks');
  });

  it('returns null for possible plateau', () => {
    const result = generatePlateauInsight({ ...basePlateau, status: 'possible' }, []);
    expect(result).toBeNull();
  });

  it('returns null for no plateau', () => {
    const result = generatePlateauInsight({ ...basePlateau, status: 'none' }, []);
    expect(result).toBeNull();
  });

  it('respects cooldown — does not generate within 7 days of previous', () => {
    const existing = [
      makeInsight({
        observationText: 'Your weight has been steady for about 2 weeks.',
        generatedAt: daysAgoIso(3),
      }),
    ];
    const result = generatePlateauInsight(basePlateau, existing);
    expect(result).toBeNull();
  });

  it('generates after cooldown expires', () => {
    const existing = [
      makeInsight({
        observationText: 'Your weight has been steady for about 2 weeks.',
        generatedAt: daysAgoIso(8),
      }),
    ];
    const result = generatePlateauInsight(basePlateau, existing);
    expect(result).not.toBeNull();
  });
});
