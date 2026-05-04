import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  initSecureStorage,
  secureClearAll,
  _resetForTesting,
} from '../../src/services/secure-storage';
import {
  logAuditEvent,
  getAuditLog,
  getAllAuditLogs,
  clearAuditLogs,
  initAuditChain,
  verifyAuditChain,
} from '../../src/services/audit-log';

beforeAll(async () => {
  await AsyncStorage.setItem('rm_migration_v2', 'true');
  await initSecureStorage();
  await initAuditChain();
});

beforeEach(() => {
  clearAuditLogs(); // Resets HMAC chain state + clears stored entries
  secureClearAll();
});

describe('audit-log', () => {
  describe('logAuditEvent', () => {
    it('logs a PHI_READ event', () => {
      logAuditEvent('PHI_READ', 'rm_profile');

      const today = new Date().toISOString().split('T')[0];
      const entries = getAuditLog(today);
      expect(entries).toHaveLength(1);
      expect(entries[0].action).toBe('PHI_READ');
      expect(entries[0].resource).toBe('rm_profile');
      expect(entries[0].timestamp).toBeDefined();
    });

    it('logs multiple events for the same day', () => {
      logAuditEvent('PHI_READ', 'rm_profile');
      logAuditEvent('PHI_WRITE', 'rm_daily_2026-03-09');
      logAuditEvent('AUTH_SUCCESS');

      const today = new Date().toISOString().split('T')[0];
      const entries = getAuditLog(today);
      expect(entries).toHaveLength(3);
      expect(entries[0].action).toBe('PHI_READ');
      expect(entries[1].action).toBe('PHI_WRITE');
      expect(entries[2].action).toBe('AUTH_SUCCESS');
    });

    it('includes optional detail field', () => {
      logAuditEvent('AUTH_FAILURE', undefined, 'Biometric auth denied');

      const today = new Date().toISOString().split('T')[0];
      const entries = getAuditLog(today);
      expect(entries[0].detail).toBe('Biometric auth denied');
    });
  });

  describe('getAuditLog', () => {
    it('returns empty array for dates with no events', () => {
      const entries = getAuditLog('2020-01-01');
      expect(entries).toEqual([]);
    });
  });

  describe('getAllAuditLogs', () => {
    it('returns all entries across dates', () => {
      logAuditEvent('PHI_READ', 'rm_profile');
      logAuditEvent('DATA_EXPORT');

      const all = getAllAuditLogs();
      expect(all.length).toBeGreaterThanOrEqual(2);
    });

    it('returns empty array when no logs exist', () => {
      expect(getAllAuditLogs()).toEqual([]);
    });
  });

  describe('clearAuditLogs', () => {
    it('removes all audit entries', () => {
      logAuditEvent('PHI_READ', 'rm_profile');
      logAuditEvent('AUTH_SUCCESS');

      clearAuditLogs();
      expect(getAllAuditLogs()).toEqual([]);
    });
  });

  describe('HMAC chain', () => {
    it('adds chainHash to entries after async computation', async () => {
      logAuditEvent('PHI_READ', 'rm_profile');
      // Wait for async chain hash computation
      await new Promise((r) => setTimeout(r, 50));

      const today = new Date().toISOString().split('T')[0];
      const entries = getAuditLog(today);
      expect(entries[0].chainHash).toBeDefined();
      expect(typeof entries[0].chainHash).toBe('string');
    });

    it('verifies an intact chain', async () => {
      logAuditEvent('PHI_READ', 'rm_profile');
      logAuditEvent('PHI_WRITE', 'rm_daily_2026-03-09');
      await new Promise((r) => setTimeout(r, 100));

      const result = await verifyAuditChain();
      expect(result.valid).toBe(true);
    });
  });
});
