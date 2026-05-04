import { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated from 'react-native-reanimated';
import { router, useFocusEffect } from 'expo-router';
import { spacing, typography, borderRadius, shadows } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { getLessonProgress } from '../../src/services/storage';
import { trackScreen } from '../../src/services/analytics';
import { useFeatureGate } from '../../src/hooks/useFeatureGate';
import { week1Lessons } from '../../src/data/lessons/week1';
import { week2Lessons } from '../../src/data/lessons/week2';
import { week3Lessons } from '../../src/data/lessons/week3';
import { week4Lessons } from '../../src/data/lessons/week4';
import { week5Lessons } from '../../src/data/lessons/week5';
import { week6Lessons } from '../../src/data/lessons/week6';
import { week7Lessons } from '../../src/data/lessons/week7';
import { week8Lessons } from '../../src/data/lessons/week8';
import { week9Lessons } from '../../src/data/lessons/week9';
import { week10Lessons } from '../../src/data/lessons/week10';
import { week11Lessons } from '../../src/data/lessons/week11';
import { week12Lessons } from '../../src/data/lessons/week12';
import { decisionFlows } from '../../src/data/flows/decision-flows';
import { ScreenLayout } from '../../src/components/ui/ScreenLayout';
import { Card } from '../../src/components/ui/Card';
import { Icon } from '../../src/components/ui/Icon';
import { Badge } from '../../src/components/ui/Badge';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { Skeleton, SkeletonCard } from '../../src/components/ui/Skeleton';
import { ErrorCard } from '../../src/components/ui/ErrorCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { useEntranceAnimation } from '../../src/hooks/useEntranceAnimation';

const WEEKS = [
  { title: 'Week 1: Structure', desc: 'Build your defaults. One lesson per day.', lessons: week1Lessons },
  { title: 'Week 2: Habits', desc: 'Understand your loops. Design your environment.', lessons: week2Lessons },
  { title: 'Week 3: Emotions', desc: 'Understand your triggers. Build awareness.', lessons: week3Lessons },
  { title: 'Week 4: Resilience', desc: 'Deeper strategies. Personalise your toolkit.', lessons: week4Lessons },
  { title: 'Week 5: Identity', desc: 'Become someone new. Evidence over belief.', lessons: week5Lessons },
  { title: 'Week 6: Beyond the Scale', desc: 'Redefine success. Break the perfectionism trap.', lessons: week6Lessons },
  { title: 'Week 7: Social Mastery', desc: 'Navigate real life. Restaurants, travel, people.', lessons: week7Lessons },
  { title: 'Week 8: The Long Game', desc: 'Make the method yours. Permanently.', lessons: week8Lessons },
  { title: 'Week 9: Maintenance', desc: 'The goal shifts. The rhythm stays.', lessons: week9Lessons },
  { title: 'Week 10: Life Challenges', desc: 'Travel, stress, disruption. The method bends.', lessons: week10Lessons },
  { title: 'Week 11: Identity', desc: 'You are someone who returns. Permanently.', lessons: week11Lessons },
  { title: 'Week 12: Long Game', desc: 'Make it yours. Make it forever.', lessons: week12Lessons },
];

export default function LearnScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const { enter } = useEntranceAnimation();
  const { allowed: isPremium, showPaywall } = useFeatureGate('lessons_extended');

  function loadProgress() {
    setIsLoading(true);
    setLoadError(false);
    getLessonProgress()
      .then((p) => {
        setCompletedIds(p.completedLessonIds);
        setIsLoading(false);
      })
      .catch((e) => {
        console.error('Failed to load lesson progress:', e);
        setLoadError(true);
        setIsLoading(false);
      });
  }

  useFocusEffect(
    useCallback(() => {
      trackScreen('Learn');
      loadProgress();
    }, [])
  );

  const allLessons = WEEKS.flatMap((w) => w.lessons);
  const overallProgress = completedIds.length / allLessons.length;

  // Determine current week (0-indexed) based on progress
  const currentWeekIndex = Math.min(
    Math.floor(completedIds.length / 7),
    WEEKS.length - 1
  );

  const toggleWeek = (weekIndex: number) => {
    setExpandedWeeks((prev) => {
      const next = new Set(prev);
      if (next.has(weekIndex)) {
        next.delete(weekIndex);
      } else {
        next.add(weekIndex);
      }
      return next;
    });
  };

  const headerExtra = completedIds.length > 0 ? (
    <View style={styles.progressSection}>
      <ProgressBar progress={overallProgress} height={6} />
      <Text maxFontSizeMultiplier={1.3} style={styles.progressText}>
        {completedIds.length} of {allLessons.length} lessons completed
      </Text>
    </View>
  ) : undefined;

  const allComplete = completedIds.length >= allLessons.length;

  return (
    <ScreenLayout
      title="Learn"
      subtitle="One idea per lesson. One action per day."
      headerExtra={headerExtra}
    >
      {/* Loading skeleton */}
      {isLoading && (
        <>
          <SkeletonCard />
          <Skeleton height={44} radius="md" />
          <Skeleton height={44} radius="md" />
          <Skeleton height={44} radius="md" />
        </>
      )}

      {/* Error state */}
      {!isLoading && loadError && (
        <ErrorCard
          message="Could not load lesson progress. Check your connection and try again."
          onRetry={loadProgress}
        />
      )}

      {/* All lessons complete */}
      {!isLoading && !loadError && allComplete && (
        <EmptyState
          icon="star"
          title="All 56 lessons complete"
          description="Weeks 9–12 are coming. Keep using the Quick Flows below for real-life moments."
        />
      )}

      {/* Decision Flows + Lessons — hidden while loading or error */}
      {!isLoading && !loadError && (<>
      <Animated.View entering={enter(80)}>
        <SectionHeader icon="compass" label="QUICK FLOWS" iconColor={colors.accent} />
        <Text maxFontSizeMultiplier={1.3} style={styles.sectionDesc}>
          Interactive guides for real-life moments.
        </Text>
        <View style={styles.flowGrid}>
          {decisionFlows.map((flow) => (
            <Card
              key={flow.id}
              variant="elevated"
              onPress={() => router.push(`/learn/flows/${flow.id}`)}
              accessibilityLabel={`${flow.title}: ${flow.trigger}`}
            >
              <View style={styles.flowContent}>
                <View style={styles.flowIconBadge}>
                  <Icon name={flow.icon} size={20} color={colors.accent} />
                </View>
                <View style={styles.flowText}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.flowTitle}>{flow.title}</Text>
                  <Text maxFontSizeMultiplier={1.3} style={styles.flowTrigger}>{flow.trigger}</Text>
                </View>
                <Icon name="chevronRight" size={16} color={colors.textTertiary} />
              </View>
            </Card>
          ))}
        </View>
      </Animated.View>

      {/* Micro-Lessons by Week — Progressive Disclosure */}
      {WEEKS.map((week, weekIndex) => {
        const isPast = weekIndex < currentWeekIndex;
        const isCurrent = weekIndex === currentWeekIndex;
        const isNext = weekIndex === currentWeekIndex + 1;
        const isFuture = weekIndex > currentWeekIndex + 1;

        // Future weeks beyond next: hidden entirely
        if (isFuture) return null;

        const isExpanded = isCurrent || expandedWeeks.has(weekIndex);
        const weekCompleted = week.lessons.filter((l) => completedIds.includes(l.id)).length;
        const weekProgress = weekCompleted / week.lessons.length;
        const delayMs = 160 + weekIndex * 80;

        // Next week: title + "unlocks in X days"
        if (isNext) {
          const daysUntilUnlock = (currentWeekIndex + 1) * 7 - completedIds.length;
          return (
            <Animated.View entering={enter(delayMs)} key={week.title}>
              <View style={styles.weekHeader}>
                <Text maxFontSizeMultiplier={1.3} style={[styles.weekTitle, styles.weekTitleMuted]}>{week.title}</Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.unlocksText}>
                  Unlocks in {daysUntilUnlock} {daysUntilUnlock === 1 ? 'lesson' : 'lessons'}
                </Text>
              </View>
            </Animated.View>
          );
        }

        return (
          <Animated.View entering={enter(delayMs)} key={week.title}>
            {/* Week header — tappable for past weeks to expand/collapse */}
            <Pressable
              onPress={isPast ? () => toggleWeek(weekIndex) : undefined}
              disabled={!isPast}
              accessibilityRole={isPast ? 'button' : undefined}
              accessibilityLabel={isPast ? `${week.title}, ${isExpanded ? 'collapse' : 'expand'}` : undefined}
            >
              <View style={styles.weekHeader}>
                <View style={styles.weekTitleRow}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.weekTitle}>{week.title}</Text>
                  {weekCompleted > 0 && (
                    <Badge
                      label={weekCompleted === week.lessons.length ? 'Complete' : `${weekCompleted}/${week.lessons.length}`}
                      variant={weekCompleted === week.lessons.length ? 'success' : 'muted'}
                    />
                  )}
                </View>
                {isExpanded && (
                  <Text maxFontSizeMultiplier={1.3} style={styles.sectionDesc}>{week.desc}</Text>
                )}
                {weekCompleted > 0 && (
                  <ProgressBar
                    progress={weekProgress}
                    height={4}
                    color={weekCompleted === week.lessons.length ? colors.success : colors.brand}
                    style={{ marginTop: spacing.sm }}
                  />
                )}
              </View>
            </Pressable>

            {/* Lesson list — only shown when expanded */}
            {isExpanded && (
              <View style={styles.lessonList}>
                {week.lessons.map((lesson) => {
                  const globalIndex = allLessons.findIndex((l) => l.id === lesson.id);
                  const isCompleted = completedIds.includes(lesson.id);
                  const isNextLesson = !isCompleted && globalIndex === completedIds.length;
                  const isSequentiallyLocked = !isCompleted && globalIndex > completedIds.length;
                  // Premium gate: weeks 5+ require premium subscription
                  const isPremiumGated = lesson.week >= 5 && !isPremium;
                  const isLocked = isSequentiallyLocked;

                  return (
                    <Card
                      key={lesson.id}
                      variant={isNextLesson && !isPremiumGated ? 'outlined' : 'default'}
                      onPress={
                        isPremiumGated
                          ? () => showPaywall('learn_tab')
                          : !isLocked
                          ? () => router.push(`/learn/lessons/${lesson.id}`)
                          : undefined
                      }
                      style={{
                        ...(isNextLesson && !isPremiumGated ? styles.lessonNext : {}),
                        ...(isLocked ? styles.lessonLocked : {}),
                        ...(isCompleted ? styles.lessonCompleted : {}),
                      }}
                      accessibilityLabel={`${lesson.title}${isCompleted ? ', completed' : isPremiumGated ? ', premium' : isLocked ? ', locked' : isNextLesson ? ', start' : ''}`}
                    >
                      <View style={styles.lessonRow}>
                        <View
                          style={[
                            styles.dayBadge,
                            isCompleted && styles.dayBadgeCompleted,
                            isNextLesson && !isPremiumGated && styles.dayBadgeNext,
                          ]}
                        >
                          {isCompleted ? (
                            <Icon name="check" size={14} color={colors.brand} />
                          ) : isPremiumGated ? (
                            <Icon name="lock" size={12} color={colors.accent} />
                          ) : isLocked ? (
                            <Icon name="lock" size={12} color={colors.textTertiary} />
                          ) : (
                            <Text maxFontSizeMultiplier={1.3} style={[styles.dayText, isNextLesson && styles.dayTextNext]}>
                              {lesson.day}
                            </Text>
                          )}
                        </View>
                        <View style={styles.lessonInfo}>
                          <Text
                            maxFontSizeMultiplier={1.3}
                            style={[
                              styles.lessonName,
                              isLocked && styles.lessonNameLocked,
                              isPremiumGated && styles.lessonNameLocked,
                            ]}
                          >
                            {lesson.title}
                          </Text>
                          <Text maxFontSizeMultiplier={1.3} style={styles.lessonDuration}>
                            {Math.ceil(lesson.readTimeSeconds / 60)} min
                          </Text>
                        </View>
                        {isNextLesson && !isPremiumGated && <Badge label="Start" variant="brand" size="md" />}
                        {isPremiumGated && <Badge label="Premium" variant="muted" size="md" />}
                      </View>
                    </Card>
                  );
                })}
              </View>
            )}
          </Animated.View>
        );
      })}
      </>)}
    </ScreenLayout>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  progressSection: { marginTop: spacing.base, gap: spacing.xs },
  progressText: { ...typography.body.sizes.xs, color: colors.textTertiary },

  // Section descriptions
  sectionDesc: { ...typography.body.sizes.sm, color: colors.textSecondary, marginTop: spacing.xs },

  // Flows
  flowGrid: { gap: spacing.sm, marginTop: spacing.sm },
  flowContent: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flowIconBadge: { width: 32, height: 32, borderRadius: 8, backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  flowText: { flex: 1 },
  flowTitle: { ...typography.label.sizes.lg, color: colors.textPrimary },
  flowTrigger: { ...typography.body.sizes.sm, color: colors.textSecondary, marginTop: 2 },

  // Week sections
  weekHeader: { marginTop: spacing.lg },
  weekTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  weekTitle: { ...typography.heading.sizes.h3, color: colors.textPrimary },
  weekTitleMuted: { color: colors.textTertiary },
  unlocksText: { ...typography.body.sizes.sm, color: colors.textTertiary, marginTop: spacing.xs },

  // Lessons
  lessonList: { gap: spacing.xs, marginTop: spacing.sm },
  lessonRow: { flexDirection: 'row', alignItems: 'center' },
  lessonNext: { borderColor: colors.brand, borderWidth: 1.5 },
  lessonLocked: { opacity: 0.4 },
  lessonCompleted: { opacity: 0.7 },
  lessonInfo: { marginLeft: spacing.md, flex: 1 },
  lessonName: { ...typography.body.sizes.md, fontWeight: '500', color: colors.textPrimary },
  lessonNameLocked: { color: colors.textTertiary },
  lessonDuration: { ...typography.body.sizes.xs, color: colors.textTertiary, marginTop: 2 },

  dayBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayBadgeCompleted: { backgroundColor: colors.brandLight },
  dayBadgeNext: { backgroundColor: colors.brand },
  dayText: { ...typography.label.sizes.md, color: colors.textSecondary },
  dayTextNext: { color: colors.textInverse },
});
