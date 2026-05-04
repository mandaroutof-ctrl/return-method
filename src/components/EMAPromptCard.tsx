/**
 * EMAPromptCard — Quick check-in card for Ecological Momentary Assessment
 *
 * Appears on Home screen when an EMA prompt is due.
 * Follows the ProfilePromptCard pattern: non-blocking, dismissable.
 * Discrete tap buttons (1-10) for mood/hunger/energy/stress.
 * Context chips for multi-select context tags.
 */

import { useState, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { spacing, typography, borderRadius } from '../theme/tokens';
import type { AppColors } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { Icon } from './ui/Icon';
import { hapticMedium } from '../utils/haptics';
import type { EMAContextTag, EMAResponse, SlipTrigger } from '../types';

interface EMAPromptCardProps {
  onSubmit: (response: Omit<EMAResponse, 'id' | 'timestamp'>) => void;
  onDismiss: () => void;
}

const CONTEXT_TAGS: { tag: EMAContextTag; label: string }[] = [
  { tag: 'at_home', label: 'At home' },
  { tag: 'at_work', label: 'At work' },
  { tag: 'commuting', label: 'Commuting' },
  { tag: 'social', label: 'Social' },
  { tag: 'alone', label: 'Alone' },
  { tag: 'exercising', label: 'Exercising' },
  { tag: 'tired', label: 'Tired' },
  { tag: 'bored', label: 'Bored' },
  { tag: 'stressed', label: 'Stressed' },
];

const CRAVING_TRIGGERS: { value: SlipTrigger; label: string }[] = [
  { value: 'stress', label: 'Stress' },
  { value: 'social', label: 'Social' },
  { value: 'craving', label: 'Craving' },
  { value: 'skipped_structure', label: 'Skipped structure' },
  { value: 'other', label: 'Other' },
];

export function EMAPromptCard({ onSubmit, onDismiss }: EMAPromptCardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [mood, setMood] = useState(0);
  const [hunger, setHunger] = useState(0);
  const [energy, setEnergy] = useState(0);
  const [stress, setStress] = useState(0);
  const [contextTags, setContextTags] = useState<EMAContextTag[]>([]);
  const [cravingPresent, setCravingPresent] = useState(false);
  const [cravingTrigger, setCravingTrigger] = useState<SlipTrigger | undefined>();

  const canSubmit = mood > 0 && hunger > 0 && energy > 0 && stress > 0;

  function toggleContext(tag: EMAContextTag) {
    setContextTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
    hapticMedium();
  }

  function handleSubmit() {
    if (!canSubmit) return;
    hapticMedium();
    onSubmit({
      mood,
      hunger,
      energy,
      stress,
      contextTags,
      cravingPresent,
      cravingTrigger: cravingPresent ? cravingTrigger : undefined,
      dismissed: false,
    });
  }

  function handleDismiss() {
    onDismiss();
  }

  return (
    <Card variant="brand" testID="ema-prompt-card">
      <Badge label="QUICK CHECK-IN" variant="brand" />

      <Text maxFontSizeMultiplier={1.3} style={styles.title}>
        How are you right now?
      </Text>

      <ScaleRow label="Mood" value={mood} onChange={setMood} low="Low" high="Great" colors={colors} />
      <ScaleRow label="Hunger" value={hunger} onChange={setHunger} low="None" high="Starving" colors={colors} />
      <ScaleRow label="Energy" value={energy} onChange={setEnergy} low="Low" high="High" colors={colors} />
      <ScaleRow label="Stress" value={stress} onChange={setStress} low="Calm" high="Stressed" colors={colors} />

      {/* Context chips */}
      <Text maxFontSizeMultiplier={1.3} style={styles.sectionLabel}>
        Where are you?
      </Text>
      <View style={styles.chipRow}>
        {CONTEXT_TAGS.map(({ tag, label }) => (
          <Pressable
            key={tag}
            style={[styles.chip, contextTags.includes(tag) && styles.chipSelected]}
            onPress={() => toggleContext(tag)}
            accessibilityRole="button"
            accessibilityState={{ selected: contextTags.includes(tag) }}
            accessibilityLabel={label}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.chipText, contextTags.includes(tag) && styles.chipTextSelected]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Craving toggle */}
      <Pressable
        style={[styles.chip, cravingPresent && styles.chipSelected, { marginTop: spacing.md }]}
        onPress={() => {
          setCravingPresent(!cravingPresent);
          if (cravingPresent) setCravingTrigger(undefined);
          hapticMedium();
        }}
        accessibilityRole="button"
        accessibilityState={{ selected: cravingPresent }}
        accessibilityLabel="Craving right now"
      >
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.chipText, cravingPresent && styles.chipTextSelected]}
        >
          Craving right now?
        </Text>
      </Pressable>

      {cravingPresent && (
        <View style={styles.chipRow}>
          {CRAVING_TRIGGERS.map(({ value, label }) => (
            <Pressable
              key={value}
              style={[styles.chip, cravingTrigger === value && styles.chipSelected]}
              onPress={() => {
                setCravingTrigger(value);
                hapticMedium();
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: cravingTrigger === value }}
              accessibilityLabel={label}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.chipText, cravingTrigger === value && styles.chipTextSelected]}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* Submit / Dismiss */}
      <View style={styles.actions}>
        <Pressable
          style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={!canSubmit}
          accessibilityRole="button"
          accessibilityLabel="Submit check-in"
        >
          <Text maxFontSizeMultiplier={1.3} style={styles.submitButtonText}>Done</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={handleDismiss}
        style={styles.dismiss}
        accessibilityRole="button"
        accessibilityLabel="Skip this check-in"
      >
        <Text maxFontSizeMultiplier={1.3} style={styles.dismissText}>Not now</Text>
      </Pressable>
    </Card>
  );
}

// ─── Scale Row ─────────────────────────────────────────────

function ScaleRow({
  label,
  value,
  onChange,
  low,
  high,
  colors,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  low: string;
  high: string;
  colors: AppColors;
}) {
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.scaleRow}>
      <View style={styles.scaleHeader}>
        <Text maxFontSizeMultiplier={1.3} style={styles.scaleLabel}>{label}</Text>
        {value > 0 && (
          <Text maxFontSizeMultiplier={1.3} style={styles.scaleValue}>{value}</Text>
        )}
      </View>
      <View style={styles.scaleAnchors}>
        <Text maxFontSizeMultiplier={1.3} style={styles.scaleAnchor}>{low}</Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.scaleAnchor}>{high}</Text>
      </View>
      <View style={styles.scaleButtons}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <Pressable
            key={n}
            style={[styles.scaleButton, value === n && styles.scaleButtonSelected]}
            onPress={() => {
              onChange(n);
              hapticMedium();
            }}
            accessibilityRole="button"
            accessibilityLabel={`${label} ${n} of 10`}
            accessibilityState={{ selected: value === n }}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.scaleButtonText, value === n && styles.scaleButtonTextSelected]}
            >
              {n}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────────

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    title: {
      ...typography.heading.sizes.h3,
      color: colors.textPrimary,
      marginTop: spacing.sm,
      marginBottom: spacing.md,
    },

    // Scale row
    scaleRow: {
      marginBottom: spacing.md,
    },
    scaleHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.xs,
    },
    scaleLabel: {
      ...typography.label.sizes.md,
      color: colors.textPrimary,
    },
    scaleValue: {
      ...typography.label.sizes.md,
      color: colors.brand,
    },
    scaleAnchors: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: spacing.xs,
    },
    scaleAnchor: {
      ...typography.body.sizes.xs,
      color: colors.textTertiary,
    },
    scaleButtons: {
      flexDirection: 'row',
      gap: 4,
    },
    scaleButton: {
      flex: 1,
      aspectRatio: 1,
      maxWidth: 32,
      borderRadius: borderRadius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
    },
    scaleButtonSelected: {
      backgroundColor: colors.brand,
      borderColor: colors.brand,
    },
    scaleButtonText: {
      ...typography.body.sizes.xs,
      color: colors.textSecondary,
      fontWeight: '600',
    },
    scaleButtonTextSelected: {
      color: colors.textInverse,
    },

    // Section
    sectionLabel: {
      ...typography.label.sizes.md,
      color: colors.textPrimary,
      marginTop: spacing.sm,
      marginBottom: spacing.sm,
    },

    // Chips
    chipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    chip: {
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.sm,
      borderRadius: borderRadius.full,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    chipSelected: {
      borderColor: colors.brand,
      backgroundColor: colors.brandLight,
    },
    chipText: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
    },
    chipTextSelected: {
      color: colors.brand,
      fontWeight: '600',
    },

    // Actions
    actions: {
      marginTop: spacing.lg,
    },
    submitButton: {
      backgroundColor: colors.brand,
      borderRadius: borderRadius.md,
      paddingVertical: spacing.md,
      alignItems: 'center',
    },
    submitButtonDisabled: {
      opacity: 0.4,
    },
    submitButtonText: {
      ...typography.label.sizes.lg,
      color: colors.textInverse,
    },

    // Dismiss
    dismiss: {
      alignSelf: 'center',
      marginTop: spacing.md,
      padding: spacing.xs,
    },
    dismissText: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
    },
  });
