/**
 * coach-persistence — Tests
 *
 * Tests loadConversationHistory / saveConversationHistory via storage.ts
 * (getCoachHistory / saveCoachHistory). Coach persistence uses
 * SecureStorage (MMKV + SecureStore), mocked here.
 */

import { saveCoachHistory, getCoachHistory, clearCoachHistory } from '../../src/services/storage';
import type { ChatMessage } from '../../src/services/coach';

// ─── Mocks ────────────────────────────────────────────────

const mockSecureStore: Record<string, string> = {};

jest.mock('../../src/services/secure-storage', () => ({
  secureSetItem: (key: string, value: string) => { mockSecureStore[key] = value; },
  secureGetItem: (key: string) => mockSecureStore[key],
  secureDeleteItem: (key: string) => { delete mockSecureStore[key]; },
  secureGetAllKeys: () => Object.keys(mockSecureStore),
}));

jest.mock('../../src/services/audit-log', () => ({
  logAuditEvent: jest.fn(),
}));

// ─── Helpers ──────────────────────────────────────────────

function makeMessages(count: number): ChatMessage[] {
  return Array.from({ length: count }, (_, i) => ({
    role: i % 2 === 0 ? 'user' : 'assistant',
    content: `Message ${i}`,
  }));
}

// ─── loadConversationHistory (getCoachHistory) ────────────

describe('loadConversationHistory', () => {
  beforeEach(() => {
    Object.keys(mockSecureStore).forEach((k) => delete mockSecureStore[k]);
  });

  it('returns empty array when no history stored', async () => {
    const result = await getCoachHistory();
    expect(result).toEqual([]);
  });

  it('returns stored messages when history exists', async () => {
    const msgs = makeMessages(4);
    await saveCoachHistory(msgs);
    const result = await getCoachHistory();
    expect(result).toHaveLength(4);
    expect(result[0].content).toBe('Message 0');
  });

  it('trims to 50 messages when over limit', async () => {
    const msgs = makeMessages(80);
    await saveCoachHistory(msgs);
    const result = await getCoachHistory();
    // storage.ts uses MAX_COACH_MESSAGES = 50
    expect(result.length).toBeLessThanOrEqual(50);
  });
});

// ─── saveConversationHistory (saveCoachHistory) ───────────

describe('saveConversationHistory', () => {
  beforeEach(() => {
    Object.keys(mockSecureStore).forEach((k) => delete mockSecureStore[k]);
  });

  it('saves messages to SecureStore', async () => {
    const msgs = makeMessages(3);
    await saveCoachHistory(msgs);
    const result = await getCoachHistory();
    expect(result).toHaveLength(3);
  });

  it('only saves last 50 messages when array exceeds limit', async () => {
    const msgs = makeMessages(70);
    await saveCoachHistory(msgs);
    const result = await getCoachHistory();
    expect(result.length).toBeLessThanOrEqual(50);
    // Should contain the LAST messages (tail)
    const lastMsg = msgs[msgs.length - 1];
    expect(result[result.length - 1].content).toBe(lastMsg.content);
  });

  it('clears history when clearCoachHistory is called', async () => {
    const msgs = makeMessages(5);
    await saveCoachHistory(msgs);
    await clearCoachHistory();
    const result = await getCoachHistory();
    expect(result).toEqual([]);
  });
});
