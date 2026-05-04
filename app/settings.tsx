import { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { spacing, typography, borderRadius } from '../src/theme/tokens';
import type { AppColors } from '../src/theme/tokens';
import { Icon } from '../src/components/ui/Icon';
import { ListItem } from '../src/components/ui/ListItem';
import { SegmentedControl } from '../src/components/ui/SegmentedControl';
import { useTheme, type ThemeMode } from '../src/theme/ThemeContext';
import { getProfile, getLessonProgress, saveProfile, isHealthConnected, setHealthConnected, getEMASchedule, saveEMASchedule, getNotificationPrefs, saveNotificationPrefs, getPatterns, getCyclePreferences, saveCyclePreferences } from '../src/services/storage';
import { useSubscription } from '../src/context/SubscriptionContext';
import { createDefaultCyclePreferences, recordPeriodStart } from '../src/services/cycle';
import { createDefaultSchedule } from '../src/services/ema';
import { secureGetItem, secureGetAllKeys, secureClearAll } from '../src/services/secure-storage';
import { isBiometricAvailable, isAuthEnabled, setAuthEnabled } from '../src/services/auth';
import { useAuth } from '../src/context/AuthContext';
import { supabase } from '../src/services/supabase';
import { logAuditEvent, getAllAuditLogs } from '../src/services/audit-log';
import { isHealthDataAvailable, requestHealthPermissions } from '../src/services/health-data';
import { trackScreen, trackDataExported, trackDataDeleted, trackHealthConnected, isAnalyticsOptedOut, setAnalyticsOptOut } from '../src/services/analytics';
import { requestNotificationPermissions, setupAndroidChannels, getDefaultNotificationPrefs, scheduleLocalNotification, cancelScheduledNotifications } from '../src/services/notifications';
import { rescheduleAllNotifications } from '../src/services/jitai-scheduler';
import { getVulnerabilityWindows } from '../src/services/pattern-recognition';
import type { NotificationCategory, NotificationPreferences, CyclePreferences } from '../src/types';
import { TextInput } from 'react-native';
import { Platform } from 'react-native';

const THEME_LABELS: Record<ThemeMode, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

export default function SettingsScreen() {
  const { colors, themeMode, setThemeMode } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { user, signOut } = useAuth();
  const { isPremium } = useSubscription();
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [authEnabled, setAuthEnabledState] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [healthAvailable, setHealthAvailable] = useState(false);
  const [healthConnectedState, setHealthConnectedState] = useState(false);
  const [analyticsOptedOut, setAnalyticsOptedOut] = useState(false);
  const [emaFrequency, setEmaFrequency] = useState<3 | 5>(5);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>(getDefaultNotificationPrefs());
  const [cyclePrefs, setCyclePrefs] = useState<CyclePreferences>(createDefaultCyclePreferences());
  const [cycleLengthInput, setCycleLengthInput] = useState('28');

  useEffect(() => {
    trackScreen('Settings');
    loadSettings();
  }, []);

  async function loadSettings() {
    const available = await isBiometricAvailable();
    setBiometricAvailable(available);
    const enabled = await isAuthEnabled();
    setAuthEnabledState(enabled);
    const p = await getProfile();
    if (p?.weightUnit) setWeightUnit(p.weightUnit);
    const hAvailable = await isHealthDataAvailable();
    setHealthAvailable(hAvailable);
    const hConnected = await isHealthConnected();
    setHealthConnectedState(hConnected);
    const optedOut = await isAnalyticsOptedOut();
    setAnalyticsOptedOut(optedOut);
    const schedule = await getEMASchedule();
    if (schedule) setEmaFrequency(schedule.frequency);
    const nPrefs = await getNotificationPrefs();
    if (nPrefs) setNotificationPrefs(nPrefs);
    const cPrefs = await getCyclePreferences();
    if (cPrefs) {
      setCyclePrefs(cPrefs);
      setCycleLengthInput(String(cPrefs.averageCycleLength));
    }
  }

  async function handleToggleWeightUnit(unit: 'kg' | 'lbs') {
    setWeightUnit(unit);
    const p = await getProfile();
    if (p) {
      p.weightUnit = unit;
      await saveProfile(p);
    }
  }

  async function handleToggleNotifications(value: boolean) {
    if (value) {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert('Permission Needed', 'Enable notifications in your device settings.');
        return;
      }
      if (Platform.OS === 'android') {
        await setupAndroidChannels();
      }
    }
    const updated = { ...notificationPrefs, enabled: value };
    setNotificationPrefs(updated);
    await saveNotificationPrefs(updated);

    if (value) {
      const [patterns, profile] = await Promise.all([getPatterns(), getProfile()]);
      if (profile && patterns.length > 0) {
        const windows = getVulnerabilityWindows(patterns);
        await rescheduleAllNotifications(patterns, windows, profile, updated);
      }
    } else {
      await cancelScheduledNotifications();
    }
  }

  async function handleCategoryToggle(category: NotificationCategory, value: boolean) {
    const updated = {
      ...notificationPrefs,
      categoryToggles: { ...notificationPrefs.categoryToggles, [category]: value },
    };
    setNotificationPrefs(updated);
    await saveNotificationPrefs(updated);

    if (notificationPrefs.enabled) {
      const [patterns, profile] = await Promise.all([getPatterns(), getProfile()]);
      if (profile && patterns.length > 0) {
        const windows = getVulnerabilityWindows(patterns);
        await rescheduleAllNotifications(patterns, windows, profile, updated);
      }
    }
  }

  async function handlePreviewNotification() {
    await scheduleLocalNotification(
      'A pattern in your day',
      'This is a preview of how pattern notifications look.',
      null,
      'pattern_alert'
    );
  }

  async function handleEMAFrequencyChange(freq: 3 | 5) {
    setEmaFrequency(freq);
    let schedule = await getEMASchedule();
    if (!schedule) {
      const p = await getProfile();
      if (p) schedule = createDefaultSchedule(p);
    }
    if (schedule) {
      schedule.frequency = freq;
      schedule.lastModified = new Date().toISOString();
      await saveEMASchedule(schedule);
    }
  }

  async function handleToggleCycleTracking(value: boolean) {
    const updated = { ...cyclePrefs, enabled: value };
    setCyclePrefs(updated);
    await saveCyclePreferences(updated);
  }

  async function handleCycleLengthChange(text: string) {
    setCycleLengthInput(text);
    const num = parseInt(text, 10);
    if (num >= 21 && num <= 45) {
      const updated = { ...cyclePrefs, averageCycleLength: num };
      setCyclePrefs(updated);
      await saveCyclePreferences(updated);
    }
  }

  async function handleLastPeriodChange(text: string) {
    // Accept YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      const updated = recordPeriodStart(cyclePrefs, text);
      setCyclePrefs(updated);
      await saveCyclePreferences(updated);
    }
  }

  async function handleToggleAuth(value: boolean) {
    setAuthEnabledState(value);
    await setAuthEnabled(value);
  }

  async function handleToggleHealth(value: boolean) {
    if (value) {
      const perms = await requestHealthPermissions();
      if (perms.weight) {
        setHealthConnectedState(true);
        await setHealthConnected(true);
        trackHealthConnected(true);
      } else {
        Alert.alert(
          'Permission Required',
          'Please allow ReturnMethod to access your health data in your device settings.'
        );
      }
    } else {
      setHealthConnectedState(false);
      await setHealthConnected(false);
      trackHealthConnected(false);
    }
  }

  async function handleExportData() {
    setExporting(true);
    try {
      logAuditEvent('DATA_EXPORT');

      const profile = await getProfile();
      const lessonProgress = await getLessonProgress();
      const allKeys = secureGetAllKeys();

      const dailyLogs = allKeys
        .filter((k) => k.startsWith('rm_daily_'))
        .sort()
        .map((k) => {
          const val = secureGetItem(k);
          return val ? JSON.parse(val) : null;
        })
        .filter(Boolean);

      const weeklyCheckIns = allKeys
        .filter((k) => k.startsWith('rm_weekly_'))
        .sort()
        .map((k) => {
          const val = secureGetItem(k);
          return val ? JSON.parse(val) : null;
        })
        .filter(Boolean);

      const auditLog = getAllAuditLogs();

      const exportData = {
        exportedAt: new Date().toISOString(),
        profile,
        dailyLogs,
        weeklyCheckIns,
        lessonProgress,
        auditLog,
      };

      const path = `${FileSystem.documentDirectory}returnmethod-export.json`;
      await FileSystem.writeAsStringAsync(path, JSON.stringify(exportData, null, 2));
      try {
        await Sharing.shareAsync(path, {
          mimeType: 'application/json',
          dialogTitle: 'Export ReturnMethod Data',
        });
        trackDataExported();
      } finally {
        // SECURITY: Clean up export file containing PHI after sharing
        await FileSystem.deleteAsync(path, { idempotent: true });
      }
    } catch (e) {
      Alert.alert('Export Failed', 'Could not export your data. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  function handleDeleteAllData() {
    Alert.alert(
      'Delete All Data',
      'This will permanently remove your account, all logs, check-ins, and lesson progress. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            trackDataDeleted();
            logAuditEvent('DATA_WIPE');

            // GDPR Art.17: delete Supabase auth account from server before wiping local storage
            try {
              const { data: sessionData } = await supabase.auth.getSession();
              const jwt = sessionData?.session?.access_token;
              if (jwt) {
                const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';
                const apiKey = process.env.EXPO_PUBLIC_RM_API_KEY || '';
                await fetch(`${apiUrl}/api/auth/delete-account`, {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${jwt}`,
                    'X-Api-Key': apiKey,
                  },
                });
              }
            } catch {
              // Network failure — proceed with local wipe regardless
            }

            secureClearAll();
            await AsyncStorage.clear();
            // SECURITY: Delete the MMKV encryption key from OS keychain
            await SecureStore.deleteItemAsync('rm_mmkv_encryption_key');
            // SECURITY: Delete the session timeout timestamp from SecureStore
            await SecureStore.deleteItemAsync('rm_last_active');
            // SECURITY: Clean up any leftover export file containing PHI
            const exportPath = `${FileSystem.documentDirectory}returnmethod-export.json`;
            await FileSystem.deleteAsync(exportPath, { idempotent: true });
            router.replace('/onboarding');
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={styles.header}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Go back">
            <Icon name="chevronLeft" size={24} color={colors.textPrimary} />
          </Pressable>
          <Text maxFontSizeMultiplier={1.3} style={styles.headerTitle} accessibilityRole="header">Settings</Text>
          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Account Section */}
        {user && (
          <>
            <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Account</Text>
            <ListItem
              variant="static"
              icon="shield"
              label="Signed in as"
              description={user.email ?? 'Unknown'}
            />
            {isPremium ? (
              <ListItem
                variant="static"
                icon="star"
                label="Premium"
                description="Active ✓"
              />
            ) : (
              <ListItem
                variant="navigation"
                icon="star"
                label="Free Plan"
                description="Upgrade for all 12 weeks + unlimited coaching"
                onPress={() => router.push('/paywall?source=settings')}
              />
            )}
            <ListItem
              variant="navigation"
              icon="close"
              label="Sign Out"
              onPress={() => {
                Alert.alert(
                  'Sign out?',
                  'You can sign back in any time.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Sign out',
                      style: 'destructive',
                      onPress: async () => {
                        await signOut();
                        router.replace('/sign-in');
                      },
                    },
                  ]
                );
              }}
            />
          </>
        )}

        {/* Security Section */}
        <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Security</Text>
        <ListItem
          variant="toggle"
          icon="lock"
          label="Biometric Lock"
          description={
            biometricAvailable
              ? 'Require Face ID or fingerprint to open the app'
              : 'Not available on this device'
          }
          value={authEnabled}
          onValueChange={handleToggleAuth}
          disabled={!biometricAvailable}
        />

        {/* Preferences Section */}
        <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Preferences</Text>
        <ListItem
          variant="custom"
          icon="moon"
          label="Appearance"
          rightElement={
            <SegmentedControl
              options={['system', 'light', 'dark'] as const}
              value={themeMode}
              onChange={setThemeMode}
              labels={THEME_LABELS}
              accessibilityLabel="Appearance mode"
            />
          }
        />
        <ListItem
          variant="custom"
          icon="weight"
          label="Weight Unit"
          rightElement={
            <SegmentedControl
              options={['kg', 'lbs'] as const}
              value={weightUnit}
              onChange={handleToggleWeightUnit}
              accessibilityLabel="Weight unit"
            />
          }
        />

        {/* Check-ins Section */}
        <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Check-ins</Text>
        <ListItem
          variant="custom"
          icon="clock"
          label="Check-in Frequency"
          description="How often to prompt for a quick mood check-in"
          rightElement={
            <SegmentedControl
              options={['3', '5'] as const}
              value={String(emaFrequency)}
              onChange={(v) => handleEMAFrequencyChange(Number(v) as 3 | 5)}
              labels={{ '3': '3x', '5': '5x' }}
              accessibilityLabel="EMA check-in frequency"
            />
          }
        />

        {/* Cycle Tracking Section */}
        <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Cycle Tracking</Text>
        <ListItem
          variant="toggle"
          icon="heart"
          label="Track my cycle"
          description="Opt-in. Adds cycle phase context to your coach and pattern insights. Stored on-device only."
          value={cyclePrefs.enabled}
          onValueChange={handleToggleCycleTracking}
        />
        {cyclePrefs.enabled && (
          <>
            <ListItem
              variant="custom"
              icon="calendar"
              label="Last period start"
              description="Format: YYYY-MM-DD"
              rightElement={
                <TextInput
                  style={[styles.cycleInput, { color: colors.textPrimary, borderColor: colors.border }]}
                  value={cyclePrefs.lastPeriodStart || ''}
                  onChangeText={handleLastPeriodChange}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numbers-and-punctuation"
                  maxLength={10}
                  accessibilityLabel="Last period start date"
                />
              }
            />
            <ListItem
              variant="custom"
              icon="clock"
              label="Average cycle length"
              description="Days between periods (21–45)"
              rightElement={
                <View style={styles.cycleLengthRow}>
                  <TextInput
                    style={[styles.cycleInput, { color: colors.textPrimary, borderColor: colors.border }]}
                    value={cycleLengthInput}
                    onChangeText={handleCycleLengthChange}
                    keyboardType="number-pad"
                    maxLength={2}
                    accessibilityLabel="Average cycle length in days"
                  />
                  <Text maxFontSizeMultiplier={1.3} style={[styles.cycleLengthUnit, { color: colors.textTertiary }]}>days</Text>
                </View>
              }
            />
          </>
        )}

        {/* Health Data Section */}
        {healthAvailable && (
          <>
            <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Health Data</Text>
            <ListItem
              variant="toggle"
              icon="activity"
              label="Connect Health Data"
              description="Sync weight automatically with Apple Health or Google Health Connect"
              value={healthConnectedState}
              onValueChange={handleToggleHealth}
            />
          </>
        )}

        {/* Notifications Section */}
        <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Notifications</Text>
        <ListItem
          variant="toggle"
          icon="activity"
          label="Notifications"
          description="Gentle pattern reminders and check-ins"
          value={notificationPrefs.enabled}
          onValueChange={handleToggleNotifications}
        />
        {notificationPrefs.enabled && (
          <>
            <ListItem
              variant="toggle"
              icon="star"
              label="Pattern Insights"
              description="Observations about your behavioral patterns"
              value={notificationPrefs.categoryToggles.pattern_alert}
              onValueChange={(v) => handleCategoryToggle('pattern_alert', v)}
            />
            <ListItem
              variant="toggle"
              icon="clock"
              label="Morning Briefing"
              description="Optional summary of yesterday"
              value={notificationPrefs.categoryToggles.morning_briefing}
              onValueChange={(v) => handleCategoryToggle('morning_briefing', v)}
            />
            <ListItem
              variant="toggle"
              icon="heart"
              label="Evening Reflection"
              description="Gentle evening check-in prompt"
              value={notificationPrefs.categoryToggles.evening_reflection}
              onValueChange={(v) => handleCategoryToggle('evening_reflection', v)}
            />
            <ListItem
              variant="static"
              icon="moon"
              label="Quiet Hours"
              rightText={`${notificationPrefs.quietHoursStart} – ${notificationPrefs.quietHoursEnd}`}
            />
            <ListItem
              icon="activity"
              label="Preview Notification"
              onPress={handlePreviewNotification}
            />
          </>
        )}

        {/* My Data Section */}
        <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>My Data</Text>
        <View style={styles.cardGroup}>
          <ListItem
            icon="download"
            label={exporting ? 'Exporting...' : 'Export My Data'}
            onPress={handleExportData}
          />
          <ListItem
            icon="trash"
            iconColor={colors.error}
            label="Delete All My Data"
            labelColor={colors.error}
            onPress={handleDeleteAllData}
          />
        </View>

        {/* Privacy Section */}
        <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>Privacy</Text>
        <ListItem
          variant="toggle"
          icon="shield"
          label="Analytics Opt-Out"
          description="Disable anonymous usage analytics. No health data is ever collected."
          value={analyticsOptedOut}
          onValueChange={async (value) => {
            setAnalyticsOptedOut(value);
            await setAnalyticsOptOut(value);
          }}
        />

        {/* About Section */}
        <Text maxFontSizeMultiplier={1.3} style={styles.sectionTitle}>About</Text>
        <View style={styles.cardGroup}>
          <ListItem
            icon="shield"
            label="Privacy Policy"
            onPress={() => router.push('/privacy-policy')}
          />
          <ListItem
            variant="static"
            label="Version"
            rightText="1.0.0"
          />
        </View>

        <Text maxFontSizeMultiplier={1.3} style={styles.footerText}>
          Your health data is encrypted and stored only on this device.
        </Text>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      minHeight: 44,
    },
    headerTitle: {
      ...typography.heading.sizes.h3,
      color: colors.textPrimary,
    },
    headerSpacer: {
      width: 24,
    },
    scroll: {
      padding: spacing.lg,
      paddingBottom: 40,
    },
    sectionTitle: {
      ...typography.label.sizes.sm,
      color: colors.textTertiary,
      marginBottom: spacing.sm,
      marginTop: spacing.lg,
      marginLeft: spacing.xs,
    },
    cardGroup: {
      gap: spacing.sm,
    },
    cycleInput: {
      ...typography.body.sizes.md,
      borderWidth: 1,
      borderRadius: borderRadius.sm,
      paddingHorizontal: spacing.sm,
      paddingVertical: 6,
      minWidth: 110,
      textAlign: 'center',
    },
    cycleLengthRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    cycleLengthUnit: {
      ...typography.body.sizes.sm,
    },
    footerText: {
      ...typography.body.sizes.xs,
      color: colors.textTertiary,
      textAlign: 'center',
      marginTop: spacing.xl,
      lineHeight: 18,
    },
  });
