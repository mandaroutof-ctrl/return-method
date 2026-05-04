/**
 * Authentication Service — Biometric/PIN auth + session timeout
 *
 * - Uses expo-local-authentication for biometric or device passcode
 * - 15-minute idle session timeout (from app background)
 * - Auth preference stored in AsyncStorage (not PHI)
 */

import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logAuditEvent } from './audit-log';

const AUTH_ENABLED_KEY = 'rm_auth_enabled';
const LAST_ACTIVE_KEY = 'rm_last_active';
const SESSION_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes

/** Check if the device supports biometric or passcode authentication */
export async function isBiometricAvailable(): Promise<boolean> {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return compatible && enrolled;
}

/** Check if the user has enabled biometric lock */
export async function isAuthEnabled(): Promise<boolean> {
  const enabled = await AsyncStorage.getItem(AUTH_ENABLED_KEY);
  return enabled === 'true';
}

/** Enable or disable biometric lock */
export async function setAuthEnabled(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(AUTH_ENABLED_KEY, enabled ? 'true' : 'false');
}

/** Prompt for biometric/passcode authentication */
export async function authenticate(): Promise<boolean> {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Verify your identity',
    fallbackLabel: 'Use passcode',
    disableDeviceFallback: false,
  });

  logAuditEvent(
    result.success ? 'AUTH_SUCCESS' : 'AUTH_FAILURE',
    undefined,
    result.success ? undefined : 'Authentication denied'
  );

  if (result.success) {
    await updateLastActive();
  }

  return result.success;
}

/** Record the current time as last active (for timeout calculation) */
export async function updateLastActive(): Promise<void> {
  // SECURITY: Stored in SecureStore (OS keychain) to prevent bypass via AsyncStorage tampering
  await SecureStore.setItemAsync(LAST_ACTIVE_KEY, Date.now().toString());
}

/** Check if the session has expired (15 min since last active) */
export async function isSessionExpired(): Promise<boolean> {
  const lastActive = await SecureStore.getItemAsync(LAST_ACTIVE_KEY);
  if (!lastActive) return true;
  return Date.now() - parseInt(lastActive, 10) > SESSION_TIMEOUT_MS;
}

/** Determine if the user needs to re-authenticate */
export async function shouldRequireAuth(): Promise<boolean> {
  const enabled = await isAuthEnabled();
  if (!enabled) return false;
  return isSessionExpired();
}
