import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import {
  initSecureStorage,
  secureSetItem,
  secureGetItem,
  secureDeleteItem,
  secureGetAllKeys,
  secureClearAll,
  _resetForTesting,
} from '../../src/services/secure-storage';

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  _resetForTesting();
});

describe('secure-storage', () => {
  describe('initSecureStorage', () => {
    it('creates an encryption key in SecureStore on first launch', async () => {
      await initSecureStorage();

      expect(SecureStore.getItemAsync).toHaveBeenCalledWith('rm_mmkv_encryption_key');
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        'rm_mmkv_encryption_key',
        expect.any(String)
      );
    });

    it('reuses existing encryption key on subsequent launches', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce('existing-key-abc123');

      await initSecureStorage();

      expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
    });

    it('is idempotent — calling twice does not reinitialize', async () => {
      await initSecureStorage();
      await initSecureStorage();

      // getItemAsync should only be called once (first init)
      expect(SecureStore.getItemAsync).toHaveBeenCalledTimes(1);
    });
  });

  describe('migration from AsyncStorage', () => {
    it('migrates PHI keys from AsyncStorage to MMKV', async () => {
      // Pre-populate AsyncStorage with PHI data
      await AsyncStorage.setItem('rm_profile', '{"id":"test","age":30}');
      await AsyncStorage.setItem('rm_daily_2026-03-01', '{"date":"2026-03-01"}');
      await AsyncStorage.setItem('rm_weekly_1', '{"weekNumber":1}');
      await AsyncStorage.setItem('rm_lessons', '{"completedLessonIds":[]}');
      await AsyncStorage.setItem('rm_onboarding', 'true');

      await initSecureStorage();

      // PHI should be in MMKV now
      expect(secureGetItem('rm_profile')).toBe('{"id":"test","age":30}');
      expect(secureGetItem('rm_daily_2026-03-01')).toBe('{"date":"2026-03-01"}');
      expect(secureGetItem('rm_weekly_1')).toBe('{"weekNumber":1}');

      // PHI should be removed from AsyncStorage
      expect(await AsyncStorage.getItem('rm_profile')).toBeNull();
      expect(await AsyncStorage.getItem('rm_daily_2026-03-01')).toBeNull();
      expect(await AsyncStorage.getItem('rm_weekly_1')).toBeNull();

      // Non-PHI should remain in AsyncStorage
      expect(await AsyncStorage.getItem('rm_lessons')).toBe('{"completedLessonIds":[]}');
      expect(await AsyncStorage.getItem('rm_onboarding')).toBe('true');

      // Migration flag should be set
      expect(await AsyncStorage.getItem('rm_migration_v2')).toBe('true');
    });

    it('does not re-migrate if migration flag is already set', async () => {
      await AsyncStorage.setItem('rm_migration_v2', 'true');
      await AsyncStorage.setItem('rm_profile', '{"id":"test"}');

      await initSecureStorage();

      // Profile should NOT be in MMKV (migration was skipped)
      expect(secureGetItem('rm_profile')).toBeUndefined();

      // Profile should still be in AsyncStorage (untouched)
      expect(await AsyncStorage.getItem('rm_profile')).toBe('{"id":"test"}');
    });
  });

  describe('CRUD operations', () => {
    beforeEach(async () => {
      await AsyncStorage.setItem('rm_migration_v2', 'true'); // Skip migration
      await initSecureStorage();
    });

    it('secureSetItem + secureGetItem round-trips data', () => {
      secureSetItem('test_key', '{"hello":"world"}');
      expect(secureGetItem('test_key')).toBe('{"hello":"world"}');
    });

    it('secureGetItem returns undefined for missing keys', () => {
      expect(secureGetItem('nonexistent')).toBeUndefined();
    });

    it('secureDeleteItem removes a key', () => {
      secureSetItem('to_delete', 'value');
      secureDeleteItem('to_delete');
      expect(secureGetItem('to_delete')).toBeUndefined();
    });

    it('secureGetAllKeys returns all stored keys', () => {
      secureSetItem('key_a', 'a');
      secureSetItem('key_b', 'b');
      secureSetItem('key_c', 'c');

      const keys = secureGetAllKeys();
      expect(keys).toContain('key_a');
      expect(keys).toContain('key_b');
      expect(keys).toContain('key_c');
    });

    it('secureClearAll removes all data', () => {
      secureSetItem('key_1', '1');
      secureSetItem('key_2', '2');
      secureClearAll();

      expect(secureGetAllKeys()).toHaveLength(0);
      expect(secureGetItem('key_1')).toBeUndefined();
    });
  });

  describe('error handling', () => {
    it('throws if CRUD is called before initialization', () => {
      expect(() => secureSetItem('k', 'v')).toThrow('[SecureStorage] Not initialised');
      expect(() => secureGetItem('k')).toThrow('[SecureStorage] Not initialised');
      expect(() => secureDeleteItem('k')).toThrow('[SecureStorage] Not initialised');
      expect(() => secureGetAllKeys()).toThrow('[SecureStorage] Not initialised');
      expect(() => secureClearAll()).toThrow('[SecureStorage] Not initialised');
    });
  });
});
