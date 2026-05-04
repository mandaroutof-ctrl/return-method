import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { spacing, typography, borderRadius } from '../../../src/theme/tokens';
import type { AppColors } from '../../../src/theme/tokens';
import { useTheme } from '../../../src/theme/ThemeContext';
import { decisionFlows } from '../../../src/data/flows/decision-flows';
import { trackScreen, trackFlowCompleted } from '../../../src/services/analytics';
import type { FlowStep } from '../../../src/types';

export default function FlowViewer() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const flow = decisionFlows.find((f) => f.id === id);

  const [currentStepId, setCurrentStepId] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    trackScreen('Flow');
  }, []);

  if (!flow) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Flow not found.</Text>
          <Pressable onPress={() => router.back()} style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const activeStepId = currentStepId ?? flow.steps[0]?.id;
  const currentStep = flow.steps.find((s) => s.id === activeStepId);
  const isTerminal = currentStep && !currentStep.options && !currentStep.nextStepId;

  const handleOption = useCallback(
    (nextStepId: string) => {
      setHistory((h) => [...h, activeStepId]);
      setCurrentStepId(nextStepId);
    },
    [activeStepId]
  );

  const handleContinue = useCallback(() => {
    if (currentStep?.nextStepId) {
      setHistory((h) => [...h, activeStepId]);
      setCurrentStepId(currentStep.nextStepId);
    }
  }, [currentStep, activeStepId]);

  const handleBack = useCallback(() => {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory((h) => h.slice(0, -1));
      setCurrentStepId(prev);
    } else {
      router.back();
    }
  }, [history]);

  if (!currentStep) return null;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} hitSlop={12}>
          <Text style={styles.backText}>
            {history.length === 0 ? '✕' : '←'}
          </Text>
        </Pressable>
        <Text style={styles.headerTitle}>{flow.title}</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Step Content */}
      <ScrollView
        contentContainerStyle={styles.contentScroll}
        showsVerticalScrollIndicator={false}
      >
        <StepContent
          step={currentStep}
          onOption={handleOption}
          onContinue={handleContinue}
          isTerminal={isTerminal ?? false}
        />
      </ScrollView>

      {/* Done button for terminal steps */}
      {isTerminal && (
        <View style={styles.bottomBar}>
          <Pressable style={styles.doneButton} onPress={() => {
            if (flow) trackFlowCompleted(flow.id, history.length + 1);
            router.back();
          }}>
            <Text style={styles.doneButtonText}>Done</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

// ─── Step Renderer ─────────────────────────────────────

function StepContent({
  step,
  onOption,
  onContinue,
  isTerminal,
}: {
  step: FlowStep;
  onOption: (nextStepId: string) => void;
  onContinue: () => void;
  isTerminal: boolean;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const icon =
    step.type === 'question'
      ? '◇'
      : step.type === 'reassurance'
      ? '○'
      : step.type === 'reflection'
      ? '◈'
      : '→';

  const labelColor =
    step.type === 'question'
      ? colors.info
      : step.type === 'reassurance'
      ? colors.brand
      : step.type === 'reflection'
      ? colors.info
      : colors.accent;

  return (
    <View style={styles.stepContainer}>
      {/* Step type indicator */}
      <View style={styles.stepTypeRow}>
        <View style={[styles.stepIcon, { backgroundColor: labelColor + '18' }]}>
          <Text style={[styles.stepIconText, { color: labelColor }]}>{icon}</Text>
        </View>
        <Text style={[styles.stepTypeLabel, { color: labelColor }]}>
          {step.type === 'question'
            ? 'Question'
            : step.type === 'reassurance'
            ? 'Remember'
            : step.type === 'reflection'
            ? 'Reflect'
            : 'Action'}
        </Text>
      </View>

      {/* Step text */}
      <Text style={styles.stepText}>{step.text}</Text>

      {/* Options for question steps */}
      {step.type === 'question' && step.options && (
        <View style={styles.optionsContainer}>
          {step.options.map((opt) => (
            <Pressable
              key={opt.nextStepId}
              style={styles.optionButton}
              onPress={() => onOption(opt.nextStepId)}
            >
              <Text style={styles.optionText}>{opt.label}</Text>
              <Text style={styles.optionArrow}>→</Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* Continue for non-question, non-terminal steps */}
      {step.type !== 'question' && !isTerminal && step.nextStepId && (
        <Pressable style={styles.continueButton} onPress={onContinue}>
          <Text style={styles.continueText}>Continue</Text>
        </Pressable>
      )}
    </View>
  );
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

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backText: {
    fontSize: 20,
    color: colors.textSecondary,
    width: 32,
  },
  headerTitle: {
    ...typography.body.sizes.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  // Content
  contentScroll: {
    flexGrow: 1,
    padding: spacing['2xl'],
    paddingTop: spacing['3xl'],
  },

  // Step
  stepContainer: {},
  stepTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  stepIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepIconText: {
    fontSize: 16,
    fontWeight: '600',
  },
  stepTypeLabel: {
    ...typography.body.sizes.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  stepText: {
    ...typography.body.sizes.lg,
    color: colors.textPrimary,
    lineHeight: 28,
    marginBottom: spacing['2xl'],
  },

  // Options
  optionsContainer: {
    gap: spacing.sm,
  },
  optionButton: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionText: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    fontWeight: '500',
    flex: 1,
  },
  optionArrow: {
    ...typography.body.sizes.md,
    color: colors.textTertiary,
    marginLeft: spacing.sm,
  },

  // Continue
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

  // Bottom bar
  bottomBar: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  doneButton: {
    backgroundColor: colors.brand,
    paddingVertical: spacing.base,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  doneButtonText: {
    ...typography.body.sizes.md,
    color: colors.textInverse,
    fontWeight: '600',
  },

  // Shared
  actionButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.brand,
  },
  actionButtonText: {
    ...typography.body.sizes.md,
    color: colors.textInverse,
    fontWeight: '600',
  },
});
