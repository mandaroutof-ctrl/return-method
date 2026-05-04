import AsyncStorage from '@react-native-async-storage/async-storage';
import { secureSetItem, secureGetItem, secureGetAllKeys, secureDeleteItem } from './secure-storage';
import { logAuditEvent } from './audit-log';
import type {
  UserProfile,
  DailyLog,
  WeeklyCheckIn,
  PlateTemplate,
  EMAResponse,
  EMASchedule,
  BehaviorPattern,
  PatternInsight,
  NotificationPreferences,
  NotificationLogEntry,
  CycleLog,
  CyclePreferences,
} from '../types';
import type { ChatMessage } from './coach';

const KEYS = {
  PROFILE: 'rm_profile',
  DAILY_LOG: 'rm_daily_',       // + YYYY-MM-DD
  WEEKLY_CHECKIN: 'rm_weekly_', // + week number
  LESSON_PROGRESS: 'rm_lessons',
  ONBOARDING: 'rm_onboarding',
  COACH_HISTORY: 'rm_coach_history',
  REFLECTION: 'rm_reflection_', // + lessonId
  POINTS_EXPLAINER_DISMISSED: 'rm_points_explainer_dismissed',
  PLATE_FAVORITES: 'rm_plate_favorites',
  PROFILE_PROMPT_SHOWN: 'rm_profile_prompt_',  // + field + _ + YYYY-MM-DD
  EMA_RESPONSE: 'rm_ema_',       // + YYYY-MM-DD (encrypted, PHI)
  PATTERNS: 'rm_patterns',       // encrypted
  INSIGHTS: 'rm_insights',       // encrypted
  EMA_SCHEDULE: 'rm_ema_schedule', // non-PHI, AsyncStorage
  NOTIFICATION_PREFS: 'rm_notification_prefs', // non-PHI, AsyncStorage
  NOTIFICATION_LOG: 'rm_notification_log_', // + YYYY-MM-DD, non-PHI, AsyncStorage
  JITAI_DECAY: 'rm_jitai_decay', // non-PHI, AsyncStorage
  CYCLE_LOG: 'rm_cycle_',         // + YYYY-MM-DD (encrypted, PHI)
  CYCLE_PREFS: 'rm_cycle_prefs',  // non-PHI, AsyncStorage
  RETURN_NOTICE_SHOWN: 'rm_return_notice_shown', // non-PHI, AsyncStorage
  WEEKLY_REPORT: 'rm_weekly_report_', // + YYYY-MM-DD, non-PHI
  PLATEAU_STATE: 'rm_plateau_state', // encrypted, PHI-adjacent
} as const;

// ─── Profile (PHI — encrypted via MMKV) ─────────────────

export async function saveProfile(profile: UserProfile): Promise<void> {
  secureSetItem(KEYS.PROFILE, JSON.stringify(profile));
  logAuditEvent('PHI_WRITE', KEYS.PROFILE);
}

export async function getProfile(): Promise<UserProfile | null> {
  const data = secureGetItem(KEYS.PROFILE);
  if (!data) return null;
  logAuditEvent('PHI_READ', KEYS.PROFILE);
  const profile: UserProfile = JSON.parse(data);

  // Migrate v1 profiles (pre-6.4) to v2
  if (!profile.profileVersion || profile.profileVersion < 2) {
    profile.profileVersion = 2;
    profile.yourWhy = profile.yourWhy || undefined;
    profile.deferredFields = profile.deferredFields || [];
    secureSetItem(KEYS.PROFILE, JSON.stringify(profile));
    logAuditEvent('PHI_WRITE', KEYS.PROFILE);
  }

  return profile;
}

// ─── Daily Logs (PHI — encrypted via MMKV) ──────────────

export async function saveDailyLog(log: DailyLog): Promise<void> {
  secureSetItem(KEYS.DAILY_LOG + log.date, JSON.stringify(log));
  logAuditEvent('PHI_WRITE', KEYS.DAILY_LOG + log.date);
}

export async function getDailyLog(date: string): Promise<DailyLog | null> {
  const data = secureGetItem(KEYS.DAILY_LOG + date);
  if (data) logAuditEvent('PHI_READ', KEYS.DAILY_LOG + date);
  return data ? JSON.parse(data) : null;
}

export async function getLogsForRange(
  startDate: string,
  endDate: string
): Promise<DailyLog[]> {
  const allKeys = secureGetAllKeys();
  const logKeys = allKeys.filter(
    (k) =>
      k.startsWith(KEYS.DAILY_LOG) &&
      k >= KEYS.DAILY_LOG + startDate &&
      k <= KEYS.DAILY_LOG + endDate
  );
  return logKeys
    .map((key) => {
      const value = secureGetItem(key);
      return value ? JSON.parse(value) : null;
    })
    .filter(Boolean) as DailyLog[];
}

// ─── Weekly Check-ins (PHI — encrypted via MMKV) ────────

export async function saveWeeklyCheckIn(checkIn: WeeklyCheckIn): Promise<void> {
  secureSetItem(KEYS.WEEKLY_CHECKIN + checkIn.weekNumber, JSON.stringify(checkIn));
  logAuditEvent('PHI_WRITE', KEYS.WEEKLY_CHECKIN + checkIn.weekNumber);
}

// ─── Coach History (PHI — encrypted via MMKV) ───────────

const MAX_COACH_MESSAGES = 50;

export async function saveCoachHistory(messages: ChatMessage[]): Promise<void> {
  const trimmed = messages.slice(-MAX_COACH_MESSAGES);
  secureSetItem(KEYS.COACH_HISTORY, JSON.stringify(trimmed));
  logAuditEvent('PHI_WRITE', KEYS.COACH_HISTORY);
}

export async function getCoachHistory(): Promise<ChatMessage[]> {
  const data = secureGetItem(KEYS.COACH_HISTORY);
  if (data) logAuditEvent('PHI_READ', KEYS.COACH_HISTORY);
  return data ? JSON.parse(data) : [];
}

export async function clearCoachHistory(): Promise<void> {
  secureDeleteItem(KEYS.COACH_HISTORY);
  logAuditEvent('PHI_DELETE', KEYS.COACH_HISTORY);
}

// ─── Lesson Reflections (PHI — encrypted via MMKV) ──────

export async function saveReflection(lessonId: string, text: string): Promise<void> {
  secureSetItem(
    KEYS.REFLECTION + lessonId,
    JSON.stringify({ lessonId, text, date: new Date().toISOString() })
  );
  logAuditEvent('PHI_WRITE', KEYS.REFLECTION + lessonId);
}

export async function getReflection(
  lessonId: string
): Promise<{ lessonId: string; text: string; date: string } | null> {
  const data = secureGetItem(KEYS.REFLECTION + lessonId);
  if (data) logAuditEvent('PHI_READ', KEYS.REFLECTION + lessonId);
  return data ? JSON.parse(data) : null;
}

// ─── Health Connection (NOT PHI — stays on AsyncStorage) ─

export async function isHealthConnected(): Promise<boolean> {
  const data = await AsyncStorage.getItem('rm_health_connected');
  return data === 'true';
}

export async function setHealthConnected(connected: boolean): Promise<void> {
  await AsyncStorage.setItem('rm_health_connected', connected ? 'true' : 'false');
}

// ─── Lesson Progress (NOT PHI — stays on AsyncStorage) ──

export interface LessonProgress {
  completedLessonIds: string[];
  currentWeek: number;
  currentDay: number;
  lastCompletedAt: string;
}

export async function getLessonProgress(): Promise<LessonProgress> {
  const data = await AsyncStorage.getItem(KEYS.LESSON_PROGRESS);
  return data
    ? JSON.parse(data)
    : { completedLessonIds: [], currentWeek: 1, currentDay: 1, lastCompletedAt: '' };
}

export async function saveLessonProgress(progress: LessonProgress): Promise<void> {
  await AsyncStorage.setItem(KEYS.LESSON_PROGRESS, JSON.stringify(progress));
}

// ─── Onboarding (NOT PHI — stays on AsyncStorage) ───────

export async function isOnboardingComplete(): Promise<boolean> {
  const data = await AsyncStorage.getItem(KEYS.ONBOARDING);
  return data === 'true';
}

export async function markOnboardingComplete(): Promise<void> {
  await AsyncStorage.setItem(KEYS.ONBOARDING, 'true');
}

export async function isPointsExplainerDismissed(): Promise<boolean> {
  const data = await AsyncStorage.getItem(KEYS.POINTS_EXPLAINER_DISMISSED);
  return data === 'true';
}

export async function dismissPointsExplainer(): Promise<void> {
  await AsyncStorage.setItem(KEYS.POINTS_EXPLAINER_DISMISSED, 'true');
}

// ─── Profile Prompts (non-PHI — tracks which prompts shown today) ─

export async function getProfilePromptShown(field: string): Promise<boolean> {
  const today = new Date().toISOString().split('T')[0];
  const data = await AsyncStorage.getItem(KEYS.PROFILE_PROMPT_SHOWN + field + '_' + today);
  return data === 'true';
}

export async function markProfilePromptShown(field: string): Promise<void> {
  const today = new Date().toISOString().split('T')[0];
  await AsyncStorage.setItem(KEYS.PROFILE_PROMPT_SHOWN + field + '_' + today, 'true');
}

// ─── Plate Favorites (non-PHI) ──────────────────────

export async function getPlateFavorites(): Promise<PlateTemplate[]> {
  const data = await AsyncStorage.getItem(KEYS.PLATE_FAVORITES);
  return data ? JSON.parse(data) : [];
}

export async function savePlateFavorite(plate: PlateTemplate): Promise<void> {
  const existing = await getPlateFavorites();
  existing.unshift(plate);
  await AsyncStorage.setItem(KEYS.PLATE_FAVORITES, JSON.stringify(existing));
}

export async function deletePlateFavorite(id: string): Promise<void> {
  const existing = await getPlateFavorites();
  const filtered = existing.filter((p) => p.id !== id);
  await AsyncStorage.setItem(KEYS.PLATE_FAVORITES, JSON.stringify(filtered));
}

// ─── EMA Responses (PHI — encrypted via MMKV) ───────────

export async function saveEMAResponse(response: EMAResponse): Promise<void> {
  const date = response.timestamp.split('T')[0];
  const key = KEYS.EMA_RESPONSE + date;
  const existing = secureGetItem(key);
  const responses: EMAResponse[] = existing ? JSON.parse(existing) : [];
  responses.push(response);
  secureSetItem(key, JSON.stringify(responses));
  logAuditEvent('PHI_WRITE', key);
}

export async function getEMAResponses(date: string): Promise<EMAResponse[]> {
  const key = KEYS.EMA_RESPONSE + date;
  const data = secureGetItem(key);
  if (data) logAuditEvent('PHI_READ', key);
  return data ? JSON.parse(data) : [];
}

export async function getEMAResponsesForRange(
  startDate: string,
  endDate: string
): Promise<EMAResponse[]> {
  const allKeys = secureGetAllKeys();
  const emaKeys = allKeys.filter(
    (k) =>
      k.startsWith(KEYS.EMA_RESPONSE) &&
      k >= KEYS.EMA_RESPONSE + startDate &&
      k <= KEYS.EMA_RESPONSE + endDate
  );
  const allResponses: EMAResponse[] = [];
  for (const key of emaKeys) {
    const value = secureGetItem(key);
    if (value) {
      logAuditEvent('PHI_READ', key);
      const responses: EMAResponse[] = JSON.parse(value);
      allResponses.push(...responses);
    }
  }
  return allResponses;
}

// ─── Behavior Patterns (PHI — encrypted via MMKV) ───────

export async function savePatterns(patterns: BehaviorPattern[]): Promise<void> {
  secureSetItem(KEYS.PATTERNS, JSON.stringify(patterns));
  logAuditEvent('PHI_WRITE', KEYS.PATTERNS);
}

export async function getPatterns(): Promise<BehaviorPattern[]> {
  const data = secureGetItem(KEYS.PATTERNS);
  if (data) logAuditEvent('PHI_READ', KEYS.PATTERNS);
  return data ? JSON.parse(data) : [];
}

// ─── Pattern Insights (PHI — encrypted via MMKV) ────────

export async function saveInsights(insights: PatternInsight[]): Promise<void> {
  secureSetItem(KEYS.INSIGHTS, JSON.stringify(insights));
  logAuditEvent('PHI_WRITE', KEYS.INSIGHTS);
}

export async function getInsights(): Promise<PatternInsight[]> {
  const data = secureGetItem(KEYS.INSIGHTS);
  if (data) logAuditEvent('PHI_READ', KEYS.INSIGHTS);
  return data ? JSON.parse(data) : [];
}

// ─── EMA Schedule (non-PHI — AsyncStorage) ──────────────

export async function getEMASchedule(): Promise<EMASchedule | null> {
  const data = await AsyncStorage.getItem(KEYS.EMA_SCHEDULE);
  return data ? JSON.parse(data) : null;
}

export async function saveEMASchedule(schedule: EMASchedule): Promise<void> {
  await AsyncStorage.setItem(KEYS.EMA_SCHEDULE, JSON.stringify(schedule));
}

// ─── Notification Preferences (non-PHI — AsyncStorage) ───

export async function getNotificationPrefs(): Promise<NotificationPreferences | null> {
  const data = await AsyncStorage.getItem(KEYS.NOTIFICATION_PREFS);
  return data ? JSON.parse(data) : null;
}

export async function saveNotificationPrefs(prefs: NotificationPreferences): Promise<void> {
  await AsyncStorage.setItem(KEYS.NOTIFICATION_PREFS, JSON.stringify(prefs));
}

// ─── Notification Log (non-PHI — AsyncStorage) ──────────

export async function getNotificationLog(date: string): Promise<NotificationLogEntry[]> {
  const data = await AsyncStorage.getItem(KEYS.NOTIFICATION_LOG + date);
  return data ? JSON.parse(data) : [];
}

export async function appendNotificationLog(entry: NotificationLogEntry): Promise<void> {
  const date = entry.sentAt.split('T')[0];
  const existing = await getNotificationLog(date);
  existing.push(entry);
  await AsyncStorage.setItem(KEYS.NOTIFICATION_LOG + date, JSON.stringify(existing));
}

// ─── JITAI Decay State (non-PHI — AsyncStorage) ─────────

export interface PatternExposure {
  patternId: string;
  exposureCount: number;
  consecutiveIgnored: number;
  suppressedUntil?: string; // ISO 8601
  lastConfidence: number;
}

export async function getJITAIDecayState(): Promise<PatternExposure[]> {
  const data = await AsyncStorage.getItem(KEYS.JITAI_DECAY);
  return data ? JSON.parse(data) : [];
}

export async function saveJITAIDecayState(state: PatternExposure[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.JITAI_DECAY, JSON.stringify(state));
}

// ─── Cycle Logs (PHI — encrypted via MMKV) ──────────────

export async function saveCycleLog(log: CycleLog): Promise<void> {
  const key = KEYS.CYCLE_LOG + log.date;
  secureSetItem(key, JSON.stringify(log));
  logAuditEvent('PHI_WRITE', key);
}

export async function getCycleLog(date: string): Promise<CycleLog | null> {
  const key = KEYS.CYCLE_LOG + date;
  const data = secureGetItem(key);
  if (data) logAuditEvent('PHI_READ', key);
  return data ? JSON.parse(data) : null;
}

export async function getCycleLogsForRange(
  startDate: string,
  endDate: string
): Promise<CycleLog[]> {
  const allKeys = secureGetAllKeys();
  const cycleKeys = allKeys.filter(
    (k) =>
      k.startsWith(KEYS.CYCLE_LOG) &&
      k >= KEYS.CYCLE_LOG + startDate &&
      k <= KEYS.CYCLE_LOG + endDate
  );
  return cycleKeys
    .map((key) => {
      const value = secureGetItem(key);
      return value ? JSON.parse(value) : null;
    })
    .filter(Boolean) as CycleLog[];
}

// ─── Cycle Preferences (non-PHI — AsyncStorage) ─────────

export async function getCyclePreferences(): Promise<CyclePreferences | null> {
  const data = await AsyncStorage.getItem(KEYS.CYCLE_PREFS);
  return data ? JSON.parse(data) : null;
}

export async function saveCyclePreferences(prefs: CyclePreferences): Promise<void> {
  await AsyncStorage.setItem(KEYS.CYCLE_PREFS, JSON.stringify(prefs));
}

// ─── Return Notice (non-PHI — AsyncStorage) ──────────────

export async function getReturnNoticeShown(): Promise<boolean> {
  const data = await AsyncStorage.getItem(KEYS.RETURN_NOTICE_SHOWN);
  return data === 'true';
}

export async function setReturnNoticeShown(): Promise<void> {
  await AsyncStorage.setItem(KEYS.RETURN_NOTICE_SHOWN, 'true');
}

export async function clearReturnNoticeShown(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.RETURN_NOTICE_SHOWN);
}
