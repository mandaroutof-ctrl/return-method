import { useState, useCallback, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeIn,
  useReducedMotion,
  useSharedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  interpolate,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path, Polygon, Circle as SvgCircle } from 'react-native-svg';
import { router, useFocusEffect } from 'expo-router';
import { spacing, typography, borderRadius, shadows, gradients } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getProfile, getDailyLog, saveDailyLog, getLessonProgress, isPointsExplainerDismissed, dismissPointsExplainer, getEMAResponses, getEMASchedule, getInsights, saveInsights, saveEMAResponse, getLogsForRange, getReturnNoticeShown, setReturnNoticeShown, clearReturnNoticeShown } from '../../src/services/storage';
import { checkGoalStatus } from '../../src/services/goal-tracking';
import { detectReturningUser, calculateStabilitySignal } from '../../src/utils/home-utils';
import type { StabilitySignal } from '../../src/utils/home-utils';
import { trackScreen } from '../../src/services/analytics';
import type { UserProfile, DailyLog, EMAResponse, EMAPromptSlot, PatternInsight, GoalStatus } from '../../src/types';
import { week1Lessons } from '../../src/data/lessons/week1';
import { week2Lessons } from '../../src/data/lessons/week2';
import { week3Lessons } from '../../src/data/lessons/week3';
import { week4Lessons } from '../../src/data/lessons/week4';
import { week5Lessons } from '../../src/data/lessons/week5';
import { week6Lessons } from '../../src/data/lessons/week6';
import { week7Lessons } from '../../src/data/lessons/week7';
import { week8Lessons } from '../../src/data/lessons/week8';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Icon } from '../../src/components/ui/Icon';
import { Skeleton, SkeletonCard } from '../../src/components/ui/Skeleton';
import { ErrorCard } from '../../src/components/ui/ErrorCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { DottedSurface } from '../../src/components/ui/DottedSurface';
import { GradientActionCard } from '../../src/components/ui/GradientActionCard';
import { SpotlightCard } from '../../src/components/ui/SpotlightCard';
import { AnalyticsCard } from '../../src/components/ui/AnalyticsCard';
import { hapticMedium } from '../../src/utils/haptics';
import { getCurrentProfilePrompt, collectDeferredField, getYourWhyText, collectTimingField, getDaysSinceOnboarding } from '../../src/services/progressive-profile';
import { getActiveCaloriesToday } from '../../src/services/health-data';
import { markProfilePromptShown } from '../../src/services/storage';
import type { ProfilePrompt } from '../../src/services/progressive-profile';
import type { MicroLesson } from '../../src/types';
import { getCurrentEMAPrompt, getBaselineDaysRemaining, isBaselineComplete } from '../../src/services/ema';
import { getUnshownInsights, markInsightShown, markInsightAcknowledged, markInsightDismissed } from '../../src/services/insights';
import { EMAPromptCard } from '../../src/components/EMAPromptCard';
import { InsightCard } from '../../src/components/InsightCard';
import { BaselineProgress } from '../../src/components/BaselineProgress';


function PointsRingGlow({
  progress,
  reduced,
  colors,
  children,
}: {
  progress: number;
  reduced: boolean | null;
  colors: AppColors;
  children: React.ReactNode;
}) {
  const glowOpacity = useSharedValue(0);
  const brandColor = colors.brand;

  useEffect(() => {
    if (reduced) return;
    if (progress >= 1) {
      // 100%: single warm pulse then settle
      glowOpacity.value = withSequence(
        withTiming(0.25, { duration: 600 }),
        withTiming(0.1, { duration: 1200 })
      );
    } else if (progress >= 0.5) {
      // 50-99%: subtle 2s cycle pulse
      glowOpacity.value = withRepeat(
        withTiming(0.15, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      );
    }
  }, [progress >= 1, progress >= 0.5, reduced]);

  const glowStyle = useAnimatedStyle(() => ({
    shadowColor: brandColor,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: glowOpacity.value,
    shadowRadius: 16,
    elevation: glowOpacity.value > 0 ? 4 : 0,
  }));

  if (reduced || progress < 0.5) return <>{children}</>;

  return (
    <Animated.View style={glowStyle}>
      {children}
    </Animated.View>
  );
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [todayLog, setTodayLog] = useState<DailyLog | null>(null);
  const [lessonProgress, setLessonProgress] = useState({ completedLessonIds: [] as string[], currentWeek: 1, currentDay: 1 });
  const [showWeeklyCheckIn, setShowWeeklyCheckIn] = useState(false);
  const [showPointsExplainer, setShowPointsExplainer] = useState(false);
  const [profilePrompt, setProfilePrompt] = useState<ProfilePrompt | null>(null);
  const [emaPrompt, setEmaPrompt] = useState<EMAPromptSlot | null>(null);
  const [currentInsight, setCurrentInsight] = useState<PatternInsight | null>(null);
  const [baselineDayNumber, setBaselineDayNumber] = useState(0);
  const [showBaseline, setShowBaseline] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [stabilitySignal, setStabilitySignal] = useState<StabilitySignal | null>(null);
  const [isRhythmExpanded, setIsRhythmExpanded] = useState(false);
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [vegFists, setVegFists] = useState(0);
  const [showTimingPrompt, setShowTimingPrompt] = useState(false);
  const [wakeTimeInput, setWakeTimeInput] = useState('07:00');
  const [firstMealTimeInput, setFirstMealTimeInput] = useState('11:00');
  const [activeCaloriesToday, setActiveCaloriesToday] = useState<number | null>(null);
  const [goalStatus, setGoalStatus] = useState<GoalStatus | null>(null);
  const [showProgramComplete, setShowProgramComplete] = useState(false);
  const [goalTransitionChoice, setGoalTransitionChoice] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];

  useFocusEffect(
    useCallback(() => {
      trackScreen('Home');
      loadData();
    }, [])
  );

  async function loadData() {
    setIsLoading(true);
    setLoadError(false);
    try {
      const [p, log, progress, explainerDismissed] = await Promise.all([
        getProfile(),
        getDailyLog(today),
        getLessonProgress(),
        isPointsExplainerDismissed(),
      ]);
      if (p) setProfile(p);
      if (log) {
        setTodayLog(log);
        setWaterGlasses(log.waterGlasses ?? 0);
        setVegFists(log.vegetableFists ?? 0);
      }
      setLessonProgress(progress);
      setShowPointsExplainer(!explainerDismissed);

      const completedCount = progress.completedLessonIds.length;
      const isDay7 = completedCount > 0 && completedCount % 7 === 0;
      setShowWeeklyCheckIn(isDay7);

      // P1.3 — Returning-user detection (last 30 days of logs)
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];
      const [recentLogs, returnNoticeShown] = await Promise.all([
        getLogsForRange(thirtyDaysAgo, today),
        getReturnNoticeShown(),
      ]);

      const returning = detectReturningUser(recentLogs, p, today);
      // Only show if returning AND notice hasn't been shown yet in this gap
      // Reset the flag if user logged today (they're back)
      const loggedToday = recentLogs.some((l) => l.date === today);
      if (loggedToday) {
        await clearReturnNoticeShown();
        setIsReturning(false);
      } else {
        setIsReturning(returning && !returnNoticeShown);
      }

      // P1.4 — Stability signal (last 7 days)
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];
      const weekLogs = recentLogs.filter((l) => l.date >= sevenDaysAgo);
      setStabilitySignal(calculateStabilitySignal(weekLogs));

      // Progressive profile prompt
      if (p) {
        const hasMeals = !!log && log.meals.length > 0;
        const currentHour = new Date().getHours();
        const prompt = await getCurrentProfilePrompt(p, currentHour, hasMeals);
        setProfilePrompt(prompt);

        // P3.4 — Day 2 timing prompt: show between 6–12 if wakeTime deferred field uncollected
        const wakeDeferredField = (p.deferredFields || []).find((f) => f.field === 'wakeTime');
        const isDay2Plus = getDaysSinceOnboarding(p) >= 2;
        const isMorningHour = currentHour >= 6 && currentHour < 12;
        if (isDay2Plus && isMorningHour && wakeDeferredField && !wakeDeferredField.collected) {
          setShowTimingPrompt(true);
          setWakeTimeInput(p.wakeTime || '07:00');
          setFirstMealTimeInput(p.firstMealTime || '11:00');
        } else {
          setShowTimingPrompt(false);
        }
      }

      // EMA prompt and insights
      if (p) {
        const [emaSchedule, todayEmaResponses, insights] = await Promise.all([
          getEMASchedule(),
          getEMAResponses(today),
          getInsights(),
        ]);

        const currentHour = new Date().getHours();
        const emaSlot = getCurrentEMAPrompt(p, currentHour, todayEmaResponses, emaSchedule || undefined);
        setEmaPrompt(emaSlot);

        const remaining = getBaselineDaysRemaining(p);
        setBaselineDayNumber(21 - remaining);
        setShowBaseline(!isBaselineComplete(p) && remaining < 21);

        const unshown = getUnshownInsights(insights);
        if (unshown.length > 0) {
          setCurrentInsight(unshown[0]);
          const updated = markInsightShown(insights, unshown[0].id);
          await saveInsights(updated);
        } else {
          setCurrentInsight(null);
        }
      }
      // 6B.4 — Active calories from HealthKit / Health Connect (read-only)
      const activeCals = await getActiveCaloriesToday();
      setActiveCaloriesToday(activeCals);

      // 15.3 — Goal-achieved detection
      if (p?.targetWeight) {
        const logsWithWeight = recentLogs.filter((l) => l.weight);
        if (logsWithWeight.length > 0) {
          const latestWeight = logsWithWeight.sort((a, b) => b.date.localeCompare(a.date))[0].weight!;
          setGoalStatus(checkGoalStatus(latestWeight, p.targetWeight));
        }
      }

      // 15.4 — Program completion detection (84 lessons = W12D7)
      const TOTAL_LESSONS = 84;
      if (progress.completedLessonIds.length >= TOTAL_LESSONS) {
        const dismissedRaw = await AsyncStorage.getItem('rm_program_complete_dismissed');
        const dismissedAt = dismissedRaw ? new Date(dismissedRaw) : null;
        const weekAgoDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const shouldShow = !dismissedAt || dismissedAt < weekAgoDate;
        setShowProgramComplete(shouldShow);
      } else {
        setShowProgramComplete(false);
      }
    } catch (e) {
      console.error('Failed to load home data:', e);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }

  const allLessons = [...week1Lessons, ...week2Lessons, ...week3Lessons, ...week4Lessons, ...week5Lessons, ...week6Lessons, ...week7Lessons, ...week8Lessons];
  const todayLesson = allLessons.find(
    (l) => !lessonProgress.completedLessonIds.includes(l.id)
  );

  const pointsUsed = todayLog?.pointsConsumed || 0;
  const pointsBudget = profile?.pointsBudget || 1500;
  const pointsRemaining = pointsBudget - pointsUsed;
  const proteinPalms = todayLog?.proteinPalms || 0;

  const reduced = useReducedMotion();
  const breatheOpacity = useSharedValue(0.3);

  useEffect(() => {
    if (reduced) return;
    breatheOpacity.value = withRepeat(
      withTiming(0.6, { duration: 30000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [reduced]);

  const breatheStyle = useAnimatedStyle(() => ({
    opacity: breatheOpacity.value,
  }));

  // Soft parallax — header shifts at 0.3x scroll speed
  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });
  const parallaxStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(scrollY.value, [0, 200], [0, -60], 'clamp') }],
  }));

  const now = new Date();
  const hour = now.getHours();
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const greeting = profile?.firstName ? `${timeGreeting}, ${profile.firstName}` : timeGreeting;

  // Time-of-day ambient tint (subconscious warmth shift)
  const ambientColor = hour < 10
    ? 'rgba(224, 138, 82, 0.12)'   // Morning: warm cream
    : hour < 16
      ? 'rgba(26, 107, 90, 0.08)'  // Afternoon: cool sage
      : hour < 20
        ? 'rgba(224, 138, 82, 0.1)' // Evening: golden
        : 'rgba(15, 79, 66, 0.15)'; // Night: dim teal

  const isWeb = Platform.OS === 'web';
  const enter = (delay: number) =>
    reduced || isWeb
      ? FadeIn.duration(reduced ? 0 : 300).delay(reduced ? 0 : delay)
      : FadeIn.duration(350)
          .delay(delay)
          .withInitialValues({ opacity: 0, transform: [{ scale: 0.95 }] })
          .springify()
          .damping(18)
          .stiffness(120);

  // "Your Why" display text
  const yourWhyText = profile ? getYourWhyText(profile.yourWhy as string | undefined) : null;

  // Single daily anchor — one clear thing to focus on
  const dailyAnchor = getDailyAnchor(profile, todayLog, todayLesson || null, hour);

  async function handleEMASubmit(data: Omit<EMAResponse, 'id' | 'timestamp'>) {
    const response: EMAResponse = {
      ...data,
      id: 'ema_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      timestamp: new Date().toISOString(),
    };
    await saveEMAResponse(response);
    setEmaPrompt(null);
  }

  async function handleInsightAcknowledge(id: string) {
    const insights = await getInsights();
    const updated = markInsightAcknowledged(insights, id);
    await saveInsights(updated);
  }

  async function handleInsightDismiss(id: string) {
    const insights = await getInsights();
    const updated = markInsightDismissed(insights, id);
    await saveInsights(updated);
    setCurrentInsight(null);
  }

  async function handleSetWater(n: number) {
    setWaterGlasses(n);
    hapticMedium();
    let log = await getDailyLog(today);
    if (!log) {
      log = {
        date: today,
        pointsConsumed: 0,
        proteinPalms: 0,
        vegetableFists: vegFists,
        waterGlasses: n,
        meals: [],
        returnedToStructure: false,
        ateOut: false,
        slipped: false,
      };
    } else {
      log = { ...log, waterGlasses: n };
    }
    setTodayLog(log);
    await saveDailyLog(log);
  }

  async function handleSetVeg(n: number) {
    setVegFists(n);
    hapticMedium();
    let log = await getDailyLog(today);
    if (!log) {
      log = {
        date: today,
        pointsConsumed: 0,
        proteinPalms: 0,
        vegetableFists: n,
        waterGlasses: waterGlasses,
        meals: [],
        returnedToStructure: false,
        ateOut: false,
        slipped: false,
      };
    } else {
      log = { ...log, vegetableFists: n };
    }
    setTodayLog(log);
    await saveDailyLog(log);
  }

  return (
    <View style={styles.container}>
      {/* Dotted background surface */}
      <DottedSurface />

      <Animated.ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      >
        {/* Branded Header with Gradient */}
        <Animated.View entering={enter(0)} style={!reduced && !isWeb ? parallaxStyle : undefined}>
          <View>
          <LinearGradient
            colors={[...gradients.headerBrand, colors.background]}
            locations={[0, 0.35, 0.75, 1]}
            style={styles.headerGradient}
          >
            <SafeAreaView edges={['top']} style={styles.headerSafe}>
              <View style={styles.headerTop}>
                {/* Logo mark */}
                <Svg width={32} height={32} viewBox="0 0 200 200">
                  <Path
                    d="M 100 25 A 75 75 0 1 1 25 100"
                    fill="none"
                    stroke="rgba(255,255,255,0.9)"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <Polygon points="25,78 25,122 46,100" fill="rgba(255,255,255,0.9)" />
                  <SvgCircle cx="100" cy="25" r="8" fill="#E08A52" />
                </Svg>
                <Text maxFontSizeMultiplier={1.3} style={styles.headerDate}>
                  {new Date().toLocaleDateString('en-GB', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
                </Text>
                <Pressable onPress={() => router.push('/settings')} hitSlop={8} accessibilityRole="button" accessibilityLabel="Open settings">
                  <Icon name="settings" size={20} color="rgba(255,255,255,0.8)" />
                </Pressable>
              </View>
              <Text maxFontSizeMultiplier={1.3} style={styles.greeting} accessibilityRole="header">{greeting}</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.mantra}>Return at the next meal.</Text>
              {yourWhyText && (
                <Text maxFontSizeMultiplier={1.3} style={styles.yourWhy}>
                  You{'\u2019'}re here because {yourWhyText}.
                </Text>
              )}
            </SafeAreaView>
          </LinearGradient>
          {/* Breathing ambient overlay — subconscious time-of-day tint */}
          {!reduced && !isWeb && (
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: ambientColor, borderRadius: 0 },
                breatheStyle,
              ]}
              pointerEvents="none"
            />
          )}
          </View>
        </Animated.View>

        <View style={styles.content}>
          {/* Loading skeleton */}
          {isLoading && (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <View style={{ gap: spacing.sm }}>
                <Skeleton height={120} radius="lg" />
              </View>
              <SkeletonCard />
            </>
          )}

          {/* Error state */}
          {!isLoading && loadError && (
            <ErrorCard
              message="Could not load your data. Check your connection and try again."
              onRetry={loadData}
            />
          )}

          {/* P1.3 — Returning-user re-entry card (warm, shame-free) */}
          {!isLoading && !loadError && isReturning && (
            <Animated.View entering={enter(70)}>
              <SpotlightCard accessibilityLabel="Welcome back re-entry card">
                <View style={styles.returnHeader}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.returnTitle}>Welcome back.</Text>
                  <Pressable
                    onPress={async () => {
                      await setReturnNoticeShown();
                      setIsReturning(false);
                    }}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Dismiss welcome back card"
                  >
                    <Icon name="close" size={16} color={colors.brandMuted} />
                  </Pressable>
                </View>
                <Text maxFontSizeMultiplier={1.3} style={styles.returnBody}>
                  There is no catching up. The method starts at the next meal.
                </Text>
                <Pressable
                  style={styles.returnAction}
                  onPress={async () => {
                    await setReturnNoticeShown();
                    setIsReturning(false);
                    router.push('/eat/meal-logger');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Log first meal"
                >
                  <Text maxFontSizeMultiplier={1.3} style={styles.returnActionText}>Log first meal</Text>
                  <Icon name="chevronRight" size={16} color={colors.brand} />
                </Pressable>
              </SpotlightCard>
            </Animated.View>
          )}

          {/* Daily Anchor — one thing to focus on */}
          {!isLoading && !loadError && dailyAnchor && (
            <Animated.View entering={enter(80)}>
              <SpotlightCard
                onPress={dailyAnchor.action ? () => router.push(dailyAnchor.action!.route as any) : undefined}
                accessibilityLabel={dailyAnchor.message}
              >
                <Text maxFontSizeMultiplier={1.3} style={styles.anchorText}>
                  {dailyAnchor.message}
                </Text>
                {dailyAnchor.action && (
                  <View style={styles.anchorAction}>
                    <Text maxFontSizeMultiplier={1.3} style={styles.anchorActionText}>{dailyAnchor.action.label}</Text>
                    <Icon name="chevronRight" size={16} color={colors.brand} />
                  </View>
                )}
              </SpotlightCard>
            </Animated.View>
          )}

          {/* P1.1 — Single highest-priority secondary card (weeklyCheckIn > emaPrompt > insight > profilePrompt > baselineProgress) */}
          {!isLoading && !loadError && (() => {
            if (showWeeklyCheckIn) {
              return (
                <Animated.View entering={enter(100)} key="weeklyCheckIn">
                  <Card variant="accent" onPress={() => router.push('/(tabs)/progress')} accessibilityLabel="Weekly check-in, go to Progress">
                    <Badge label="WEEKLY CHECK-IN" variant="accent" />
                    <Text maxFontSizeMultiplier={1.3} style={styles.checkInText}>
                      You have completed a week. Take a moment to check in with yourself.
                    </Text>
                    <View style={styles.checkInAction}>
                      <Text maxFontSizeMultiplier={1.3} style={styles.checkInActionText}>Go to Progress</Text>
                      <Icon name="chevronRight" size={16} color={colors.accent} />
                    </View>
                  </Card>
                </Animated.View>
              );
            }
            if (emaPrompt) {
              return (
                <Animated.View entering={enter(100)} key="emaPrompt">
                  <EMAPromptCard
                    onSubmit={handleEMASubmit}
                    onDismiss={() => setEmaPrompt(null)}
                  />
                </Animated.View>
              );
            }
            if (currentInsight) {
              return (
                <Animated.View entering={enter(100)} key="insight">
                  <InsightCard
                    insight={currentInsight}
                    onAcknowledge={handleInsightAcknowledge}
                    onDismiss={handleInsightDismiss}
                  />
                </Animated.View>
              );
            }
            if (profilePrompt) {
              return (
                <Animated.View entering={enter(100)} key="profilePrompt">
                  <ProfilePromptCard
                    prompt={profilePrompt}
                    onSelect={async (value) => {
                      await collectDeferredField(profilePrompt.field, value);
                      await markProfilePromptShown(profilePrompt.field as string);
                      setProfilePrompt(null);
                      loadData();
                    }}
                    onSkip={async () => {
                      await markProfilePromptShown(profilePrompt.field as string);
                      setProfilePrompt(null);
                    }}
                  />
                </Animated.View>
              );
            }
            if (showTimingPrompt) {
              return (
                <Animated.View entering={enter(100)} key="timingPrompt">
                  <TimingPromptCard
                    wakeTime={wakeTimeInput}
                    firstMealTime={firstMealTimeInput}
                    onChangeWakeTime={setWakeTimeInput}
                    onChangeFirstMealTime={setFirstMealTimeInput}
                    onSave={async () => {
                      if (!isValidTime(wakeTimeInput) || !isValidTime(firstMealTimeInput)) return;
                      await collectTimingField(wakeTimeInput, firstMealTimeInput);
                      setShowTimingPrompt(false);
                      loadData();
                    }}
                    onDismiss={async () => {
                      await markProfilePromptShown('wakeTime');
                      setShowTimingPrompt(false);
                    }}
                    colors={colors}
                    styles={styles}
                  />
                </Animated.View>
              );
            }
            if (showBaseline) {
              return (
                <Animated.View entering={enter(100)} key="baseline">
                  <BaselineProgress currentDay={baselineDayNumber} />
                </Animated.View>
              );
            }
            return null;
          })()}

          {/* Main content — hidden while loading or on error */}
          {!isLoading && !loadError && <>

          {/* Analytics Card — Unified calorie + protein dashboard */}
          <Animated.View entering={enter(160)}>
            <PointsRingGlow progress={pointsUsed / pointsBudget} reduced={reduced} colors={colors}>
              <AnalyticsCard
                pointsRemaining={pointsRemaining}
                pointsUsed={pointsUsed}
                pointsBudget={pointsBudget}
                proteinPalms={proteinPalms}
              />
            </PointsRingGlow>
          </Animated.View>

          {/* Points Explainer — dismissable */}
          {showPointsExplainer && (
            <Animated.View entering={enter(200)}>
              <Card variant="default" style={styles.pointsExplainerCard}>
                <View style={styles.pointsExplainerHeader}>
                  <View style={styles.pointsExplainerTitleRow}>
                    <Icon name="info" size={16} color={colors.brand} />
                    <Text maxFontSizeMultiplier={1.3} style={styles.pointsExplainerLabel}>HOW POINTS WORK</Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      setShowPointsExplainer(false);
                      dismissPointsExplainer();
                    }}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Dismiss points explanation"
                  >
                    <Icon name="close" size={16} color={colors.textTertiary} />
                  </Pressable>
                </View>
                <Text maxFontSizeMultiplier={1.3} style={styles.pointsExplainerText}>
                  1 calorie = 1 point. Your daily budget of{' '}
                  <Text style={{ fontWeight: '600', color: colors.brand }}>{pointsBudget} points</Text>{' '}
                  is calculated from your body and activity level.
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={[styles.pointsExplainerText, { marginTop: spacing.xs }]}>
                  Non-starchy vegetables are free — eat as many as you like without counting.
                </Text>
              </Card>
            </Animated.View>
          )}

          {/* P3.1 + P3.2 — Water + Veg quick-log row */}
          <Animated.View entering={enter(215)}>
            <Card variant="default" style={styles.habitTrackCard}>
              <HabitTrackRow
                waterGlasses={waterGlasses}
                vegFists={vegFists}
                activeCaloriesToday={activeCaloriesToday}
                onSetWater={handleSetWater}
                onSetVeg={handleSetVeg}
                colors={colors}
              />
            </Card>
          </Animated.View>

          {/* Empty state — no meals logged today */}
          {!todayLog?.meals?.length && profile && !isReturning && (
            <Animated.View entering={enter(220)}>
              <EmptyState
                icon="plate"
                title="Your day starts here."
                description="Log your first meal when you're ready."
                actionLabel="Log a meal"
                onAction={() => router.push('/eat/meal-logger')}
              />
            </Animated.View>
          )}

          {/* P1.4 — Stability Signal Badge (between analytics and rhythm) */}
          {stabilitySignal && (
            <Animated.View entering={enter(220)}>
              <StabilitySignalBadge signal={stabilitySignal} colors={colors} styles={styles} />
            </Animated.View>
          )}

          {/* Zone 5 — Rhythm Timeline (collapsible, collapsed by default) */}
          <Animated.View entering={enter(240)}>
            <Card variant="elevated">
              <Pressable
                onPress={() => setIsRhythmExpanded((v) => !v)}
                style={styles.rhythmHeader}
                accessibilityRole="button"
                accessibilityLabel={isRhythmExpanded ? 'Collapse your rhythm' : 'Expand your rhythm'}
              >
                <Icon name="clock" size={18} color={colors.brand} />
                <Text maxFontSizeMultiplier={1.3} style={[styles.sectionLabel, { flex: 1 }]}>YOUR RHYTHM</Text>
                <Icon
                  name={isRhythmExpanded ? 'chevronUp' : 'chevronDown'}
                  size={16}
                  color={colors.textTertiary}
                />
              </Pressable>
              {isRhythmExpanded && (
                <View style={styles.timeline}>
                  {(() => {
                    const toMins = (hhmm: string): number => {
                      const [h, m] = hhmm.split(':').map(Number);
                      return h * 60 + m;
                    };
                    const firstMealHour = parseInt((profile?.firstMealTime || '11:00').split(':')[0], 10);
                    const dinnerHour = parseInt((profile?.dinnerCutoffTime || '20:00').split(':')[0], 10);
                    const activeBlock = hour < firstMealHour ? 'morning' : hour < dinnerHour ? 'meal' : 'dinner';
                    const wakeMins = toMins(profile?.wakeTime || '07:00');
                    const firstMealMins = toMins(profile?.firstMealTime || '11:00');
                    const dinnerMins = toMins(profile?.dinnerCutoffTime || '20:00');
                    const sleepMins = toMins(profile?.sleepTime || '23:00');
                    const morningDuration = Math.max(firstMealMins - wakeMins, 30);
                    const eatingDuration = Math.max(dinnerMins - firstMealMins, 30);
                    const eveningDuration = Math.max(sleepMins - dinnerMins, 30);
                    return (
                      <>
                        <TimeBlock
                          label="Morning"
                          time={`Until ${profile?.firstMealTime || '11:00'}`}
                          detail="Water, coffee, tea"
                          active={activeBlock === 'morning'}
                          past={false}
                          reduced={reduced}
                          flex={morningDuration}
                          colors={colors}
                        />
                        <TimeBlock
                          label="First Meal"
                          time={profile?.firstMealTime || '11:00'}
                          detail="Protein first"
                          active={activeBlock === 'meal'}
                          past={activeBlock === 'dinner'}
                          reduced={reduced}
                          flex={eatingDuration}
                          colors={colors}
                        />
                        <TimeBlock
                          label="Dinner"
                          time="Flexible"
                          detail={`By ${profile?.dinnerCutoffTime || '20:00'}`}
                          active={activeBlock === 'dinner'}
                          past={false}
                          reduced={reduced}
                          flex={eveningDuration}
                          colors={colors}
                        />
                      </>
                    );
                  })()}
                </View>
              )}
            </Card>
          </Animated.View>

          {/* Zone 4 — Today's Lesson (with "Try This Today" inline) */}
          {todayLesson && (
            <Animated.View entering={enter(320)}>
              <SpotlightCard
                onPress={() => router.push(`/learn/lessons/${todayLesson.id}`)}
                accessibilityLabel={`Today's lesson: ${todayLesson.title}`}
              >
                <View style={styles.lessonInner}>
                  <View style={styles.lessonContent}>
                    <Badge label="TODAY'S LESSON" variant="brand" />
                    <Text maxFontSizeMultiplier={1.3} style={styles.lessonTitle}>{todayLesson.title}</Text>
                    <Text maxFontSizeMultiplier={1.3} style={styles.lessonTime}>
                      {Math.ceil(todayLesson.readTimeSeconds / 60)} min read
                    </Text>
                  </View>
                  <View style={styles.lessonIcon}>
                    <Icon name="play" size={28} color={colors.brand} />
                  </View>
                </View>
                {todayLesson.tryThisToday && (
                  <View style={styles.tryThisInline}>
                    <Icon name="star" size={14} color={colors.accent} />
                    <Text maxFontSizeMultiplier={1.3} style={styles.tryThisInlineText}>
                      {todayLesson.tryThisToday}
                    </Text>
                  </View>
                )}
              </SpotlightCard>
            </Animated.View>
          )}

          {/* 15.3 — Goal-Achieved Card */}
          {goalStatus?.withinRange && !goalTransitionChoice && (
            <Animated.View entering={enter(390)}>
              <Card variant="brand" accessibilityLabel="Goal achieved card">
                <View style={styles.goalCardHeader}>
                  <Badge label="MILESTONE" variant="brand" />
                  <Pressable
                    onPress={() => setGoalStatus(null)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Dismiss goal card"
                  >
                    <Icon name="close" size={16} color={colors.brandMuted} />
                  </Pressable>
                </View>
                <Text maxFontSizeMultiplier={1.3} style={styles.goalTitle}>
                  {goalStatus.achieved
                    ? "You've reached your target weight."
                    : "You're within 1kg of your target. Amazing."}
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.goalSubtitle}>
                  What would you like to do next?
                </Text>
                <View style={styles.goalOptions}>
                  <Pressable
                    style={styles.goalOption}
                    onPress={() => { setGoalTransitionChoice('new_target'); router.push('/(tabs)/progress'); }}
                    accessibilityRole="button"
                    accessibilityLabel="Set a new target"
                  >
                    <Icon name="target" size={16} color={colors.brand} />
                    <Text maxFontSizeMultiplier={1.3} style={styles.goalOptionText}>Set a new target</Text>
                    <Icon name="chevronRight" size={14} color={colors.brandMuted} />
                  </Pressable>
                  <Pressable
                    style={styles.goalOption}
                    onPress={() => { setGoalTransitionChoice('maintenance'); router.push('/(tabs)/learn'); }}
                    accessibilityRole="button"
                    accessibilityLabel="Enter maintenance rhythm"
                  >
                    <Icon name="trending" size={16} color={colors.brand} />
                    <Text maxFontSizeMultiplier={1.3} style={styles.goalOptionText}>Enter maintenance rhythm</Text>
                    <Icon name="chevronRight" size={14} color={colors.brandMuted} />
                  </Pressable>
                  <Pressable
                    style={styles.goalOption}
                    onPress={() => { setGoalTransitionChoice('body_composition'); router.push('/(tabs)/coach'); }}
                    accessibilityRole="button"
                    accessibilityLabel="Focus on body composition"
                  >
                    <Icon name="activity" size={16} color={colors.brand} />
                    <Text maxFontSizeMultiplier={1.3} style={styles.goalOptionText}>Focus on body composition</Text>
                    <Icon name="chevronRight" size={14} color={colors.brandMuted} />
                  </Pressable>
                </View>
              </Card>
            </Animated.View>
          )}

          {/* 15.4 — Program Completion Card */}
          {showProgramComplete && (
            <Animated.View entering={enter(395)}>
              <Card variant="elevated" accessibilityLabel="Program completion card">
                <View style={styles.goalCardHeader}>
                  <Badge label="12-WEEK PROGRAM" variant="accent" />
                  <Pressable
                    onPress={async () => {
                      await AsyncStorage.setItem('rm_program_complete_dismissed', new Date().toISOString());
                      setShowProgramComplete(false);
                    }}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Dismiss program completion card"
                  >
                    <Icon name="close" size={16} color={colors.textTertiary} />
                  </Pressable>
                </View>
                <Text maxFontSizeMultiplier={1.3} style={styles.goalTitle}>
                  You've completed the 12-week program.
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={[styles.goalSubtitle, { marginBottom: spacing.base }]}>
                  This isn't an ending — it's a shift.
                </Text>
                <View style={styles.goalOptions}>
                  <Pressable
                    style={styles.goalOption}
                    onPress={() => router.push('/(tabs)/learn')}
                    accessibilityRole="button"
                    accessibilityLabel="Revisit favourite lessons"
                  >
                    <Icon name="book" size={16} color={colors.accent} />
                    <Text maxFontSizeMultiplier={1.3} style={[styles.goalOptionText, { color: colors.accent }]}>Revisit favourite lessons</Text>
                    <Icon name="chevronRight" size={14} color={colors.accent} />
                  </Pressable>
                  <Pressable
                    style={styles.goalOption}
                    onPress={() => router.push('/(tabs)/learn')}
                    accessibilityRole="button"
                    accessibilityLabel="Enter maintenance rhythm"
                  >
                    <Icon name="trending" size={16} color={colors.accent} />
                    <Text maxFontSizeMultiplier={1.3} style={[styles.goalOptionText, { color: colors.accent }]}>Enter maintenance rhythm</Text>
                    <Icon name="chevronRight" size={14} color={colors.accent} />
                  </Pressable>
                  <Pressable
                    style={styles.goalOption}
                    onPress={() => router.push('/(tabs)/coach')}
                    accessibilityRole="button"
                    accessibilityLabel="Explore community"
                  >
                    <Icon name="heart" size={16} color={colors.accent} />
                    <Text maxFontSizeMultiplier={1.3} style={[styles.goalOptionText, { color: colors.accent }]}>Explore community</Text>
                    <Icon name="chevronRight" size={14} color={colors.accent} />
                  </Pressable>
                </View>
              </Card>
            </Animated.View>
          )}

          {/* Quick Actions — Gradient Cards with shimmer + staggered entry */}
          <View style={styles.quickActions}>
            <GradientActionCard
              label="Log Meal"
              icon="log"
              gradientColors={[...gradients.brandCard]}
              glowColor={colors.brand}
              onPress={() => router.push('/eat/meal-logger')}
              enterDelay={400}
            />
            <GradientActionCard
              label="Build Plate"
              icon="plate"
              gradientColors={[...gradients.secondaryDeep]}
              glowColor={colors.secondary}
              onPress={() => router.push('/eat/plate-builder')}
              enterDelay={500}
            />
            <GradientActionCard
              label="I Slipped"
              icon="return"
              gradientColors={[...gradients.warmDeep]}
              glowColor={colors.accent}
              onPress={() => { hapticMedium(); router.push('/learn/flows/flow_slipped'); }}
              enterDelay={600}
            />
          </View>


          {/* Empty state — all lessons complete, no meals logged yet today */}
          {!todayLesson && !todayLog?.meals?.length && profile && (
            <Animated.View entering={enter(500)}>
              <EmptyState
                icon="star"
                title="You've finished all 56 lessons"
                description="Week 9–12 content is on the way. Keep returning at the next meal."
                actionLabel="Log today's meal"
                onAction={() => router.push('/eat/meal-logger')}
              />
            </Animated.View>
          )}

          </>}
        </View>
      </Animated.ScrollView>
    </View>
  );
}

// ─── P3.1 + P3.2: Habit Track Row ───────────────────────

function HabitTrackRow({
  waterGlasses,
  vegFists,
  activeCaloriesToday,
  onSetWater,
  onSetVeg,
  colors,
}: {
  waterGlasses: number;
  vegFists: number;
  activeCaloriesToday: number | null;
  onSetWater: (n: number) => void;
  onSetVeg: (n: number) => void;
  colors: AppColors;
}) {
  return (
    <View>
      {/* Water row */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <Icon name="droplet" size={16} color={colors.brand} />
        <Text maxFontSizeMultiplier={1.3} style={{ fontSize: 13, color: colors.textSecondary, flex: 1 }}>
          Water
        </Text>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {Array.from({ length: 8 }, (_, i) => (
            <Pressable
              key={i}
              onPress={() => onSetWater(i + 1)}
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Log ${i + 1} glass${i > 0 ? 'es' : ''} of water`}
            >
              <Icon
                name="droplet"
                size={18}
                color={i < waterGlasses ? colors.brand : colors.border}
              />
            </Pressable>
          ))}
        </View>
      </View>

      {/* Veg row */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: activeCaloriesToday !== null ? 12 : 0 }}>
        <Icon name="fist" size={16} color={colors.accent} />
        <Text maxFontSizeMultiplier={1.3} style={{ fontSize: 13, color: colors.textSecondary, flex: 1 }}>
          Veg
        </Text>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {Array.from({ length: 6 }, (_, i) => (
            <Pressable
              key={i}
              onPress={() => onSetVeg(i + 1)}
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Log ${i + 1} fist${i > 0 ? 's' : ''} of vegetables`}
            >
              <Icon
                name="fist"
                size={18}
                color={i < vegFists ? colors.accent : colors.border}
              />
            </Pressable>
          ))}
        </View>
      </View>

      {/* Active calories row — read-only from HealthKit/Health Connect */}
      {activeCaloriesToday !== null && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="flame" size={16} color={colors.accent} />
          <Text maxFontSizeMultiplier={1.3} style={{ fontSize: 13, color: colors.textSecondary, flex: 1 }}>
            Active
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={{ fontSize: 13, fontWeight: '600', color: colors.accent }}>
            {activeCaloriesToday.toLocaleString('en-GB')} kcal
          </Text>
        </View>
      )}
    </View>
  );
}

// ─── P1.4: Stability Signal Badge ───────────────────────

function StabilitySignalBadge({
  signal,
  colors,
  styles,
}: {
  signal: StabilitySignal;
  colors: AppColors;
  styles: ReturnType<typeof createStyles>;
}) {
  const dotColor =
    signal.level === 'stable'
      ? colors.brand
      : signal.level === 'settling'
        ? colors.accent
        : colors.textTertiary;

  return (
    <View style={styles.stabilityBadge} accessibilityLabel={`Weekly stability: ${signal.label}`}>
      <View style={[styles.stabilityDot, { backgroundColor: dotColor }]} />
      <Text maxFontSizeMultiplier={1.3} style={styles.stabilityLabel}>{signal.label}</Text>
    </View>
  );
}

// ─── Daily Anchor Logic ─────────────────────────────────

function getDailyAnchor(
  profile: UserProfile | null,
  todayLog: DailyLog | null,
  todayLesson: MicroLesson | null,
  currentHour: number
): { message: string; action?: { label: string; route: string } } | null {
  if (!profile) return null;

  const firstMealHour = parseInt(profile.firstMealTime.split(':')[0], 10);

  // Slipped today — highest priority
  if (todayLog?.slipped) {
    return { message: 'Return at the next meal. That\u2019s all.' };
  }

  // Morning before first meal
  if (currentHour < firstMealHour) {
    return { message: `Your rhythm starts at ${profile.firstMealTime}` };
  }

  // Has a lesson to do
  if (todayLesson) {
    return {
      message: `Today\u2019s lesson: ${todayLesson.title}`,
      action: { label: 'Start lesson', route: `/learn/lessons/${todayLesson.id}` },
    };
  }

  // Everything done
  if (todayLog && todayLog.meals.length > 0) {
    return { message: 'You showed up today. That\u2019s the method.' };
  }

  // Default
  return {
    message: `Your one thing today: eat at ${profile.firstMealTime}`,
    action: { label: 'Log Meal', route: '/eat/meal-logger' },
  };
}

// ─── Profile Prompt Card ────────────────────────────────

function ProfilePromptCard({
  prompt,
  onSelect,
  onSkip,
}: {
  prompt: ProfilePrompt;
  onSelect: (value: string) => void;
  onSkip: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <Card variant="brand">
      <Text maxFontSizeMultiplier={1.3} style={styles.promptTitle}>{prompt.title}</Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.promptSubtitle}>{prompt.subtitle}</Text>
      <View style={styles.promptOptions}>
        {prompt.options.map((opt) => (
          <Pressable
            key={opt.value}
            style={styles.promptOption}
            onPress={() => onSelect(opt.value)}
            accessibilityRole="button"
            accessibilityLabel={opt.label}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.promptOptionText}>{opt.label}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable onPress={onSkip} style={styles.promptSkip} accessibilityRole="button" accessibilityLabel="Skip this question">
        <Text maxFontSizeMultiplier={1.3} style={styles.promptSkipText}>Not now</Text>
      </Pressable>
    </Card>
  );
}

// ─── P3.4: HH:MM Validation ─────────────────────────────

function isValidTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

// ─── P3.4: Timing Prompt Card ────────────────────────────

function TimingPromptCard({
  wakeTime,
  firstMealTime,
  onChangeWakeTime,
  onChangeFirstMealTime,
  onSave,
  onDismiss,
  colors,
  styles,
}: {
  wakeTime: string;
  firstMealTime: string;
  onChangeWakeTime: (v: string) => void;
  onChangeFirstMealTime: (v: string) => void;
  onSave: () => void;
  onDismiss: () => void;
  colors: AppColors;
  styles: ReturnType<typeof createStyles>;
}) {
  const wakeError = wakeTime.length > 0 && !isValidTime(wakeTime);
  const mealError = firstMealTime.length > 0 && !isValidTime(firstMealTime);
  const canSave = isValidTime(wakeTime) && isValidTime(firstMealTime);

  return (
    <Card variant="brand">
      <View style={styles.timingHeader}>
        <Text maxFontSizeMultiplier={1.3} style={styles.promptTitle}>Refine your meal times</Text>
        <Pressable
          onPress={onDismiss}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Dismiss timing prompt"
        >
          <Icon name="close" size={16} color={colors.brandMuted} />
        </Pressable>
      </View>
      <Text maxFontSizeMultiplier={1.3} style={styles.promptSubtitle}>
        Helps us show your rhythm more accurately.
      </Text>
      <View style={styles.timingInputRow}>
        <View style={styles.timingInputGroup}>
          <Text maxFontSizeMultiplier={1.3} style={styles.timingInputLabel}>Wake time</Text>
          <TextInput
            style={[styles.timingInput, wakeError && styles.timingInputError]}
            value={wakeTime}
            onChangeText={onChangeWakeTime}
            placeholder="07:00"
            placeholderTextColor={colors.textTertiary}
            keyboardType="numbers-and-punctuation"
            maxLength={5}
            accessibilityLabel="Wake time"
          />
          {wakeError && (
            <Text maxFontSizeMultiplier={1.3} style={styles.timingInputHint}>Use HH:MM</Text>
          )}
        </View>
        <View style={styles.timingInputGroup}>
          <Text maxFontSizeMultiplier={1.3} style={styles.timingInputLabel}>First meal</Text>
          <TextInput
            style={[styles.timingInput, mealError && styles.timingInputError]}
            value={firstMealTime}
            onChangeText={onChangeFirstMealTime}
            placeholder="11:00"
            placeholderTextColor={colors.textTertiary}
            keyboardType="numbers-and-punctuation"
            maxLength={5}
            accessibilityLabel="First meal time"
          />
          {mealError && (
            <Text maxFontSizeMultiplier={1.3} style={styles.timingInputHint}>Use HH:MM</Text>
          )}
        </View>
      </View>
      <Pressable
        onPress={onSave}
        disabled={!canSave}
        style={[styles.timingSaveButton, !canSave && styles.timingSaveButtonDisabled]}
        accessibilityRole="button"
        accessibilityLabel="Save timing"
      >
        <Text maxFontSizeMultiplier={1.3} style={[styles.timingSaveText, !canSave && styles.timingSaveTextDisabled]}>
          Save
        </Text>
      </Pressable>
    </Card>
  );
}

function TimeBlock({
  label,
  time,
  detail,
  active,
  past,
  reduced,
  flex: flexProp,
  colors,
}: {
  label: string;
  time: string;
  detail: string;
  active: boolean;
  past: boolean;
  reduced: boolean | null;
  flex?: number;
  colors: AppColors;
}) {
  const blockStyles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View
      style={[
        blockStyles.timeBlock,
        flexProp !== undefined && { flex: flexProp },
        active && blockStyles.timeBlockActive,
        active && !reduced && shadows.glow,
        active && !reduced && { transform: [{ scale: 1.02 }] },
        past && blockStyles.timeBlockPast,
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[blockStyles.timeLabel, active && blockStyles.timeLabelActive]}>
        {label}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={[blockStyles.timeValue, active && blockStyles.timeValueActive]}>
        {time}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={blockStyles.timeDetail}>{detail}</Text>
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingBottom: spacing['5xl'] + 84 },

    // Branded header
    headerGradient: {
      paddingBottom: spacing['2xl'],
    },
    headerSafe: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
    },
    headerTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.lg,
    },
    headerDate: {
      ...typography.body.sizes.sm,
      color: 'rgba(255, 255, 255, 0.7)',
    },
    greeting: {
      ...typography.heading.sizes.h1,
      color: '#FFFFFF',
      marginBottom: spacing.xs,
    },
    mantra: {
      ...typography.body.sizes.md,
      color: 'rgba(255, 255, 255, 0.65)',
      fontStyle: 'italic',
    },

    // Your Why
    yourWhy: {
      ...typography.body.sizes.md,
      color: 'rgba(255, 255, 255, 0.55)',
      fontStyle: 'italic',
      marginTop: spacing.sm,
    },

    // Content below header
    content: {
      paddingHorizontal: spacing.lg,
      gap: spacing.md,
      marginTop: -spacing.sm,
    },

    // Daily anchor
    anchorText: {
      ...typography.heading.sizes.h2,
      color: colors.brand,
      textAlign: 'center',
    },
    anchorAction: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      marginTop: spacing.md,
    },
    anchorActionText: {
      ...typography.label.sizes.md,
      color: colors.brand,
    },

    // Profile prompt
    promptTitle: {
      ...typography.heading.sizes.h3,
      color: colors.textPrimary,
    },
    promptSubtitle: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
      marginTop: spacing.xs,
    },
    promptOptions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      marginTop: spacing.md,
    },
    promptOption: {
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.sm,
      borderRadius: borderRadius.full,
      borderWidth: 1,
      borderColor: colors.brand,
      backgroundColor: colors.brandLight,
    },
    promptOptionText: {
      ...typography.body.sizes.sm,
      color: colors.brand,
      fontWeight: '600',
    },
    promptSkip: {
      alignSelf: 'center',
      marginTop: spacing.md,
      padding: spacing.xs,
    },
    promptSkipText: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
    },

    // Rhythm
    rhythmHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
    sectionLabel: {
      ...typography.label.sizes.sm,
      color: colors.textTertiary,
    },
    timeline: { flexDirection: 'row', alignItems: 'stretch', borderTopWidth: 1, borderTopColor: colors.border },
    timeBlock: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: spacing.md,
      borderRadius: borderRadius.md,
    },
    timeBlockActive: { backgroundColor: colors.brandSubtle },
    timeBlockPast: { opacity: 0.5 },
    timeLabel: { ...typography.body.sizes.xs, color: colors.textTertiary, fontWeight: '500' },
    timeLabelActive: { color: colors.brand },
    timeValue: { ...typography.label.sizes.md, color: colors.textPrimary, marginTop: 3 },
    timeValueActive: { color: colors.brand },
    timeDetail: { ...typography.body.sizes.xs, color: colors.textTertiary, marginTop: 2 },
    timelineConnector: {
      width: 20,
      height: 2,
      backgroundColor: colors.surfaceMuted,
      borderRadius: 1,
    },
    timelineConnectorPast: { backgroundColor: colors.brandSubtle },

    // Lesson card (SpotlightCard content)
    lessonInner: { flexDirection: 'row', alignItems: 'center' },
    lessonContent: { flex: 1, gap: spacing.xs },
    lessonTitle: { ...typography.heading.sizes.h3, color: colors.brand },
    lessonTime: { ...typography.body.sizes.sm, color: colors.brandMuted },
    lessonIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.brandSubtle,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: spacing.base,
    },

    // Quick actions
    quickActions: { flexDirection: 'row', gap: spacing.md },

    // Weekly check-in
    checkInText: { ...typography.body.sizes.md, color: colors.textPrimary, marginTop: spacing.sm, lineHeight: 22 },
    checkInAction: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.md },
    checkInActionText: { ...typography.label.sizes.md, color: colors.accent },

    // Points explainer
    pointsExplainerCard: { borderLeftWidth: 3, borderLeftColor: colors.brand },
    pointsExplainerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm },
    pointsExplainerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    pointsExplainerLabel: { ...typography.label.sizes.sm, color: colors.brand },
    pointsExplainerText: { ...typography.body.sizes.md, color: colors.textPrimary, lineHeight: 22 },

    // Try this today (inline inside lesson card)
    tryThisInline: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.sm,
      marginTop: spacing.md,
      paddingTop: spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.brandSubtle,
    },
    tryThisInlineText: { ...typography.body.sizes.sm, color: colors.textSecondary, flex: 1, lineHeight: 20 },

    // 15.3/15.4 — Goal-achieved + program completion cards
    goalCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    goalTitle: {
      ...typography.heading.sizes.h3,
      color: colors.textPrimary,
      marginBottom: spacing.xs,
    },
    goalSubtitle: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
    },
    goalOptions: {
      marginTop: spacing.base,
      gap: spacing.xs,
    },
    goalOption: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingVertical: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.surfaceElevated,
    },
    goalOptionText: {
      ...typography.body.sizes.sm,
      color: colors.brand,
      flex: 1,
    },

    // P1.3 — Return notice card
    returnHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
    returnTitle: { ...typography.heading.sizes.h3, color: colors.brand },
    returnBody: { ...typography.body.sizes.md, color: colors.textPrimary, lineHeight: 22 },
    returnAction: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      marginTop: spacing.md,
      alignSelf: 'flex-start',
    },
    returnActionText: { ...typography.label.sizes.md, color: colors.brand },

    // P3.1 + P3.2 — Habit track card
    habitTrackCard: {
      paddingVertical: spacing.sm,
    },

    // P1.4 — Stability signal badge
    stabilityBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.sm,
    },
    stabilityDot: { width: 8, height: 8, borderRadius: 4 },
    stabilityLabel: { ...typography.body.sizes.sm, color: colors.textSecondary },

    // P3.4 — Timing prompt card
    timingHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.xs,
    },
    timingInputRow: {
      flexDirection: 'row',
      gap: spacing.md,
      marginTop: spacing.md,
    },
    timingInputGroup: { flex: 1 },
    timingInputLabel: {
      ...typography.label.sizes.sm,
      color: colors.brandMuted,
      marginBottom: spacing.xs,
    },
    timingInput: {
      borderWidth: 1,
      borderColor: colors.brandSubtle,
      borderRadius: borderRadius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      backgroundColor: colors.surface,
    },
    timingInputError: { borderColor: colors.accent },
    timingInputHint: {
      ...typography.body.sizes.xs,
      color: colors.accent,
      marginTop: 4,
    },
    timingSaveButton: {
      marginTop: spacing.md,
      alignSelf: 'flex-end',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: borderRadius.md,
      backgroundColor: colors.brand,
    },
    timingSaveButtonDisabled: { backgroundColor: colors.surfaceMuted },
    timingSaveText: {
      ...typography.label.sizes.md,
      color: '#FFFFFF',
    },
    timingSaveTextDisabled: { color: colors.textTertiary },
  });
