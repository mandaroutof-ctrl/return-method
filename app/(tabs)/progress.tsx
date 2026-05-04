import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useFocusEffect, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { spacing, typography, borderRadius, shadows } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import {
  getProfile,
  getDailyLog,
  saveDailyLog,
  getLogsForRange,
  saveWeeklyCheckIn,
  isHealthConnected,
  getCyclePreferences,
  saveCyclePreferences,
} from '../../src/services/storage';
import { getCurrentPhase, recordPeriodStart } from '../../src/services/cycle';
import type { CyclePreferences, CyclePhaseInfo } from '../../src/types';
import { getLatestWeight, getStepsToday, getActiveCaloriesToday } from '../../src/services/health-data';
import { trackScreen, trackWeightLogged } from '../../src/services/analytics';
import type { UserProfile, DailyLog, LeanMassScore, ProgressPhoto } from '../../src/types';
import { calculateLeanMassScore } from '../../src/services/lean-mass-score';
import {
  getProgressPhotos,
  saveProgressPhoto,
  deleteProgressPhoto,
} from '../../src/services/progress-photos';
import { useFeatureGate } from '../../src/hooks/useFeatureGate';
import { displayWeight, toKg } from '../../src/utils/weight';
import type { WeightUnit } from '../../src/utils/weight';
import { ScreenLayout } from '../../src/components/ui/ScreenLayout';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { Icon } from '../../src/components/ui/Icon';
import { Skeleton, SkeletonCard } from '../../src/components/ui/Skeleton';
import { ErrorCard } from '../../src/components/ui/ErrorCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { TextInputField } from '../../src/components/ui/TextInputField';
import { useEntranceAnimation } from '../../src/hooks/useEntranceAnimation';
import { hapticSuccess } from '../../src/utils/haptics';

export default function ProgressScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [weekLogs, setWeekLogs] = useState<DailyLog[]>([]);
  const [todayWeight, setTodayWeight] = useState('');
  const [identityText, setIdentityText] = useState('');
  const [stabilityScores, setStabilityScores] = useState({
    weight: 0,
    energy: 0,
    appetite: 0,
    emotionalCalm: 0,
  });
  const [saved, setSaved] = useState(false);
  const [healthSource, setHealthSource] = useState<string | null>(null);
  const [lastWeightPlaceholder, setLastWeightPlaceholder] = useState('0.0');
  const [cyclePrefs, setCyclePrefs] = useState<CyclePreferences | null>(null);
  const [currentPhase, setCurrentPhase] = useState<CyclePhaseInfo | null>(null);
  const [periodLogged, setPeriodLogged] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [todayWater, setTodayWater] = useState(0);
  const [todayVeg, setTodayVeg] = useState(0);
  const [stepsToday, setStepsToday] = useState<number | null>(null);
  const [activeCaloriesToday, setActiveCaloriesToday] = useState<number | null>(null);
  const [leanMassScore, setLeanMassScore] = useState<LeanMassScore | null>(null);
  const [progressPhotos, setProgressPhotos] = useState<ProgressPhoto[]>([]);
  const [leanExpanded, setLeanExpanded] = useState(false);

  const leanGate = useFeatureGate('lean_mass_score');
  const photoGate = useFeatureGate('progress_photos');
  const router = useRouter();

  const { enter, reduced, isWeb } = useEntranceAnimation();
  const unit: WeightUnit = profile?.weightUnit || 'kg';

  useFocusEffect(
    useCallback(() => {
      trackScreen('Progress');
      loadData();
    }, [])
  );

  async function loadData() {
    setIsLoading(true);
    setLoadError(false);
    try {
      const p = await getProfile();
      if (p) setProfile(p);

      const today = new Date();
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 6);
      const logs = await getLogsForRange(
        weekAgo.toISOString().split('T')[0],
        today.toISOString().split('T')[0]
      );
      setWeekLogs(logs);

      // Set last recorded weight as placeholder
      const logsWithWeight = logs.filter((l) => l.weight);
      if (logsWithWeight.length > 0) {
        const lastLog = logsWithWeight[logsWithWeight.length - 1];
        const u: WeightUnit = p?.weightUnit || 'kg';
        setLastWeightPlaceholder(displayWeight(lastLog.weight!, u).toString());
      }

      const todayLog = await getDailyLog(today.toISOString().split('T')[0]);
      if (todayLog?.stabilityScores) {
        setStabilityScores(todayLog.stabilityScores);
      }
      if (todayLog?.weight) {
        const u: WeightUnit = p?.weightUnit || 'kg';
        setTodayWeight(displayWeight(todayLog.weight, u).toString());
      }
      setTodayWater(todayLog?.waterGlasses ?? 0);
      setTodayVeg(todayLog?.vegetableFists ?? 0);

      // Auto-sync from HealthKit / Health Connect if connected and no manual entry
      if (!todayLog?.weight) {
        const connected = await isHealthConnected();
        if (connected) {
          const latest = await getLatestWeight();
          if (latest) {
            const u: WeightUnit = p?.weightUnit || 'kg';
            setTodayWeight(displayWeight(latest.value, u).toString());
            setHealthSource(latest.source);
          }
        }
      }

      // P3.3 — Steps today from HealthKit / Health Connect
      const steps = await getStepsToday();
      setStepsToday(steps);

      // 6B.4 — Active calories today from HealthKit / Health Connect
      const activeCals = await getActiveCaloriesToday();
      setActiveCaloriesToday(activeCals);

      // Sprint 16 — Lean Mass Score (30-day window)
      const monthAgo = new Date(today);
      monthAgo.setDate(monthAgo.getDate() - 29);
      const monthLogs = await getLogsForRange(
        monthAgo.toISOString().split('T')[0],
        today.toISOString().split('T')[0]
      );
      if (p) {
        const weightEntries = monthLogs
          .filter((l) => l.weight)
          .map((l) => ({ date: l.date, weight: l.weight! }));
        setLeanMassScore(calculateLeanMassScore(monthLogs, p, weightEntries));
      }

      // Sprint 16 — Progress Photos
      const photos = await getProgressPhotos();
      setProgressPhotos(photos);

      const cPrefs = await getCyclePreferences();
      if (cPrefs?.enabled) {
        setCyclePrefs(cPrefs);
        setCurrentPhase(getCurrentPhase(cPrefs));
      }
    } catch (e) {
      console.error('Failed to load progress data:', e);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }

  const handleSaveCheckIn = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0];
    let log = await getDailyLog(today);
    if (!log) {
      log = {
        date: today,
        pointsConsumed: 0,
        proteinPalms: 0,
        vegetableFists: 0,
        waterGlasses: 0,
        meals: [],
        returnedToStructure: true,
        ateOut: false,
        slipped: false,
      };
    }

    log.stabilityScores = stabilityScores;
    if (todayWeight) {
      log.weight = toKg(parseFloat(todayWeight), unit);
      trackWeightLogged(healthSource || 'manual');
    }

    await saveDailyLog(log);

    const weekNumber = Math.ceil(
      (new Date().getTime() - new Date(profile?.createdAt || today).getTime()) /
        (7 * 24 * 60 * 60 * 1000)
    ) || 1;
    await saveWeeklyCheckIn({
      weekNumber,
      date: today,
      weight: todayWeight ? toKg(parseFloat(todayWeight), unit) : undefined,
      stabilityScores,
      identityStatement: identityText || undefined,
    });

    hapticSuccess();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [stabilityScores, todayWeight, identityText, profile]);

  const handleLogPeriodStart = useCallback(async () => {
    if (!cyclePrefs) return;
    const today = new Date().toISOString().split('T')[0];
    const updated = recordPeriodStart(cyclePrefs, today);
    setCyclePrefs(updated);
    setCurrentPhase(getCurrentPhase(updated));
    await saveCyclePreferences(updated);
    hapticSuccess();
    setPeriodLogged(true);
    setTimeout(() => setPeriodLogged(false), 3000);
  }, [cyclePrefs]);

  const handleTakeProgressPhoto = useCallback(async (source: 'camera' | 'library') => {
    let result: ImagePicker.ImagePickerResult;
    if (source === 'camera') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Camera access', 'Please allow camera access in Settings to take progress photos.');
        return;
      }
      result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: false,
      });
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Photo access', 'Please allow photo library access in Settings.');
        return;
      }
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: false,
      });
    }

    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      const today = new Date().toISOString().split('T')[0];
      const latestWeight = weekLogs.filter((l) => l.weight).slice(-1)[0]?.weight;
      await saveProgressPhoto({
        date: today,
        type: 'front',
        uri: asset.uri,
        weight: latestWeight,
      });
      const updated = await getProgressPhotos();
      setProgressPhotos(updated);
    }
  }, [weekLogs]);

  const handleDeletePhoto = useCallback(async (id: string) => {
    Alert.alert('Delete photo', 'Remove this progress photo from your device?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteProgressPhoto(id);
          const updated = await getProgressPhotos();
          setProgressPhotos(updated);
        },
      },
    ]);
  }, []);

  const last7Days = getLast7Days();
  const daysLogged = last7Days.map((date) => ({
    date,
    dayLabel: new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short' }),
    logged: weekLogs.some((l) => l.date === date),
    returned: weekLogs.find((l) => l.date === date)?.returnedToStructure ?? false,
  }));
  const consistencyCount = daysLogged.filter((d) => d.logged).length;

  const logsWithStability = weekLogs.filter((l) => l.stabilityScores);
  const avgStability = logsWithStability.length > 0
    ? {
        weight: avg(logsWithStability.map((l) => l.stabilityScores!.weight)),
        energy: avg(logsWithStability.map((l) => l.stabilityScores!.energy)),
        appetite: avg(logsWithStability.map((l) => l.stabilityScores!.appetite)),
        calm: avg(logsWithStability.map((l) => l.stabilityScores!.emotionalCalm)),
      }
    : null;

  return (
    <ScreenLayout
      title="Progress"
      subtitle="Weekly trends, not daily reactions."
    >
      {/* Loading skeleton */}
      {isLoading && (
        <>
          <SkeletonCard />
          <Skeleton height={120} radius="lg" />
          <SkeletonCard />
          <SkeletonCard />
        </>
      )}

      {/* Error state */}
      {!isLoading && loadError && (
        <ErrorCard
          message="Could not load your progress data. Check your connection and try again."
          onRetry={loadData}
        />
      )}

      {/* Empty state — no data yet */}
      {!isLoading && !loadError && !profile && (
        <EmptyState
          icon="progress"
          title="Complete onboarding to see your progress"
          description="Your consistency calendar, weight trend, and stability scores will appear here."
        />
      )}

      {/* ── Zone 1: This Week ── */}
      {!isLoading && !loadError && profile && (<>
      <Animated.View entering={enter(80)}>
        <Text maxFontSizeMultiplier={1.3} style={styles.zoneTitle}>This Week</Text>
      </Animated.View>

      {/* Consistency Calendar */}
      <Animated.View entering={enter(80)}>
        <Card variant="elevated">
          <SectionHeader icon="calendar" label="CONSISTENCY" />
          <View style={styles.calendarRow}>
            {daysLogged.map((day, i) => (
              <View key={day.date} style={styles.calendarDay}>
                <Text maxFontSizeMultiplier={1.3} style={styles.calendarLabel}>{day.dayLabel}</Text>
                {day.logged ? (
                  <Animated.View
                    entering={
                      reduced || isWeb
                        ? FadeIn.duration(reduced ? 0 : 200).delay(reduced ? 0 : i * 40)
                        : FadeIn.duration(300)
                            .delay(i * 60)
                            .withInitialValues({ opacity: 0, transform: [{ scale: 0 }] })
                            .springify()
                            .damping(14)
                            .stiffness(150)
                    }
                    style={[
                      styles.calendarDot,
                      styles.calendarDotLogged,
                      day.returned && styles.calendarDotReturned,
                    ]}
                  >
                    <Icon name="check" size={14} color={day.returned ? colors.textInverse : colors.brand} />
                  </Animated.View>
                ) : (
                  <View style={styles.calendarDot}>
                    <View style={styles.calendarEmpty} />
                  </View>
                )}
              </View>
            ))}
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.consistencyText}>
            {consistencyCount}/7 days on rhythm
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.insight}>
            This tracks days on rhythm — not perfection. Returning after a slip counts as a win.
          </Text>
        </Card>
      </Animated.View>

      {/* Today's Habits — water, veg, steps */}
      <Animated.View entering={enter(120)}>
        <Card variant="elevated">
          <SectionHeader icon="droplet" label="TODAY" iconColor={colors.brand} />
          <View style={styles.habitsRow}>
            <View style={styles.habitItem}>
              <Icon name="droplet" size={18} color={colors.brand} />
              <Text maxFontSizeMultiplier={1.3} style={styles.habitValue}>{todayWater}</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.habitLabel}>glasses</Text>
            </View>
            <View style={styles.habitDivider} />
            <View style={styles.habitItem}>
              <Icon name="fist" size={18} color={colors.accent} />
              <Text maxFontSizeMultiplier={1.3} style={styles.habitValue}>{todayVeg}</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.habitLabel}>fists veg</Text>
            </View>
            {stepsToday !== null && (
              <>
                <View style={styles.habitDivider} />
                <View style={styles.habitItem}>
                  <Icon name="activity" size={18} color={colors.secondary} />
                  <Text maxFontSizeMultiplier={1.3} style={styles.habitValue}>
                    {stepsToday.toLocaleString('en-GB')}
                  </Text>
                  <Text maxFontSizeMultiplier={1.3} style={styles.habitLabel}>steps</Text>
                </View>
              </>
            )}
            {activeCaloriesToday !== null && (
              <>
                <View style={styles.habitDivider} />
                <View style={styles.habitItem}>
                  <Icon name="flame" size={18} color={colors.accent} />
                  <Text maxFontSizeMultiplier={1.3} style={styles.habitValue}>
                    {activeCaloriesToday.toLocaleString('en-GB')}
                  </Text>
                  <Text maxFontSizeMultiplier={1.3} style={styles.habitLabel}>active kcal</Text>
                </View>
              </>
            )}
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.insight}>
            Log water and veg from the Home tab. Steps sync from Health automatically.
          </Text>
        </Card>
      </Animated.View>

      {/* Stability Scores */}
      <Animated.View entering={enter(160)}>
        <Card variant="elevated">
          <SectionHeader icon="trending" label="STABILITY CHECK" iconColor={colors.accent} />
          <Text maxFontSizeMultiplier={1.3} style={styles.stabilityDesc}>
            Rate each from 1 (low) to 5 (stable). No right answers.
          </Text>
          <View style={styles.stabilityGrid}>
            <StabilityInput
              label="Weight"
              desc="How steady do you feel?"
              score={stabilityScores.weight}
              onScore={(s) => setStabilityScores((p) => ({ ...p, weight: s }))}
            />
            <StabilityInput
              label="Energy"
              desc="Fewer crashes?"
              score={stabilityScores.energy}
              onScore={(s) => setStabilityScores((p) => ({ ...p, energy: s }))}
            />
            <StabilityInput
              label="Appetite"
              desc="More predictable?"
              score={stabilityScores.appetite}
              onScore={(s) => setStabilityScores((p) => ({ ...p, appetite: s }))}
            />
            <StabilityInput
              label="Calm"
              desc="Less all-or-nothing?"
              score={stabilityScores.emotionalCalm}
              onScore={(s) => setStabilityScores((p) => ({ ...p, emotionalCalm: s }))}
            />
          </View>

          {avgStability && (
            <View style={styles.avgRow}>
              <Text maxFontSizeMultiplier={1.3} style={styles.avgLabel}>Week avg:</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.avgScores}>
                W {avgStability.weight.toFixed(1)} · E {avgStability.energy.toFixed(1)} · A {avgStability.appetite.toFixed(1)} · C {avgStability.calm.toFixed(1)}
              </Text>
            </View>
          )}

          <Text maxFontSizeMultiplier={1.3} style={styles.insight}>
            When these stabilise, weight loss becomes a side effect.
          </Text>
        </Card>
      </Animated.View>

      {/* ── Zone 2: My Journey ── */}
      <Animated.View entering={enter(240)}>
        <Text maxFontSizeMultiplier={1.3} style={styles.zoneTitle}>My Journey</Text>
      </Animated.View>

      {/* Weight Log */}
      <Animated.View entering={enter(240)}>
        <Card variant="elevated">
          <SectionHeader icon="weight" label="WEIGHT" iconColor={colors.secondary} />
          <View style={styles.weightInputRow}>
            <TextInputField
              placeholder={lastWeightPlaceholder}
              value={todayWeight}
              onChangeText={(text) => {
                setTodayWeight(text);
                setHealthSource(null);
              }}
              keyboardType="decimal-pad"
              accessibilityLabel="Today's weight"
              style={{ width: 120 }}
              inputStyle={styles.weightInputText}
              rightElement={
                <Text maxFontSizeMultiplier={1.3} style={styles.weightUnit}>{unit}</Text>
              }
            />
            {healthSource && (
              <View style={styles.healthBadge}>
                <Icon name="activity" size={12} color={colors.brand} />
                <Text maxFontSizeMultiplier={1.3} style={styles.healthBadgeText}>{healthSource}</Text>
              </View>
            )}
          </View>
          {weekLogs.filter((l) => l.weight).length > 0 ? (
            <View style={styles.weightTrend}>
              {weekLogs
                .filter((l) => l.weight)
                .map((l) => (
                  <View key={l.date} style={styles.weightEntry}>
                    <Text maxFontSizeMultiplier={1.3} style={styles.weightDate}>
                      {new Date(l.date + 'T12:00:00').toLocaleDateString('en-GB', {
                        weekday: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                    <Text maxFontSizeMultiplier={1.3} style={styles.weightValue}>{displayWeight(l.weight!, unit)} {unit}</Text>
                  </View>
                ))}
            </View>
          ) : (
            <EmptyState
              icon="weight"
              title="Log your first weight"
              description="Log your first weight to start tracking your progress."
            />
          )}
          <Text maxFontSizeMultiplier={1.3} style={styles.insight}>
            Daily weight fluctuates. The weekly trend is the signal.
          </Text>
        </Card>
      </Animated.View>

      {/* Lean Mass Score (premium) */}
      {leanGate.allowed && leanMassScore && (
        <Animated.View entering={enter(320)}>
          <Card variant="elevated">
            <SectionHeader icon="activity" label="LEAN MASS PROTECTION" iconColor={colors.secondary} />
            <View style={styles.leanScoreRow}>
              <View style={[styles.leanScoreRing, { borderColor: leanRatingColor(leanMassScore.rating, colors) }]}>
                <Text maxFontSizeMultiplier={1.3} style={[styles.leanScoreNumber, { color: leanRatingColor(leanMassScore.rating, colors) }]}>
                  {leanMassScore.score}
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.leanScoreMax}>/100</Text>
              </View>
              <View style={styles.leanScoreInfo}>
                <Text maxFontSizeMultiplier={1.3} style={[styles.leanRatingBadge, { color: leanRatingColor(leanMassScore.rating, colors) }]}>
                  {leanMassScore.rating.toUpperCase()}
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.leanDescription}>
                  {leanMassScore.description}
                </Text>
              </View>
            </View>
            <Pressable onPress={() => setLeanExpanded((v) => !v)} accessibilityRole="button" accessibilityLabel="Toggle lean mass score breakdown">
              <Text maxFontSizeMultiplier={1.3} style={styles.leanExpandToggle}>
                {leanExpanded ? 'Hide breakdown ↑' : 'See breakdown ↓'}
              </Text>
            </Pressable>
            {leanExpanded && (
              <View style={styles.leanBreakdown}>
                <LeanBar label="Protein adequacy" value={leanMassScore.components.proteinAdequacy} max={40} colors={colors} />
                <LeanBar label="Rate of loss" value={leanMassScore.components.rateOfLoss} max={30} colors={colors} />
                <LeanBar label="Meal consistency" value={leanMassScore.components.mealConsistency} max={30} colors={colors} />
              </View>
            )}
          </Card>
        </Animated.View>
      )}

      {/* Progress Photos (premium) */}
      {photoGate.allowed ? (
        <Animated.View entering={enter(340)}>
          <Card variant="elevated">
            <SectionHeader icon="camera" label="YOUR JOURNEY" iconColor={colors.accent} />
            <View style={styles.photoBadgeRow}>
              <View style={styles.privateBadge}>
                <Icon name="lock" size={12} color={colors.brand} />
                <Text maxFontSizeMultiplier={1.3} style={styles.privateBadgeText}>Private — stored only on your device</Text>
              </View>
            </View>
            {progressPhotos.length === 0 ? (
              <EmptyState
                icon="camera"
                title="No progress photos yet"
                description="Photos help you see changes the scale can't measure. Never uploaded."
              />
            ) : (
              <View style={styles.photoGrid}>
                {progressPhotos.slice(-6).map((photo) => (
                  <Pressable
                    key={photo.id}
                    style={styles.photoThumb}
                    onLongPress={() => handleDeletePhoto(photo.id)}
                    accessibilityLabel={`Progress photo from ${photo.date}`}
                    accessibilityHint="Long press to delete"
                  >
                    <Text maxFontSizeMultiplier={1.3} style={styles.photoDate}>
                      {new Date(photo.date + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </Text>
                    {photo.weight && (
                      <Text maxFontSizeMultiplier={1.3} style={styles.photoWeight}>
                        {displayWeight(photo.weight, unit)} {unit}
                      </Text>
                    )}
                  </Pressable>
                ))}
              </View>
            )}
            <View style={styles.photoActions}>
              <Button
                title="Camera"
                onPress={() => handleTakeProgressPhoto('camera')}
                variant="outline"
                size="sm"
                icon="📷"
              />
              <Button
                title="Library"
                onPress={() => handleTakeProgressPhoto('library')}
                variant="outline"
                size="sm"
                icon="🖼️"
              />
            </View>
            <Text maxFontSizeMultiplier={1.3} style={styles.insight}>
              Long-press a photo to delete it. Photos never leave your device.
            </Text>
          </Card>
        </Animated.View>
      ) : (
        <Animated.View entering={enter(340)}>
          <Card variant="elevated">
            <SectionHeader icon="camera" label="YOUR JOURNEY" iconColor={colors.accent} />
            <EmptyState
              icon="camera"
              title="Progress photos — Premium"
              description="Capture and compare your visual journey. Available with ReturnMethod Premium."
            />
            <Button
              title="Unlock Premium"
              onPress={() => router.push('/paywall')}
              variant="primary"
              size="sm"
              fullWidth
            />
          </Card>
        </Animated.View>
      )}

      {/* Cycle Phase (opt-in, only shown when enabled) */}
      {cyclePrefs?.enabled && (
        <Animated.View entering={enter(300)}>
          <Card variant="elevated">
            <SectionHeader icon="heart" label="CYCLE PHASE" />
            <View style={styles.cycleRow}>
              {currentPhase ? (
                <View style={[styles.phaseBadge, { backgroundColor: colors.secondaryLight }]}>
                  <Text maxFontSizeMultiplier={1.3} style={[styles.phaseBadgeText, { color: colors.secondary }]}>
                    {currentPhase.phase.charAt(0).toUpperCase() + currentPhase.phase.slice(1)}
                  </Text>
                </View>
              ) : (
                <Text maxFontSizeMultiplier={1.3} style={[styles.phaseNote, { color: colors.textTertiary }]}>
                  Log a period start to see your phase
                </Text>
              )}
              <Button
                title={periodLogged ? 'Logged' : 'Log period start'}
                onPress={handleLogPeriodStart}
                variant={periodLogged ? 'secondary' : 'outline'}
                size="sm"
                icon={periodLogged ? '✓' : undefined}
              />
            </View>
            {currentPhase && (
              <Text maxFontSizeMultiplier={1.3} style={[styles.phaseNote, { color: colors.textSecondary }]}>
                {currentPhase.nutritionNote}
              </Text>
            )}
          </Card>
        </Animated.View>
      )}

      {/* Identity Tracker */}
      <Animated.View entering={enter(320)}>
        <Card variant="brand">
          <SectionHeader icon="heart" label="IDENTITY" iconColor={colors.brand} />
          <Text maxFontSizeMultiplier={1.3} style={styles.identityTitle}>I am someone who...</Text>
          <TextInputField
            placeholder="Complete this sentence"
            value={identityText}
            onChangeText={setIdentityText}
            accessibilityLabel="I am someone who, identity statement"
            style={{ marginTop: spacing.md }}
          />
          <Text maxFontSizeMultiplier={1.3} style={styles.identityPrompt}>
            Your identity shapes your habits more than any goal.
          </Text>
          <View style={styles.identityExamples}>
            <Text maxFontSizeMultiplier={1.3} style={styles.identityExample}>
              "...returns at the next meal."
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.identityExample}>
              "...puts protein on the plate first."
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.identityExample}>
              "...does not reset — just continues."
            </Text>
          </View>
        </Card>
      </Animated.View>

      {/* Weekly Report Link */}
      <Animated.View entering={enter(380)}>
        <Card
          variant="elevated"
          onPress={() => router.push('/weekly-report')}
          accessibilityLabel="View your weekly report"
        >
          <View style={styles.weeklyReportRow}>
            <View style={[styles.weeklyReportIcon, { backgroundColor: colors.brandLight }]}>
              <Icon name="trending" size={20} color={colors.brand} />
            </View>
            <View style={styles.weeklyReportText}>
              <Text maxFontSizeMultiplier={1.3} style={styles.weeklyReportTitle}>Your weekly report</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.weeklyReportDesc}>Wins, patterns, and one gentle focus for next week.</Text>
            </View>
            <Icon name="chevronRight" size={16} color={colors.textTertiary} />
          </View>
        </Card>
      </Animated.View>

      {/* Save Button */}
      <Animated.View entering={enter(400)}>
        <Button
          title={saved ? 'Saved' : 'Save Check-in'}
          onPress={handleSaveCheckIn}
          variant={saved ? 'secondary' : 'primary'}
          size="lg"
          icon={saved ? '✓' : undefined}
          fullWidth
        />
      </Animated.View>
      </>)}
    </ScreenLayout>
  );
}

function StabilityInput({
  label,
  desc,
  score,
  onScore,
}: {
  label: string;
  desc: string;
  score: number;
  onScore: (score: number) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.stabilityItem}>
      <View style={styles.stabilityRow}>
        <View>
          <Text maxFontSizeMultiplier={1.3} style={styles.stabilityLabel}>{label}</Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.stabilityItemDesc}>{desc}</Text>
        </View>
        <View style={styles.scoreDots}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable
              key={n}
              style={[styles.scoreDot, n <= score && styles.scoreDotActive]}
              onPress={() => onScore(n)}
              hitSlop={{ top: 7, bottom: 7, left: 7, right: 7 }}
              accessibilityRole="button"
              accessibilityLabel={`${label} score ${n}${score === n ? ', selected' : ''}`}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.scoreDotText, n <= score && styles.scoreDotTextActive]}
              >
                {n}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

function leanRatingColor(rating: string, colors: AppColors): string {
  switch (rating) {
    case 'excellent': return colors.brand;
    case 'good': return colors.secondary;
    case 'attention': return colors.accent;
    default: return colors.textTertiary;
  }
}

function LeanBar({
  label, value, max, colors,
}: { label: string; value: number; max: number; colors: AppColors }) {
  const pct = max > 0 ? value / max : 0;
  return (
    <View style={{ marginBottom: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
        <Text maxFontSizeMultiplier={1.3} style={{ ...typography.body.sizes.xs, color: colors.textSecondary }}>{label}</Text>
        <Text maxFontSizeMultiplier={1.3} style={{ ...typography.body.sizes.xs, color: colors.textTertiary }}>{value}/{max}</Text>
      </View>
      <View style={{ height: 6, backgroundColor: colors.surfaceElevated, borderRadius: 3, overflow: 'hidden' }}>
        <View style={{ width: `${Math.round(pct * 100)}%`, height: 6, backgroundColor: colors.brand, borderRadius: 3 }} />
      </View>
    </View>
  );
}

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

function avg(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  zoneTitle: {
    ...typography.heading.sizes.h2,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  insight: {
    ...typography.body.sizes.sm,
    color: colors.textTertiary,
    fontStyle: 'italic',
    marginTop: spacing.base,
  },

  // P3.1 + P3.2 + P3.3 — Today habits row
  habitsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: spacing.sm,
  },
  habitItem: {
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  habitValue: {
    ...typography.heading.sizes.h3,
    color: colors.textPrimary,
  },
  habitLabel: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
  },
  habitDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },

  // Calendar
  calendarRow: { flexDirection: 'row', justifyContent: 'space-between' },
  calendarDay: { alignItems: 'center', gap: spacing.xs },
  calendarLabel: { ...typography.body.sizes.xs, color: colors.textTertiary, fontWeight: '500' },
  calendarDot: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarDotLogged: { backgroundColor: colors.brandLight },
  calendarDotReturned: { backgroundColor: colors.brand },
  calendarEmpty: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.surfaceMuted },
  consistencyText: {
    ...typography.label.sizes.lg,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.base,
  },

  // Weight
  weightInputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  weightInputText: {
    ...typography.heading.sizes.h3,
    textAlign: 'center',
  },
  weightUnit: { ...typography.body.sizes.md, color: colors.textTertiary },
  healthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.brandLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  healthBadgeText: {
    ...typography.body.sizes.xs,
    color: colors.brand,
    fontWeight: '500',
  },
  weightTrend: { marginTop: spacing.base, gap: spacing.xs },
  weightEntry: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceElevated,
  },
  weightDate: { ...typography.body.sizes.sm, color: colors.textTertiary },
  weightValue: { ...typography.body.sizes.sm, color: colors.textPrimary, fontWeight: '500' },

  // Stability
  stabilityDesc: { ...typography.body.sizes.sm, color: colors.textTertiary, marginBottom: spacing.base },
  stabilityGrid: { gap: spacing.sm },
  stabilityItem: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    padding: spacing.base,
  },
  stabilityRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stabilityLabel: { ...typography.label.sizes.md, color: colors.textPrimary },
  stabilityItemDesc: { ...typography.body.sizes.xs, color: colors.textTertiary, marginTop: 1 },
  scoreDots: { flexDirection: 'row', gap: spacing.xs },
  scoreDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreDotActive: { backgroundColor: colors.brand },
  scoreDotText: { ...typography.body.sizes.sm, color: colors.textTertiary, fontWeight: '600' },
  scoreDotTextActive: { color: colors.textInverse },

  avgRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.base,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceElevated,
  },
  avgLabel: { ...typography.body.sizes.xs, color: colors.textTertiary, fontWeight: '600' },
  avgScores: { ...typography.body.sizes.xs, color: colors.textSecondary, fontWeight: '500' },

  // Cycle
  cycleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  phaseBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  phaseBadgeText: {
    ...typography.label.sizes.md,
  },
  phaseNote: {
    ...typography.body.sizes.sm,
    marginTop: spacing.sm,
    lineHeight: 20,
  },

  // Lean Mass Score
  leanScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    marginBottom: spacing.sm,
  },
  leanScoreRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leanScoreNumber: {
    ...typography.heading.sizes.h2,
    fontWeight: '700',
    lineHeight: 28,
  },
  leanScoreMax: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
  },
  leanScoreInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  leanRatingBadge: {
    ...typography.label.sizes.md,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  leanDescription: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  leanExpandToggle: {
    ...typography.body.sizes.sm,
    color: colors.brand,
    marginTop: spacing.xs,
  },
  leanBreakdown: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceElevated,
  },

  // Progress Photos
  photoBadgeRow: {
    marginBottom: spacing.sm,
  },
  privateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.brandLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  privateBadgeText: {
    ...typography.body.sizes.xs,
    color: colors.brand,
    fontWeight: '500',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginVertical: spacing.sm,
  },
  photoThumb: {
    width: 90,
    height: 90,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xs,
  },
  photoDate: {
    ...typography.label.sizes.sm,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  photoWeight: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: 2,
  },
  photoActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },

  // Identity
  identityTitle: { ...typography.heading.sizes.h3, color: colors.brand },
  identityPrompt: { ...typography.body.sizes.sm, color: colors.textSecondary, marginTop: spacing.md },
  identityExamples: { marginTop: spacing.base, gap: spacing.xs },
  identityExample: { ...typography.body.sizes.sm, color: colors.brandMuted, fontStyle: 'italic' },

  // Weekly Report
  weeklyReportRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  weeklyReportIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  weeklyReportText: { flex: 1 },
  weeklyReportTitle: { ...typography.label.sizes.lg, color: colors.textPrimary },
  weeklyReportDesc: { ...typography.body.sizes.sm, color: colors.textSecondary, marginTop: 2 },
});
