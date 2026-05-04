/**
 * lesson-reflections — Tests
 *
 * Tests saveReflection / getReflection via storage.ts.
 * Reflections are stored in SecureStorage (MMKV), mocked here.
 */

import { saveReflection, getReflection } from '../../src/services/storage';

// ─── Mocks ────────────────────────────────────────────────

const mockSecureStore: Record<string, string> = {};

jest.mock('../../src/services/secure-storage', () => ({
  secureSetItem: (key: string, value: string) => { mockSecureStore[key] = value; },
  secureGetItem: (key: string) => mockSecureStore[key] ?? null,
  secureDeleteItem: (key: string) => { delete mockSecureStore[key]; },
  secureGetAllKeys: () => Object.keys(mockSecureStore),
}));

jest.mock('../../src/services/audit-log', () => ({
  logAuditEvent: jest.fn(),
}));

// ─── saveLessonReflection ─────────────────────────────────

describe('saveLessonReflection', () => {
  beforeEach(() => {
    Object.keys(mockSecureStore).forEach((k) => delete mockSecureStore[k]);
  });

  it('saves reflection text for a lesson ID', async () => {
    await saveReflection('lesson-w1-d1', 'I noticed I eat faster when stressed.');
    const result = await getReflection('lesson-w1-d1');
    expect(result).not.toBeNull();
    expect(result?.text).toBe('I noticed I eat faster when stressed.');
  });

  it('overwrites previous reflection for same lesson ID', async () => {
    await saveReflection('lesson-w1-d1', 'First reflection.');
    await saveReflection('lesson-w1-d1', 'Updated reflection.');
    const result = await getReflection('lesson-w1-d1');
    expect(result?.text).toBe('Updated reflection.');
  });
});

// ─── loadLessonReflection ─────────────────────────────────

describe('loadLessonReflection', () => {
  beforeEach(() => {
    Object.keys(mockSecureStore).forEach((k) => delete mockSecureStore[k]);
  });

  it('returns null when no reflection exists for lesson', async () => {
    const result = await getReflection('lesson-w1-d99');
    expect(result).toBeNull();
  });

  it('returns saved reflection text for known lesson ID', async () => {
    await saveReflection('lesson-w2-d3', 'Protein first made a big difference today.');
    const result = await getReflection('lesson-w2-d3');
    expect(result).not.toBeNull();
    expect(result?.lessonId).toBe('lesson-w2-d3');
    expect(result?.text).toBe('Protein first made a big difference today.');
  });
});
