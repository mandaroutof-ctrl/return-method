import {
  detectLapse,
  shouldTriggerReturnProtocol,
} from '../../src/services/lapse-detection';
import type { DailyLog } from '../../src/types';

// ─── Helpers ──────────────────────────────────────────────

function makeDailyLog(overrides: Partial<DailyLog> = {}): DailyLog {
  return {
    date: '2026-03-30',
    pointsConsumed: 1500,
    proteinPalms: 3,
    vegetableFists: 3,
    waterGlasses: 6,
    meals: [{ id: 'm1', type: 'lunch', time: '12:00', proteinSource: 'chicken', vegetables: true, estimatedPoints: 500, proteinPalms: 2 }],
    returnedToStructure: false,
    ateOut: false,
    slipped: false,
    ...overrides,
  };
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// ─── Tests ──────────────────────────────────────────────

describe('Lapse Detection', () => {
  describe('detectLapse', () => {
    it('returns "active" when logged yesterday', () => {
      const logs = [makeDailyLog({ date: daysAgo(1), weight: 75 })];
      const result = detectLapse(logs);
      expect(result.status).toBe('active');
      expect(result.daysWithoutLogging).toBeLessThanOrEqual(1);
    });

    it('returns "active" when logged 2 days ago', () => {
      const logs = [makeDailyLog({ date: daysAgo(2), weight: 75 })];
      const result = detectLapse(logs);
      expect(result.status).toBe('active');
    });

    it('returns "gentle_nudge" at 3 days without logging', () => {
      const logs = [makeDailyLog({ date: daysAgo(3), weight: 75 })];
      const result = detectLapse(logs);
      expect(result.status).toBe('gentle_nudge');
      expect(result.daysWithoutLogging).toBe(3);
    });

    it('returns "gentle_nudge" at 5 days without logging', () => {
      const logs = [makeDailyLog({ date: daysAgo(5), weight: 75 })];
      const result = detectLapse(logs);
      expect(result.status).toBe('gentle_nudge');
    });

    it('returns "return_protocol" at 7+ days without logging', () => {
      const logs = [makeDailyLog({ date: daysAgo(7), weight: 75 })];
      const result = detectLapse(logs);
      expect(result.status).toBe('return_protocol');
      expect(result.daysWithoutLogging).toBe(7);
    });

    it('returns "return_protocol" at 14 days without logging', () => {
      const logs = [makeDailyLog({ date: daysAgo(14), weight: 75 })];
      const result = detectLapse(logs);
      expect(result.status).toBe('return_protocol');
      expect(result.daysWithoutLogging).toBe(14);
    });

    it('returns "unknown" when no logs exist', () => {
      const result = detectLapse([]);
      expect(result.status).toBe('unknown');
      expect(result.lastLogDate).toBeNull();
      expect(result.lastWeight).toBeNull();
    });

    it('returns correct lastLogDate and lastWeight', () => {
      const logs = [
        makeDailyLog({ date: daysAgo(4), weight: 75.5 }),
        makeDailyLog({ date: daysAgo(10), weight: 76 }),
      ];
      const result = detectLapse(logs);
      expect(result.lastLogDate).toBe(daysAgo(4));
      expect(result.lastWeight).toBe(75.5);
    });
  });

  describe('shouldTriggerReturnProtocol', () => {
    it('returns true at 7+ days without logging', () => {
      const logs = [makeDailyLog({ date: daysAgo(8), weight: 75 })];
      expect(shouldTriggerReturnProtocol(logs)).toBe(true);
    });

    it('returns false when recently logged', () => {
      const logs = [makeDailyLog({ date: daysAgo(1), weight: 75 })];
      expect(shouldTriggerReturnProtocol(logs)).toBe(false);
    });

    it('returns false when no logs at all', () => {
      expect(shouldTriggerReturnProtocol([])).toBe(false);
    });
  });
});
