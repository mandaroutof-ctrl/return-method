import { calculateRateOfLoss } from '../../src/services/rate-of-loss';

function makeWeightEntries(
  startDate: string,
  weights: number[]
): Array<{ date: string; weight: number }> {
  const start = new Date(startDate + 'T12:00:00Z');
  return weights.map((weight, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return { date: `${y}-${m}-${day}`, weight };
  });
}

describe('Rate of Loss', () => {
  it('reports normal rate at 0.5kg/week: no alert', () => {
    // Lose 0.5kg over 7 days
    const entries = makeWeightEntries('2026-03-01', [80, 79.93, 79.86, 79.78, 79.71, 79.64, 79.57, 79.5]);
    const result = calculateRateOfLoss(entries);
    expect(result.isRapid).toBe(false);
    expect(result.shouldAlert).toBe(false);
    expect(result.message).toBeNull();
  });

  it('detects rapid rate at 1.2kg/week for 1 week: no alert yet', () => {
    // Lose 1.2kg in 7 days
    const entries = makeWeightEntries('2026-03-01', [80, 79.83, 79.66, 79.48, 79.31, 79.14, 78.97, 78.8]);
    const result = calculateRateOfLoss(entries);
    expect(result.isRapid).toBe(true);
    expect(result.consecutiveRapidWeeks).toBe(1);
    expect(result.shouldAlert).toBe(false);
  });

  it('alerts at 2+ consecutive rapid weeks', () => {
    // Lose ~1.2kg/week for 2 weeks (14 days, 2.4kg total)
    const weights: number[] = [];
    for (let i = 0; i <= 14; i++) {
      weights.push(80 - (i * 2.4) / 14);
    }
    const entries = makeWeightEntries('2026-03-01', weights);
    const result = calculateRateOfLoss(entries);
    expect(result.isRapid).toBe(true);
    expect(result.consecutiveRapidWeeks).toBeGreaterThanOrEqual(2);
    expect(result.shouldAlert).toBe(true);
    expect(result.message).toBeTruthy();
    expect(result.message).toContain('quickly');
  });

  it('alerts at 3 consecutive rapid weeks with correct message', () => {
    // Lose ~1.5kg/week for 3 weeks (21 days, 4.5kg total)
    const weights: number[] = [];
    for (let i = 0; i <= 21; i++) {
      weights.push(80 - (i * 4.5) / 21);
    }
    const entries = makeWeightEntries('2026-03-01', weights);
    const result = calculateRateOfLoss(entries);
    expect(result.shouldAlert).toBe(true);
    expect(result.message).toContain('protein');
  });

  it('returns no alert with insufficient data', () => {
    const entries = makeWeightEntries('2026-03-01', [80, 79.5]);
    const result = calculateRateOfLoss(entries);
    expect(result.shouldAlert).toBe(false);
  });

  it('smooths noisy daily fluctuations', () => {
    // Underlying trend: losing 0.5kg/week, but with daily noise of ±0.3kg
    const base = Array.from({ length: 14 }, (_, i) => 80 - (i * 0.5) / 7);
    const noisy = base.map((w, i) => w + (i % 2 === 0 ? 0.3 : -0.3));
    const entries = makeWeightEntries('2026-03-01', noisy);
    const result = calculateRateOfLoss(entries);
    // Should recognize the underlying rate is normal despite noise
    expect(result.isRapid).toBe(false);
  });

  it('returns empty result for no entries', () => {
    const result = calculateRateOfLoss([]);
    expect(result.weeklyRate).toBe(0);
    expect(result.isRapid).toBe(false);
    expect(result.shouldAlert).toBe(false);
  });
});
