/**
 * Notification Service — Permission handling, channel setup, scheduling
 *
 * Handles:
 * - Permission request flow (iOS provisional → explicit, Android channels)
 * - Local notification scheduling/cancellation
 * - Android notification channel creation
 *
 * Notification content NEVER contains PHI.
 * Preferences are non-PHI → AsyncStorage.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { NotificationCategory, NotificationPreferences } from '../types';

// ─── Permission Handling ─────────────────────────────────

/**
 * Request notification permissions.
 * iOS: requests provisional first (silent notifications), then explicit.
 * Android API 33+: requests runtime permission.
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  if (Platform.OS === 'ios') {
    const { status: provisional } = await Notifications.requestPermissionsAsync({
      ios: { allowProvisional: true },
    });
    if (provisional === 'granted') return true;
  }

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Get current notification permission status.
 */
export async function getNotificationPermissionStatus(): Promise<string> {
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

// ─── Android Channels ────────────────────────────────────

/**
 * Create Android notification channels.
 * No-op on iOS.
 */
export async function setupAndroidChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync('pattern-insights', {
    name: 'Pattern Insights',
    importance: Notifications.AndroidImportance.DEFAULT,
    description: 'Gentle pattern observations from ReturnMethod',
  });

  await Notifications.setNotificationChannelAsync('meal-reminders', {
    name: 'Meal Reminders',
    importance: Notifications.AndroidImportance.LOW,
    description: 'Optional meal timing reminders',
  });

  await Notifications.setNotificationChannelAsync('daily-briefing', {
    name: 'Daily Briefing',
    importance: Notifications.AndroidImportance.LOW,
    description: 'Optional morning and evening summaries',
  });

  await Notifications.setNotificationChannelAsync('weekly-report', {
    name: 'Weekly Report',
    importance: Notifications.AndroidImportance.DEFAULT,
    description: 'Your weekly progress summary',
  });
}

// ─── Scheduling ──────────────────────────────────────────

/**
 * Schedule a local notification.
 * Returns the notification identifier.
 */
export async function scheduleLocalNotification(
  title: string,
  body: string,
  trigger: Notifications.NotificationTriggerInput,
  category: NotificationCategory
): Promise<string> {
  const channelId = getCategoryChannel(category);

  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: { category },
      ...(Platform.OS === 'android' ? { channelId } : {}),
    },
    trigger,
  });
}

/**
 * Cancel scheduled notifications. If category is provided, only cancel that category.
 */
export async function cancelScheduledNotifications(
  category?: NotificationCategory
): Promise<void> {
  if (!category) {
    await Notifications.cancelAllScheduledNotificationsAsync();
    return;
  }

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const n of scheduled) {
    if (n.content.data?.category === category) {
      await Notifications.cancelScheduledNotificationAsync(n.identifier);
    }
  }
}

/**
 * Get all scheduled notifications.
 */
export async function getScheduledNotifications() {
  return Notifications.getAllScheduledNotificationsAsync();
}

// ─── Defaults ────────────────────────────────────────────

/**
 * Default notification preferences — opt-in (enabled: false).
 */
export function getDefaultNotificationPrefs(): NotificationPreferences {
  return {
    enabled: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
    categoryToggles: {
      pattern_alert: true,
      meal_reminder: false,
      evening_reflection: true,
      morning_briefing: false,
      weekly_report: true,
    },
    frequencyCap: 2,
  };
}

// ─── Helpers ─────────────────────────────────────────────

/**
 * Schedule weekly report notification for every Sunday at 7pm local time.
 * Cancels any existing weekly_report notifications first.
 */
export async function scheduleWeeklyReportNotification(): Promise<string> {
  // Cancel existing weekly report notifications
  await cancelScheduledNotifications('weekly_report');

  return scheduleLocalNotification(
    'Your week in review',
    'Your weekly report is ready. See how your week went.',
    {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 1, // Sunday = 1 in expo-notifications (1=Sun, 2=Mon, ...)
      hour: 19,
      minute: 0,
    },
    'weekly_report'
  );
}

function getCategoryChannel(category: NotificationCategory): string {
  switch (category) {
    case 'pattern_alert':
      return 'pattern-insights';
    case 'meal_reminder':
      return 'meal-reminders';
    case 'evening_reflection':
    case 'morning_briefing':
      return 'daily-briefing';
    case 'weekly_report':
      return 'weekly-report';
    default:
      return 'pattern-insights';
  }
}
