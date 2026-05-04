/**
 * Secure Storage — Encrypted PHI storage using MMKV + OS Keychain
 *
 * Architecture:
 * - MMKV provides fast, encrypted key-value storage for bulk PHI data
 * - expo-secure-store holds the MMKV encryption key in the OS keychain
 * - One-time migration from plain AsyncStorage on first launch after update
 *
 * Fallback:
 * - In Expo Go (no native modules), falls back to AsyncStorage with a dev warning.
 *   PHI is NOT encrypted in this mode — production builds MUST use a custom dev client.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const ENCRYPTION_KEY_ID = 'rm_mmkv_encryption_key';
const MIGRATION_FLAG = 'rm_migration_v2';

// Unified storage interface for both MMKV and AsyncStorage fallback
interface StorageBackend {
  set(key: string, value: string): void;
  getString(key: string): string | undefined;
  delete(key: string): void;
  getAllKeys(): string[];
  clearAll(): void;
}

let _storage: StorageBackend | null = null;
let _usingFallback = false;

// ─── AsyncStorage Fallback (synchronous-ish wrapper) ────

class AsyncStorageFallback implements StorageBackend {
  private _cache = new Map<string, string>();
  private _initialized = false;

  async loadAll(): Promise<void> {
    const keys = await AsyncStorage.getAllKeys();
    const phiKeys = keys.filter(
      (k) =>
        k === 'rm_profile' ||
        k.startsWith('rm_daily_') ||
        k.startsWith('rm_weekly_') ||
        k.startsWith('rm_audit_')
    );
    if (phiKeys.length > 0) {
      const entries = await AsyncStorage.multiGet(phiKeys);
      for (const [key, value] of entries) {
        if (value) this._cache.set(key, value);
      }
    }
    this._initialized = true;
  }

  set(key: string, value: string): void {
    this._cache.set(key, value);
    // Fire-and-forget async write
    AsyncStorage.setItem(key, value);
  }

  getString(key: string): string | undefined {
    return this._cache.get(key);
  }

  delete(key: string): void {
    this._cache.delete(key);
    AsyncStorage.removeItem(key);
  }

  getAllKeys(): string[] {
    return Array.from(this._cache.keys());
  }

  clearAll(): void {
    const keys = Array.from(this._cache.keys());
    this._cache.clear();
    if (keys.length > 0) {
      AsyncStorage.multiRemove(keys);
    }
  }
}

// ─── Key Generation ─────────────────────────────────────

function generateHexKey(length: number): string {
  const array = new Uint8Array(length);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(array);
  } else {
    // SECURITY: Never fall back to Math.random() for encryption keys.
    // expo-crypto provides a CSPRNG guaranteed on all platforms.
    const ExpoCrypto = require('expo-crypto');
    const bytes = ExpoCrypto.getRandomBytes(length);
    return Array.from(new Uint8Array(bytes), (b: number) => b.toString(16).padStart(2, '0')).join('');
  }
  return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
}

// ─── Initialization ─────────────────────────────────────

/**
 * Initialize secure storage.
 * Tries MMKV + SecureStore first, falls back to AsyncStorage in Expo Go.
 */
export async function initSecureStorage(): Promise<void> {
  if (_storage) return;

  try {
    // Dynamic imports — fail if native modules aren't available (Expo Go)
    const { MMKV } = require('react-native-mmkv');
    const SecureStore = require('expo-secure-store');

    let key = await SecureStore.getItemAsync(ENCRYPTION_KEY_ID);
    if (!key) {
      key = generateHexKey(16);
      await SecureStore.setItemAsync(ENCRYPTION_KEY_ID, key);
    }

    _storage = new MMKV({ id: 'rm-phi-store', encryptionKey: key });
    _usingFallback = false;

    await migrateFromAsyncStorage();
  } catch {
    // Native modules not available — use AsyncStorage fallback
    if (__DEV__) {
      console.warn(
        '[SecureStorage] Native modules unavailable (Expo Go?). ' +
        'Using unencrypted AsyncStorage fallback. ' +
        'Build a custom dev client for encrypted storage.'
      );
    }
    const fallback = new AsyncStorageFallback();
    await fallback.loadAll();
    _storage = fallback;
    _usingFallback = true;
  }
}

/** Whether we're using the unencrypted fallback (Expo Go) */
export function isUsingFallback(): boolean {
  return _usingFallback;
}

/**
 * One-time migration from plain AsyncStorage to encrypted MMKV.
 * Only runs when using the real MMKV backend (not the fallback).
 */
async function migrateFromAsyncStorage(): Promise<void> {
  const migrated = await AsyncStorage.getItem(MIGRATION_FLAG);
  if (migrated === 'true') return;

  const allKeys = await AsyncStorage.getAllKeys();
  const phiKeys = allKeys.filter(
    (k) =>
      k === 'rm_profile' ||
      k.startsWith('rm_daily_') ||
      k.startsWith('rm_weekly_')
  );

  if (phiKeys.length > 0) {
    const entries = await AsyncStorage.multiGet(phiKeys);
    for (const [key, value] of entries) {
      if (value) {
        _storage!.set(key, value);
      }
    }
    await AsyncStorage.multiRemove(phiKeys);
  }

  await AsyncStorage.setItem(MIGRATION_FLAG, 'true');
}

// ─── CRUD Helpers ───────────────────────────────────────

export function secureSetItem(key: string, value: string): void {
  if (!_storage) {
    if (__DEV__) {
      throw new Error(
        '[SecureStorage] Not initialised. Call initSecureStorage() at app startup before using secure storage.'
      );
    }
    return; // fail silently in production rather than crash
  }
  _storage.set(key, value);
}

export function secureGetItem(key: string): string | undefined {
  if (!_storage) {
    if (__DEV__) {
      throw new Error(
        '[SecureStorage] Not initialised. Call initSecureStorage() at app startup before using secure storage.'
      );
    }
    return undefined; // fail silently in production rather than crash
  }
  return _storage.getString(key);
}

export function secureDeleteItem(key: string): void {
  if (!_storage) {
    if (__DEV__) {
      throw new Error(
        '[SecureStorage] Not initialised. Call initSecureStorage() at app startup before using secure storage.'
      );
    }
    return;
  }
  _storage.delete(key);
}

export function secureGetAllKeys(): string[] {
  if (!_storage) {
    if (__DEV__) {
      throw new Error(
        '[SecureStorage] Not initialised. Call initSecureStorage() at app startup before using secure storage.'
      );
    }
    return [];
  }
  return _storage.getAllKeys();
}

export function secureClearAll(): void {
  if (!_storage) {
    if (__DEV__) {
      throw new Error(
        '[SecureStorage] Not initialised. Call initSecureStorage() at app startup before using secure storage.'
      );
    }
    return;
  }
  _storage.clearAll();
}

/** Reset internal state — for testing only */
export function _resetForTesting(): void {
  if (!__DEV__) throw new Error('_resetForTesting is only available in development');
  _storage = null;
  _usingFallback = false;
}
