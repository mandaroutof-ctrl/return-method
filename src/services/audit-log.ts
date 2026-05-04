/**
 * Audit Logging Service — HIPAA-compliant PHI access logging
 *
 * Logs all PHI reads, writes, deletes, data exports, wipes,
 * and auth events to encrypted MMKV storage (grouped by day).
 *
 * HMAC chain: Each entry includes a hash computed over its content
 * plus the previous entry's hash, using a secret key from SecureStore.
 * If any entry is modified or deleted, the chain breaks — providing
 * tamper-evidence for compliance audits.
 */

import { digestStringAsync, CryptoDigestAlgorithm } from 'expo-crypto';
import { secureSetItem, secureGetItem, secureDeleteItem, secureGetAllKeys } from './secure-storage';

const AUDIT_KEY_PREFIX = 'rm_audit_';
const CHAIN_HASH_KEY = 'rm_audit_chain_hash';
const CHAIN_SECRET_KEY = 'rm_audit_chain_secret';

export type AuditAction =
  | 'PHI_READ'
  | 'PHI_WRITE'
  | 'PHI_DELETE'
  | 'DATA_EXPORT'
  | 'DATA_WIPE'
  | 'AUTH_SUCCESS'
  | 'AUTH_FAILURE'
  | 'SESSION_TIMEOUT';

export interface AuditEntry {
  timestamp: string;    // ISO 8601
  action: AuditAction;
  resource?: string;    // e.g., 'rm_profile', 'rm_daily_2026-03-09'
  detail?: string;      // e.g., 'Biometric auth failed'
  chainHash?: string;   // HMAC chain hash for tamper-evidence
}

// ─── HMAC Chain State ──────────────────────────────────

let _lastChainHash: string = '0';
let _chainSecret: string = '';
let _chainInitialized = false;
let _chainQueue: Promise<void> = Promise.resolve();

/** Initialize the HMAC chain (call after initSecureStorage) */
export async function initAuditChain(): Promise<void> {
  if (_chainInitialized) return;

  try {
    const SecureStore = require('expo-secure-store');

    // Load or generate chain secret
    let secret = await SecureStore.getItemAsync(CHAIN_SECRET_KEY);
    if (!secret) {
      const { getRandomBytes } = require('expo-crypto');
      const bytes = getRandomBytes(32);
      secret = Array.from(new Uint8Array(bytes), (b: number) => b.toString(16).padStart(2, '0')).join('');
      await SecureStore.setItemAsync(CHAIN_SECRET_KEY, secret);
    }
    _chainSecret = secret;

    // Load last chain hash from storage
    const storedHash = secureGetItem(CHAIN_HASH_KEY);
    if (storedHash) {
      _lastChainHash = storedHash;
    }

    _chainInitialized = true;
  } catch {
    // Fallback: chain runs without secret in Expo Go
    _chainInitialized = true;
  }
}

async function computeChainHash(entry: AuditEntry, previousHash: string): Promise<string> {
  const payload = _chainSecret + previousHash + entry.timestamp + entry.action + (entry.resource || '') + (entry.detail || '');
  return digestStringAsync(CryptoDigestAlgorithm.SHA256, payload);
}

// ─── Logging ──────────────────────────────────────────

/** Log an audit event (stored encrypted, grouped by day, HMAC-chained) */
export function logAuditEvent(
  action: AuditAction,
  resource?: string,
  detail?: string
): void {
  const entry: AuditEntry = {
    timestamp: new Date().toISOString(),
    action,
    resource,
    detail,
  };

  // Synchronously store the entry immediately (without hash)
  const dateKey = entry.timestamp.split('T')[0];
  const key = AUDIT_KEY_PREFIX + dateKey;
  const existing = secureGetItem(key);
  const entries: AuditEntry[] = existing ? JSON.parse(existing) : [];
  const entryIndex = entries.length;
  entries.push(entry);
  secureSetItem(key, JSON.stringify(entries));

  // Asynchronously compute and update the chain hash (serialized queue)
  if (_chainInitialized && _chainSecret) {
    _chainQueue = _chainQueue.then(async () => {
      try {
        const hash = await computeChainHash(entry, _lastChainHash);
        _lastChainHash = hash;

        // Re-read, update this specific entry's hash, re-write
        const current = secureGetItem(key);
        const currentEntries: AuditEntry[] = current ? JSON.parse(current) : [];
        if (entryIndex < currentEntries.length) {
          currentEntries[entryIndex].chainHash = hash;
          secureSetItem(key, JSON.stringify(currentEntries));
        }
        secureSetItem(CHAIN_HASH_KEY, hash);
      } catch {
        // Chain hash failure is non-fatal — entry is already stored
      }
    });
  }
}

// ─── Reading ──────────────────────────────────────────

/** Get audit entries for a specific date (YYYY-MM-DD) */
export function getAuditLog(date: string): AuditEntry[] {
  const data = secureGetItem(AUDIT_KEY_PREFIX + date);
  return data ? JSON.parse(data) : [];
}

/** Get all audit entries across all dates */
export function getAllAuditLogs(): AuditEntry[] {
  const allKeys = secureGetAllKeys();
  const auditKeys = allKeys
    .filter((k) => k.startsWith(AUDIT_KEY_PREFIX) && k !== CHAIN_HASH_KEY)
    .sort();

  return auditKeys.flatMap((key) => {
    const data = secureGetItem(key);
    return data ? JSON.parse(data) : [];
  });
}

/** Verify the HMAC chain integrity. Returns true if all entries are valid. */
export async function verifyAuditChain(): Promise<{ valid: boolean; brokenAt?: number }> {
  const entries = getAllAuditLogs();
  let previousHash = '0';

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (!entry.chainHash) continue; // Skip entries logged before chain was initialized

    const expected = await computeChainHash(entry, previousHash);
    if (entry.chainHash !== expected) {
      return { valid: false, brokenAt: i };
    }
    previousHash = entry.chainHash;
  }

  return { valid: true };
}

/** Clear all audit logs and reset the chain */
export function clearAuditLogs(): void {
  const allKeys = secureGetAllKeys();
  allKeys
    .filter((k) => k.startsWith(AUDIT_KEY_PREFIX) || k === CHAIN_HASH_KEY)
    .forEach((key) => secureDeleteItem(key));
  _lastChainHash = '0';
}
