import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import {
  isBiometricAvailable,
  isAuthEnabled,
  setAuthEnabled,
  authenticate,
  updateLastActive,
  isSessionExpired,
  shouldRequireAuth,
} from '../../src/services/auth';
import { initSecureStorage, secureClearAll } from '../../src/services/secure-storage';

beforeAll(async () => {
  await AsyncStorage.setItem('rm_migration_v2', 'true');
  await initSecureStorage();
});

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  await AsyncStorage.setItem('rm_migration_v2', 'true');
  secureClearAll();
  // Clear session timeout from SecureStore (now stored there instead of AsyncStorage)
  await SecureStore.deleteItemAsync('rm_last_active');
});

describe('auth service', () => {
  describe('isBiometricAvailable', () => {
    it('returns true when hardware exists and is enrolled', async () => {
      (LocalAuthentication.hasHardwareAsync as jest.Mock).mockResolvedValue(true);
      (LocalAuthentication.isEnrolledAsync as jest.Mock).mockResolvedValue(true);
      expect(await isBiometricAvailable()).toBe(true);
    });

    it('returns false when no hardware', async () => {
      (LocalAuthentication.hasHardwareAsync as jest.Mock).mockResolvedValue(false);
      (LocalAuthentication.isEnrolledAsync as jest.Mock).mockResolvedValue(true);
      expect(await isBiometricAvailable()).toBe(false);
    });

    it('returns false when not enrolled', async () => {
      (LocalAuthentication.hasHardwareAsync as jest.Mock).mockResolvedValue(true);
      (LocalAuthentication.isEnrolledAsync as jest.Mock).mockResolvedValue(false);
      expect(await isBiometricAvailable()).toBe(false);
    });
  });

  describe('auth enabled state', () => {
    it('returns false by default', async () => {
      expect(await isAuthEnabled()).toBe(false);
    });

    it('returns true after enabling', async () => {
      await setAuthEnabled(true);
      expect(await isAuthEnabled()).toBe(true);
    });

    it('can be disabled after enabling', async () => {
      await setAuthEnabled(true);
      await setAuthEnabled(false);
      expect(await isAuthEnabled()).toBe(false);
    });
  });

  describe('authenticate', () => {
    it('returns true on successful auth', async () => {
      (LocalAuthentication.authenticateAsync as jest.Mock).mockResolvedValue({ success: true });
      expect(await authenticate()).toBe(true);
    });

    it('returns false on failed auth', async () => {
      (LocalAuthentication.authenticateAsync as jest.Mock).mockResolvedValue({
        success: false,
        error: 'user_cancel',
      });
      expect(await authenticate()).toBe(false);
    });

    it('updates last active on successful auth', async () => {
      (LocalAuthentication.authenticateAsync as jest.Mock).mockResolvedValue({ success: true });
      await authenticate();
      const lastActive = await SecureStore.getItemAsync('rm_last_active');
      expect(lastActive).not.toBeNull();
      expect(parseInt(lastActive!)).toBeGreaterThan(0);
    });

    it('does not update last active on failed auth', async () => {
      (LocalAuthentication.authenticateAsync as jest.Mock).mockResolvedValue({ success: false });
      await authenticate();
      const lastActive = await SecureStore.getItemAsync('rm_last_active');
      expect(lastActive).toBeNull();
    });
  });

  describe('session timeout', () => {
    it('isSessionExpired returns true when no last active recorded', async () => {
      expect(await isSessionExpired()).toBe(true);
    });

    it('isSessionExpired returns false when recently active', async () => {
      await updateLastActive();
      expect(await isSessionExpired()).toBe(false);
    });

    it('isSessionExpired returns true after 15 minutes', async () => {
      const sixteenMinutesAgo = Date.now() - 16 * 60 * 1000;
      await SecureStore.setItemAsync('rm_last_active', sixteenMinutesAgo.toString());
      expect(await isSessionExpired()).toBe(true);
    });

    it('isSessionExpired returns false at 14 minutes', async () => {
      const fourteenMinutesAgo = Date.now() - 14 * 60 * 1000;
      await SecureStore.setItemAsync('rm_last_active', fourteenMinutesAgo.toString());
      expect(await isSessionExpired()).toBe(false);
    });
  });

  describe('shouldRequireAuth', () => {
    it('returns false when auth is disabled', async () => {
      expect(await shouldRequireAuth()).toBe(false);
    });

    it('returns true when auth enabled and session expired', async () => {
      await setAuthEnabled(true);
      // No last_active = expired
      expect(await shouldRequireAuth()).toBe(true);
    });

    it('returns false when auth enabled but session is active', async () => {
      await setAuthEnabled(true);
      await updateLastActive();
      expect(await shouldRequireAuth()).toBe(false);
    });
  });
});
