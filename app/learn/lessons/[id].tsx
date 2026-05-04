import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { spacing, typography, borderRadius } from '../../../src/theme/tokens';
import type { AppColors } from '../../../src/theme/tokens';
import { useTheme } from '../../../src/theme/ThemeContext';
import { hapticSuccess } from '../../../src/utils/haptics';
import { Icon } from '../../../src/components/ui/Icon';
import { week1Lessons } from '../../../src/data/lessons/week1';
import { week2Lessons } from '../../../src/data/lessons/week2';
import { week3Lessons } from '../../../src/data/lessons/week3';
import { week4Lessons } from '../../../src/data/lessons/week4';
import { week5Lessons } from '../../../src/data/lessons/week5';
import { week6Lessons } from '../../../src/data/lessons/week6';
import { week7Lessons } from '../../../src/data/lessons/week7';
import { week8Lessons } from '../../../src/data/lessons/week8';
import { getLessonProgress, saveLessonProgress, getReflection, saveReflection } from '../../../src/services/storage';
import { formatLessonForShare } from '../../../src/services/content-sharing';
import { trackScreen, trackLessonCompleted } from '../../../src/services/analytics';
import { DiagramRenderer } from '../../../src/components/diagrams';
import type { LessonScreen } from '../../../src/types';

export default function LessonViewer() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const allLessons = [...week1Lessons, ...week2Lessons, ...week3Lessons, ...week4Lessons, ...week5Lessons, ...week6Lessons, ...week7Lessons, ...week8Lessons];
  const lesson = allLessons.find((l) => l.id === id);

  const [screenIndex, setScreenIndex] = useState(0);
  const [reflectionText, setReflectionText] = useState('');
  const [completed, setCompleted] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (id) {
      trackScreen('Lesson');
      getReflection(id).then((saved) => {
        if (saved) setReflectionText(saved.text);
      });
    }
  }, [id]);

  const handleReflectionChange = useCallback((text: string) => {
    setReflectionText(text);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      if (id && text.trim()) saveReflection(id, text);
    }, 1000);
  }, [id]);

  if (!lesson) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text maxFontSizeMultiplier={1.3} style={styles.errorText}>Lesson not found.</Text>
          <Pressable onPress={() => router.back()} style={styles.closeBtn} accessibilityRole="button" accessibilityLabel="Go back">
            <Text maxFontSizeMultiplier={1.3} style={styles.closeBtnText}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const screens = lesson.content.screens;
  const currentScreen = screens[screenIndex];
  const isLastScreen = screenIndex === screens.length - 1;
  const isFirstScreen = screenIndex === 0;

  const handleNext = useCallback(async () => {
    if (isLastScreen) {
      // Mark lesson as completed
      const progress = await getLessonProgress();
      if (!progress.completedLessonIds.includes(lesson.id)) {
        progress.completedLessonIds.push(lesson.id);
        progress.currentDay = progress.completedLessonIds.length + 1;
        progress.lastCompletedAt = new Date().toISOString();
        await saveLessonProgress(progress);
      }
      trackLessonCompleted(lesson.id, lesson.category, lesson.week);
      hapticSuccess();
      setCompleted(true);
    } else {
      setScreenIndex((i) => i + 1);
    }
  }, [isLastScreen, lesson.id]);

  const handleBack = useCallback(() => {
    if (isFirstScreen) {
      router.back();
    } else {
      setScreenIndex((i) => i - 1);
    }
  }, [isFirstScreen]);

  // Completion screen
  if (completed) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.completionScroll}>
          <View style={styles.completionIcon}>
            <Text maxFontSizeMultiplier={1.3} style={styles.completionCheck}>✓</Text>
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.completionTitle} accessibilityRole="header">Lesson complete.</Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.completionSubtitle}>{lesson.title}</Text>

          {/* Try This Today */}
          <View style={styles.tryCard}>
            <Text maxFontSizeMultiplier={1.3} style={styles.tryLabel}>Try this today</Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.tryText}>{lesson.tryThisToday}</Text>
          </View>

          {/* Why This Works */}
          {lesson.whyThisWorks && (
            <View style={styles.whyCard}>
              <Text maxFontSizeMultiplier={1.3} style={styles.whyLabel}>Why this works</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.whyText}>{lesson.whyThisWorks}</Text>
            </View>
          )}

          <Pressable
            style={styles.shareButton}
            onPress={async () => {
              const content = formatLessonForShare(lesson);
              await Share.share({ title: content.title, message: content.message });
            }}
            accessibilityRole="button"
            accessibilityLabel="Share this lesson tip"
          >
            <Icon name="share" size={18} color={colors.brand} />
            <Text maxFontSizeMultiplier={1.3} style={styles.shareButtonText}>Share this tip</Text>
          </Pressable>

          <Pressable style={styles.doneButton} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Done">
            <Text maxFontSizeMultiplier={1.3} style={styles.doneButtonText}>Done</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} hitSlop={12} accessibilityRole="button" accessibilityLabel={isFirstScreen ? 'Close' : 'Go back'}>
          <Text maxFontSizeMultiplier={1.3} style={styles.backText}>{isFirstScreen ? '✕' : '←'}</Text>
        </Pressable>
        <View style={styles.progressDots}>
          {screens.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === screenIndex && styles.dotActive,
                i < screenIndex && styles.dotDone,
              ]}
            />
          ))}
        </View>
        <Text maxFontSizeMultiplier={1.3} style={styles.readTime}>
          {Math.ceil(lesson.readTimeSeconds / 60)} min
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        contentContainerStyle={styles.contentScroll}
        showsVerticalScrollIndicator={false}
      >
        <LessonScreenContent
          screen={currentScreen}
          reflectionText={reflectionText}
          onReflectionChange={handleReflectionChange}
        />
      </ScrollView>

      {/* Bottom action */}
      <View style={styles.bottomBar}>
        <Pressable style={styles.continueButton} onPress={handleNext} accessibilityRole="button" accessibilityLabel={isLastScreen ? 'Complete lesson' : 'Continue to next screen'}>
          <Text maxFontSizeMultiplier={1.3} style={styles.continueText}>
            {isLastScreen ? 'Complete' : 'Continue'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// ─── Screen Content Renderer ───────────────────────────

function LessonScreenContent({
  screen,
  reflectionText,
  onReflectionChange,
}: {
  screen: LessonScreen;
  reflectionText: string;
  onReflectionChange: (text: string) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  switch (screen.type) {
    case 'text':
      return (
        <View style={styles.screenContent}>
          {screen.headline && (
            <Text maxFontSizeMultiplier={1.3} style={styles.screenHeadline}>{screen.headline}</Text>
          )}
          {screen.body && (
            <Text maxFontSizeMultiplier={1.3} style={styles.screenBody}>{screen.body}</Text>
          )}
        </View>
      );

    case 'diagram':
      return (
        <View style={styles.screenContent}>
          {screen.headline && (
            <Text maxFontSizeMultiplier={1.3} style={styles.screenHeadline}>{screen.headline}</Text>
          )}
          {screen.diagram && <DiagramRenderer type={screen.diagram} />}
          {screen.body && (
            <Text maxFontSizeMultiplier={1.3} style={styles.diagramCaption}>{screen.body}</Text>
          )}
        </View>
      );

    case 'reflection':
      return (
        <View style={styles.screenContent}>
          {screen.headline && (
            <Text maxFontSizeMultiplier={1.3} style={styles.screenHeadline}>{screen.headline}</Text>
          )}
          {screen.prompt && (
            <Text maxFontSizeMultiplier={1.3} style={styles.reflectionPrompt}>{screen.prompt}</Text>
          )}
          <TextInput
            style={styles.reflectionInput}
            placeholder="Write your thoughts here..."
            placeholderTextColor={colors.textTertiary}
            multiline
            textAlignVertical="top"
            value={reflectionText}
            onChangeText={onReflectionChange}
            accessibilityLabel="Reflection"
          />
        </View>
      );

    case 'action':
      return (
        <View style={styles.screenContent}>
          <View style={styles.actionBadge}>
            <Text maxFontSizeMultiplier={1.3} style={styles.actionBadgeText}>Action</Text>
          </View>
          {screen.headline && (
            <Text maxFontSizeMultiplier={1.3} style={styles.screenHeadline}>{screen.headline}</Text>
          )}
          {screen.prompt && (
            <Text maxFontSizeMultiplier={1.3} style={styles.actionPrompt}>{screen.prompt}</Text>
          )}
        </View>
      );

    default:
      return null;
  }
}

// ─── Styles ────────────────────────────────────────────

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  // Error
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorText: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.base,
  },
  closeBtn: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.brand,
  },
  closeBtnText: {
    ...typography.body.sizes.md,
    color: colors.textInverse,
    fontWeight: '600',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  backText: {
    fontSize: 20,
    color: colors.textSecondary,
    width: 32,
  },
  progressDots: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceMuted,
  },
  dotActive: { backgroundColor: colors.brand, width: 20 },
  dotDone: { backgroundColor: colors.brandMuted },
  readTime: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    width: 32,
    textAlign: 'right',
  },

  // Content
  contentScroll: {
    flexGrow: 1,
    paddingHorizontal: spacing['2xl'],
    paddingTop: spacing['2xl'],
    paddingBottom: spacing['3xl'],
  },
  screenContent: { flex: 1 },
  screenHeadline: {
    ...typography.heading.sizes.h2,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  screenBody: {
    ...typography.body.sizes.lg,
    color: colors.textSecondary,
    lineHeight: 28,
  },

  // Diagram caption (used in lesson viewer only)
  diagramCaption: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    marginTop: spacing.lg,
    fontStyle: 'italic',
  },

  // Reflection
  reflectionPrompt: {
    ...typography.body.sizes.lg,
    color: colors.textSecondary,
    lineHeight: 28,
    marginBottom: spacing.xl,
  },
  reflectionInput: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.base,
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    minHeight: 120,
  },

  // Action screen
  actionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accentLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginBottom: spacing.lg,
  },
  actionBadgeText: {
    ...typography.body.sizes.xs,
    color: colors.accent,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  actionPrompt: {
    ...typography.body.sizes.lg,
    color: colors.textPrimary,
    lineHeight: 28,
    fontWeight: '500',
  },

  // Bottom bar
  bottomBar: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  continueButton: {
    backgroundColor: colors.brand,
    paddingVertical: spacing.base,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  continueText: {
    ...typography.body.sizes.md,
    color: colors.textInverse,
    fontWeight: '600',
  },

  // Completion
  completionScroll: {
    flexGrow: 1,
    padding: spacing['2xl'],
    alignItems: 'center',
    paddingTop: spacing['4xl'],
  },
  completionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  completionCheck: {
    fontSize: 28,
    color: colors.textInverse,
  },
  completionTitle: {
    ...typography.heading.sizes.h1,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  completionSubtitle: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing['2xl'],
  },

  // Try This Today card
  tryCard: {
    backgroundColor: colors.brandLight,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignSelf: 'stretch',
    marginBottom: spacing.base,
  },
  tryLabel: {
    ...typography.body.sizes.xs,
    color: colors.brand,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  tryText: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    lineHeight: 24,
  },

  // Why This Works card
  whyCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignSelf: 'stretch',
    marginBottom: spacing['2xl'],
  },
  whyLabel: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  whyText: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    fontStyle: 'italic',
    lineHeight: 22,
  },

  // Share
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.brand,
    marginBottom: spacing.md,
  },
  shareButtonText: {
    ...typography.body.sizes.sm,
    color: colors.brand,
    fontWeight: '600',
  },

  // Done
  doneButton: {
    backgroundColor: colors.brand,
    paddingVertical: spacing.base,
    paddingHorizontal: spacing['3xl'],
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  doneButtonText: {
    ...typography.body.sizes.md,
    color: colors.textInverse,
    fontWeight: '600',
  },
});
