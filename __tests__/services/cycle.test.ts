import {
  getCurrentPhase,
  getPhaseForDay,
  getCycleContextTag,
  buildCycleContext,
  createDefaultCyclePreferences,
  recordPeriodStart,
} from '../../src/services/cycle';
import type { CyclePreferences } from '../../src/types';

// ─── Helpers ──────────────────────────────────────────────

function makePrefs(overrides: Partial<CyclePreferences> = {}): CyclePreferences {
  return {
    enabled: true,
    averageCycleLength: 28,
    averagePeriodLength: 5,
    lastPeriodStart: '2026-03-01',
    sourcePreference: 'manual',
    ...overrides,
  };
}

function daysFromDate(base: string, days: number): string {
  const d = new Date(base + 'T12:00:00');
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

// ─── getPhaseForDay ──────────────────────────────────────

describe('getPhaseForDay', () => {
  it('returns menstrual for days 1-5 in a 28-day cycle', () => {
    expect(getPhaseForDay(1, 28)).toBe('menstrual');
    expect(getPhaseForDay(3, 28)).toBe('menstrual');
    expect(getPhaseForDay(5, 28)).toBe('menstrual');
  });

  it('returns follicular for days 6-13 in a 28-day cycle', () => {
    expect(getPhaseForDay(6, 28)).toBe('follicular');
    expect(getPhaseForDay(10, 28)).toBe('follicular');
    expect(getPhaseForDay(13, 28)).toBe('follicular');
  });

  it('returns ovulatory for days 14-16 in a 28-day cycle', () => {
    expect(getPhaseForDay(14, 28)).toBe('ovulatory');
    expect(getPhaseForDay(16, 28)).toBe('ovulatory');
  });

  it('returns luteal for days 17-28 in a 28-day cycle', () => {
    expect(getPhaseForDay(17, 28)).toBe('luteal');
    expect(getPhaseForDay(22, 28)).toBe('luteal');
    expect(getPhaseForDay(28, 28)).toBe('luteal');
  });

  it('scales phases for longer cycles (35 days)', () => {
    // Menstrual end: round(35 * 0.18) = 6
    expect(getPhaseForDay(1, 35)).toBe('menstrual');
    expect(getPhaseForDay(6, 35)).toBe('menstrual');
    expect(getPhaseForDay(7, 35)).toBe('follicular');
    // Luteal starts after ovulatory end: round(35 * 0.57) = 20
    expect(getPhaseForDay(21, 35)).toBe('luteal');
    expect(getPhaseForDay(35, 35)).toBe('luteal');
  });
});

// ─── getCurrentPhase ─────────────────────────────────────

describe('getCurrentPhase', () => {
  it('returns null when tracking is disabled', () => {
    const prefs = makePrefs({ enabled: false });
    expect(getCurrentPhase(prefs, '2026-03-05')).toBeNull();
  });

  it('returns null when no period start date', () => {
    const prefs = makePrefs({ lastPeriodStart: undefined });
    expect(getCurrentPhase(prefs, '2026-03-05')).toBeNull();
  });

  it('returns null for future dates (before period start)', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-03-10' });
    expect(getCurrentPhase(prefs, '2026-03-05')).toBeNull();
  });

  it('returns menstrual phase on day 1 (period start day)', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-03-01' });
    const result = getCurrentPhase(prefs, '2026-03-01');
    expect(result).not.toBeNull();
    expect(result!.phase).toBe('menstrual');
    expect(result!.dayInCycle).toBe(1);
    expect(result!.confidence).toBe(1);
  });

  it('returns follicular phase mid-cycle', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-03-01' });
    // Day 10: March 10
    const result = getCurrentPhase(prefs, '2026-03-10');
    expect(result!.phase).toBe('follicular');
    expect(result!.dayInCycle).toBe(10);
  });

  it('returns luteal phase at day 20', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-03-01' });
    // Day 20: March 20
    const result = getCurrentPhase(prefs, '2026-03-20');
    expect(result!.phase).toBe('luteal');
    expect(result!.dayInCycle).toBe(20);
  });

  it('wraps into next cycle correctly', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-03-01' });
    // Day 30 = (30 % 28) + 1 = day 3 of next cycle
    const result = getCurrentPhase(prefs, '2026-03-31');
    expect(result!.phase).toBe('menstrual');
    expect(result!.dayInCycle).toBe(3);
  });

  it('reduces confidence after multiple cycles without confirmation', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-01-01' });
    // ~2.5 months later = ~2-3 cycles passed
    const result = getCurrentPhase(prefs, '2026-03-15');
    expect(result!.confidence).toBeLessThan(1);
    expect(result!.confidence).toBeGreaterThan(0);
  });

  it('includes nutrition and exercise notes', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-03-01' });
    const result = getCurrentPhase(prefs, '2026-03-20'); // luteal
    expect(result!.nutritionNote).toContain('Hunger often increases');
    expect(result!.exerciseNote).toContain('Energy may dip');
  });

  it('returns correct notes for each phase', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-03-01' });

    // Menstrual (day 3)
    const menstrual = getCurrentPhase(prefs, '2026-03-03');
    expect(menstrual!.nutritionNote).toContain('Iron-rich');

    // Follicular (day 8)
    const follicular = getCurrentPhase(prefs, '2026-03-08');
    expect(follicular!.nutritionNote).toContain('Energy tends to rise');

    // Ovulatory (day 15)
    const ovulatory = getCurrentPhase(prefs, '2026-03-15');
    expect(ovulatory!.nutritionNote).toContain('peak-energy');

    // Luteal (day 20)
    const luteal = getCurrentPhase(prefs, '2026-03-20');
    expect(luteal!.nutritionNote).toContain('100-300 extra points');
  });
});

// ─── getCycleContextTag ──────────────────────────────────

describe('getCycleContextTag', () => {
  it('returns null when tracking is disabled', () => {
    const prefs = makePrefs({ enabled: false });
    expect(getCycleContextTag(prefs, '2026-03-05')).toBeNull();
  });

  it('returns correct EMA context tag for each phase', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-03-01' });

    expect(getCycleContextTag(prefs, '2026-03-03')).toBe('cycle_menstrual');
    expect(getCycleContextTag(prefs, '2026-03-08')).toBe('cycle_follicular');
    expect(getCycleContextTag(prefs, '2026-03-15')).toBe('cycle_ovulatory');
    expect(getCycleContextTag(prefs, '2026-03-20')).toBe('cycle_luteal');
  });

  it('returns null when confidence is too low', () => {
    const prefs = makePrefs({ lastPeriodStart: '2025-01-01' }); // Very old
    expect(getCycleContextTag(prefs, '2026-03-15')).toBeNull();
  });
});

// ─── buildCycleContext ───────────────────────────────────

describe('buildCycleContext', () => {
  it('returns empty string when tracking is disabled', () => {
    const prefs = makePrefs({ enabled: false });
    expect(buildCycleContext(prefs, '2026-03-05')).toBe('');
  });

  it('returns empty string when confidence is too low', () => {
    const prefs = makePrefs({ lastPeriodStart: '2025-01-01' });
    expect(buildCycleContext(prefs, '2026-03-15')).toBe('');
  });

  it('includes phase, day, nutrition, and movement info', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-03-01' });
    const context = buildCycleContext(prefs, '2026-03-20');
    expect(context).toContain('CYCLE AWARENESS');
    expect(context).toContain('luteal');
    expect(context).toContain('day 20');
    expect(context).toContain('Nutrition:');
    expect(context).toContain('Movement:');
  });

  it('includes privacy-aware coaching instructions', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-03-01' });
    const context = buildCycleContext(prefs, '2026-03-20');
    expect(context).toContain('Never use "fertility window"');
    expect(context).toContain('Normalise hunger changes');
  });
});

// ─── createDefaultCyclePreferences ───────────────────────

describe('createDefaultCyclePreferences', () => {
  it('returns disabled preferences with sensible defaults', () => {
    const defaults = createDefaultCyclePreferences();
    expect(defaults.enabled).toBe(false);
    expect(defaults.averageCycleLength).toBe(28);
    expect(defaults.averagePeriodLength).toBe(5);
    expect(defaults.sourcePreference).toBe('manual');
    expect(defaults.lastPeriodStart).toBeUndefined();
  });
});

// ─── recordPeriodStart ───────────────────────────────────

describe('recordPeriodStart', () => {
  it('sets the lastPeriodStart date', () => {
    const prefs = makePrefs({ lastPeriodStart: undefined });
    const updated = recordPeriodStart(prefs, '2026-03-15');
    expect(updated.lastPeriodStart).toBe('2026-03-15');
  });

  it('updates average cycle length when previous start exists', () => {
    const prefs = makePrefs({
      lastPeriodStart: '2026-02-15',
      averageCycleLength: 28,
    });
    // 28 days later
    const updated = recordPeriodStart(prefs, '2026-03-15');
    // Weighted: round(28 * 0.7 + 28 * 0.3) = 28
    expect(updated.averageCycleLength).toBe(28);
    expect(updated.lastPeriodStart).toBe('2026-03-15');
  });

  it('adjusts average for shorter cycles', () => {
    const prefs = makePrefs({
      lastPeriodStart: '2026-02-15',
      averageCycleLength: 28,
    });
    // 25 days later
    const updated = recordPeriodStart(prefs, '2026-03-12');
    // Weighted: round(28 * 0.7 + 25 * 0.3) = round(19.6 + 7.5) = 27
    expect(updated.averageCycleLength).toBe(27);
  });

  it('ignores implausible gaps (< 21 days)', () => {
    const prefs = makePrefs({
      lastPeriodStart: '2026-03-01',
      averageCycleLength: 28,
    });
    // Only 10 days later — not a real cycle
    const updated = recordPeriodStart(prefs, '2026-03-11');
    expect(updated.averageCycleLength).toBe(28); // Unchanged
  });

  it('ignores implausible gaps (> 45 days)', () => {
    const prefs = makePrefs({
      lastPeriodStart: '2026-01-01',
      averageCycleLength: 28,
    });
    // 60 days later — likely missed a period
    const updated = recordPeriodStart(prefs, '2026-03-02');
    expect(updated.averageCycleLength).toBe(28); // Unchanged
  });

  it('does not mutate the original preferences', () => {
    const prefs = makePrefs({ lastPeriodStart: '2026-02-15' });
    const original = { ...prefs };
    recordPeriodStart(prefs, '2026-03-15');
    expect(prefs).toEqual(original);
  });
});
