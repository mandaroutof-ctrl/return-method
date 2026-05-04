import { initSecureStorage } from '@services/secure-storage';
import {
  isHealthDataAvailable,
  requestHealthPermissions,
  getHealthPermissionStatus,
  getWeightSamples,
  getLatestWeight,
  saveWeight,
} from '@services/health-data';

beforeAll(async () => {
  await initSecureStorage();
});

// ─── Availability ───────────────────────────────────────

describe('isHealthDataAvailable', () => {
  it('returns a boolean', async () => {
    const result = await isHealthDataAvailable();
    expect(typeof result).toBe('boolean');
  });
});

// ─── Permissions ────────────────────────────────────────

describe('requestHealthPermissions', () => {
  it('returns a HealthPermissions object with weight field', async () => {
    const result = await requestHealthPermissions();
    expect(result).toHaveProperty('weight');
    expect(typeof result.weight).toBe('boolean');
  });
});

describe('getHealthPermissionStatus', () => {
  it('returns a HealthPermissions object with weight field', async () => {
    const result = await getHealthPermissionStatus();
    expect(result).toHaveProperty('weight');
    expect(typeof result.weight).toBe('boolean');
  });
});

// ─── Read Weight ────────────────────────────────────────

describe('getWeightSamples', () => {
  it('returns an array of weight samples', async () => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const samples = await getWeightSamples(weekAgo, now);
    expect(Array.isArray(samples)).toBe(true);
  });

  it('each sample has value, date, and source', async () => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const samples = await getWeightSamples(weekAgo, now);
    if (samples.length > 0) {
      const sample = samples[0];
      expect(typeof sample.value).toBe('number');
      expect(typeof sample.date).toBe('string');
      expect(typeof sample.source).toBe('string');
    }
  });

  it('returns weight in kg', async () => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const samples = await getWeightSamples(weekAgo, now);
    if (samples.length > 0) {
      // Weight should be in kg (reasonable range)
      expect(samples[0].value).toBeGreaterThan(0);
      expect(samples[0].value).toBeLessThan(500);
    }
  });
});

describe('getLatestWeight', () => {
  it('returns a single sample or null', async () => {
    const result = await getLatestWeight();
    if (result !== null) {
      expect(typeof result.value).toBe('number');
      expect(typeof result.date).toBe('string');
      expect(typeof result.source).toBe('string');
    }
  });
});

// ─── Write Weight ───────────────────────────────────────

describe('saveWeight', () => {
  it('returns a boolean indicating success', async () => {
    const result = await saveWeight(75, new Date());
    expect(typeof result).toBe('boolean');
  });

  it('accepts weight in kg', async () => {
    const result = await saveWeight(82.5, new Date());
    expect(result).toBeDefined();
  });
});

// ─── Unified Interface ─────────────────────────────────

describe('unified interface contract', () => {
  it('all exports are async functions', () => {
    expect(typeof isHealthDataAvailable).toBe('function');
    expect(typeof requestHealthPermissions).toBe('function');
    expect(typeof getHealthPermissionStatus).toBe('function');
    expect(typeof getWeightSamples).toBe('function');
    expect(typeof getLatestWeight).toBe('function');
    expect(typeof saveWeight).toBe('function');
  });

  it('all exports return promises', () => {
    expect(isHealthDataAvailable()).toBeInstanceOf(Promise);
    expect(requestHealthPermissions()).toBeInstanceOf(Promise);
    expect(getHealthPermissionStatus()).toBeInstanceOf(Promise);
    expect(getWeightSamples(new Date(), new Date())).toBeInstanceOf(Promise);
    expect(getLatestWeight()).toBeInstanceOf(Promise);
    expect(saveWeight(75, new Date())).toBeInstanceOf(Promise);
  });
});
