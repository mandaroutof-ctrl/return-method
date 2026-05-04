import { initSecureStorage } from '@services/secure-storage';
import { saveDailyLog, getDailyLog } from '@services/storage';
import { getWaterEMATag } from '@services/ema';
import type { DailyLog } from '../../src/types';

beforeAll(async () => {
  await initSecureStorage();
});

const makeLog = (overrides: Partial<DailyLog> = {}): DailyLog => ({
  date: '2026-03-21',
  pointsConsumed: 0,
  proteinPalms: 0,
  vegetableFists: 0,
  waterGlasses: 0,
  meals: [],
  returnedToStructure: false,
  ateOut: false,
  slipped: false,
  ...overrides,
});

// ─── DailyLog defaults ────────────────────────────────────

describe('DailyLog.waterGlasses default', () => {
  it('defaults to 0 in a new log', () => {
    const log = makeLog();
    expect(log.waterGlasses).toBe(0);
  });
});

// ─── Storage persistence ──────────────────────────────────

describe('water glasses persistence', () => {
  it('saves and retrieves waterGlasses = 5', async () => {
    const log = makeLog({ waterGlasses: 5 });
    await saveDailyLog(log);
    const retrieved = await getDailyLog('2026-03-21');
    expect(retrieved?.waterGlasses).toBe(5);
  });

  it('overwrites previous value', async () => {
    const log = makeLog({ waterGlasses: 3 });
    await saveDailyLog(log);
    const updated = makeLog({ waterGlasses: 7 });
    await saveDailyLog(updated);
    const retrieved = await getDailyLog('2026-03-21');
    expect(retrieved?.waterGlasses).toBe(7);
  });
});

// ─── EMA tag: well_hydrated ───────────────────────────────

describe('getWaterEMATag', () => {
  it('returns [well_hydrated] when waterGlasses >= 6', () => {
    expect(getWaterEMATag(6)).toEqual(['well_hydrated']);
    expect(getWaterEMATag(8)).toEqual(['well_hydrated']);
  });

  it('returns [] when waterGlasses < 6', () => {
    expect(getWaterEMATag(0)).toEqual([]);
    expect(getWaterEMATag(5)).toEqual([]);
  });
});
