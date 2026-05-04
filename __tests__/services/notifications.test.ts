import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import {
  requestNotificationPermissions,
  getNotificationPermissionStatus,
  setupAndroidChannels,
  scheduleLocalNotification,
  cancelScheduledNotifications,
  getScheduledNotifications,
  getDefaultNotificationPrefs,
} from '../../src/services/notifications';

const mockedNotifications = Notifications as jest.Mocked<typeof Notifications>;

describe('notifications service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─── Permission Handling ───────────────────────────────

  describe('requestNotificationPermissions', () => {
    it('returns true when already granted', async () => {
      mockedNotifications.getPermissionsAsync.mockResolvedValue({
        status: 'granted',
      } as any);

      const result = await requestNotificationPermissions();
      expect(result).toBe(true);
      expect(mockedNotifications.requestPermissionsAsync).not.toHaveBeenCalled();
    });

    it('requests permissions when not granted', async () => {
      mockedNotifications.getPermissionsAsync.mockResolvedValue({
        status: 'undetermined',
      } as any);
      mockedNotifications.requestPermissionsAsync.mockResolvedValue({
        status: 'granted',
      } as any);

      const result = await requestNotificationPermissions();
      expect(result).toBe(true);
    });

    it('returns false when denied', async () => {
      mockedNotifications.getPermissionsAsync.mockResolvedValue({
        status: 'undetermined',
      } as any);
      mockedNotifications.requestPermissionsAsync.mockResolvedValue({
        status: 'denied',
      } as any);

      const result = await requestNotificationPermissions();
      expect(result).toBe(false);
    });
  });

  describe('getNotificationPermissionStatus', () => {
    it('returns current permission status', async () => {
      mockedNotifications.getPermissionsAsync.mockResolvedValue({
        status: 'granted',
      } as any);

      const status = await getNotificationPermissionStatus();
      expect(status).toBe('granted');
    });
  });

  // ─── Android Channels ─────────────────────────────────

  describe('setupAndroidChannels', () => {
    it('creates 4 channels on Android', async () => {
      (Platform as any).OS = 'android';

      await setupAndroidChannels();

      expect(mockedNotifications.setNotificationChannelAsync).toHaveBeenCalledTimes(4);
      expect(mockedNotifications.setNotificationChannelAsync).toHaveBeenCalledWith(
        'pattern-insights',
        expect.objectContaining({ name: 'Pattern Insights' })
      );
      expect(mockedNotifications.setNotificationChannelAsync).toHaveBeenCalledWith(
        'meal-reminders',
        expect.objectContaining({ name: 'Meal Reminders' })
      );
      expect(mockedNotifications.setNotificationChannelAsync).toHaveBeenCalledWith(
        'daily-briefing',
        expect.objectContaining({ name: 'Daily Briefing' })
      );
      expect(mockedNotifications.setNotificationChannelAsync).toHaveBeenCalledWith(
        'weekly-report',
        expect.objectContaining({ name: 'Weekly Report' })
      );

      (Platform as any).OS = 'ios';
    });

    it('does nothing on iOS', async () => {
      (Platform as any).OS = 'ios';

      await setupAndroidChannels();

      expect(mockedNotifications.setNotificationChannelAsync).not.toHaveBeenCalled();
    });
  });

  // ─── Scheduling ────────────────────────────────────────

  describe('scheduleLocalNotification', () => {
    it('schedules with correct content and trigger', async () => {
      const id = await scheduleLocalNotification(
        'Test Title',
        'Test Body',
        null,
        'pattern_alert'
      );

      expect(id).toBe('mock-notification-id');
      expect(mockedNotifications.scheduleNotificationAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.objectContaining({
            title: 'Test Title',
            body: 'Test Body',
            data: { category: 'pattern_alert' },
          }),
          trigger: null,
        })
      );
    });
  });

  describe('cancelScheduledNotifications', () => {
    it('cancels all when no category specified', async () => {
      await cancelScheduledNotifications();

      expect(mockedNotifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalled();
    });

    it('cancels only matching category', async () => {
      mockedNotifications.getAllScheduledNotificationsAsync.mockResolvedValue([
        { identifier: 'n1', content: { data: { category: 'pattern_alert' } } },
        { identifier: 'n2', content: { data: { category: 'morning_briefing' } } },
      ] as any);

      await cancelScheduledNotifications('pattern_alert');

      expect(mockedNotifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('n1');
      expect(mockedNotifications.cancelScheduledNotificationAsync).not.toHaveBeenCalledWith('n2');
    });
  });

  describe('getScheduledNotifications', () => {
    it('returns list of scheduled notifications', async () => {
      mockedNotifications.getAllScheduledNotificationsAsync.mockResolvedValue([
        { identifier: 'n1' },
      ] as any);

      const result = await getScheduledNotifications();
      expect(result).toHaveLength(1);
    });
  });

  // ─── Defaults ──────────────────────────────────────────

  describe('getDefaultNotificationPrefs', () => {
    it('returns opt-in disabled defaults', () => {
      const prefs = getDefaultNotificationPrefs();

      expect(prefs.enabled).toBe(false);
      expect(prefs.quietHoursStart).toBe('22:00');
      expect(prefs.quietHoursEnd).toBe('07:00');
      expect(prefs.categoryToggles.pattern_alert).toBe(true);
      expect(prefs.categoryToggles.meal_reminder).toBe(false);
      expect(prefs.categoryToggles.morning_briefing).toBe(false);
      expect(prefs.categoryToggles.evening_reflection).toBe(true);
      expect(prefs.frequencyCap).toBe(2);
    });
  });
});
