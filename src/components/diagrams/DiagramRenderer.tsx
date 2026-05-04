import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography, borderRadius } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import type { DiagramType } from '../../types';
import { DiagramNode } from './DiagramNode';
import { DiagramArrow } from './DiagramArrow';
import { RhythmBlock } from './RhythmBlock';
import { PlateSection } from './PlateSection';

export function DiagramRenderer({ type }: { type: DiagramType }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  switch (type) {
    case 'return_rule':
      return (
        <View style={styles.diagram}>
          <View style={styles.diagramFlow}>
            <DiagramNode label="Slip happens" variant="neutral" />
            <DiagramArrow />
            <DiagramNode label="Notice — not judge" variant="neutral" />
            <DiagramArrow />
            <DiagramNode label="Return at next meal" variant="brand" />
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.diagramNote}>
            No reset. No guilt. No Monday restart. Just return.
          </Text>
        </View>
      );

    case 'timing_rhythm':
      return (
        <View style={styles.diagram}>
          <View style={styles.rhythmTimeline}>
            <RhythmBlock label="Morning" detail="Clean, calm" time="Wake" variant="light" />
            <RhythmBlock label="First Meal" detail="Protein-first" time="+4 hrs" variant="brand" />
            <RhythmBlock label="Dinner" detail="Flexible" time="Evening" variant="accent" />
            <RhythmBlock label="Close" detail="3 hrs before bed" time="Cutoff" variant="light" />
          </View>
        </View>
      );

    case 'plate_formula':
      return (
        <View style={styles.diagram}>
          <View style={styles.plateGrid}>
            <PlateSection number="1" label="Protein" detail="1-2 palms" size="large" />
            <PlateSection number="2" label="Vegetables" detail="2 fists (free)" size="large" />
            <PlateSection number="3" label="Carbs" detail="1 source" size="medium" />
            <PlateSection number="4" label="Fats" detail="Purposeful" size="small" />
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.diagramNote}>
            Selection order, not eating order.
          </Text>
        </View>
      );

    case 'habit_loop':
      return (
        <View style={styles.diagram}>
          <View style={styles.diagramFlow}>
            <DiagramNode label="Cue" variant="neutral" />
            <DiagramArrow />
            <DiagramNode label="Routine" variant="neutral" />
            <DiagramArrow />
            <DiagramNode label="Reward" variant="brand" />
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.diagramNote}>
            Change the routine, keep the reward.
          </Text>
        </View>
      );

    case 'decisive_moment':
      return (
        <View style={styles.diagram}>
          <View style={styles.diagramFlow}>
            <DiagramNode label="Moment of choice" variant="accent" />
            <DiagramArrow />
            <DiagramNode label="Default action" variant="brand" />
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.diagramNote}>
            The 2-second window where your default determines the next hours.
          </Text>
        </View>
      );

    case 'glucose_curve':
      return (
        <View style={styles.diagram}>
          <View style={styles.glucoseContainer}>
            <View style={styles.glucoseLine}>
              <View style={[styles.glucoseBar, { height: 20 }]} />
              <View style={[styles.glucoseBar, { height: 60 }]} />
              <View style={[styles.glucoseBar, { height: 40 }]} />
              <View style={[styles.glucoseBar, { height: 25 }]} />
              <View style={[styles.glucoseBar, { height: 30 }]} />
            </View>
            <Text maxFontSizeMultiplier={1.3} style={styles.glucoseLabel}>Stable glucose = steady energy</Text>
          </View>
        </View>
      );

    case 'identity_layers':
      return (
        <View style={styles.diagram}>
          <View style={styles.identityStack}>
            <View style={[styles.identityLayer, styles.identityOuter]}>
              <Text maxFontSizeMultiplier={1.3} style={styles.identityLayerText}>Outcomes (weight)</Text>
            </View>
            <View style={[styles.identityLayer, styles.identityMiddle]}>
              <Text maxFontSizeMultiplier={1.3} style={styles.identityLayerText}>Behaviours (habits)</Text>
            </View>
            <View style={[styles.identityLayer, styles.identityInner]}>
              <Text maxFontSizeMultiplier={1.3} style={styles.identityLayerTextBrand}>Identity (beliefs)</Text>
            </View>
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.diagramNote}>
            Change starts from the inside out.
          </Text>
        </View>
      );

    case 'emotional_interruption':
      return (
        <View style={styles.diagram}>
          <View style={styles.diagramFlow}>
            <DiagramNode label="Emotional trigger" variant="accent" />
            <DiagramArrow />
            <DiagramNode label="Pause — name the feeling" variant="neutral" />
            <DiagramArrow />
            <DiagramNode label="Ask: Am I hungry?" variant="neutral" />
            <DiagramArrow />
            <DiagramNode label="Choose a non-food response" variant="brand" />
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.diagramNote}>
            Feel it, name it, then decide. Not the other way around.
          </Text>
        </View>
      );

    case 'batch_cooking':
      return (
        <View style={styles.diagram}>
          <View style={styles.batchGrid}>
            <View style={styles.batchRow}>
              <View style={[styles.batchItem, { backgroundColor: colors.brandLight }]}>
                <Text maxFontSizeMultiplier={1.3} style={styles.batchItemTitle}>Proteins</Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.batchItemDetail}>2-3 sources</Text>
              </View>
              <View style={[styles.batchItem, { backgroundColor: colors.brandLight }]}>
                <Text maxFontSizeMultiplier={1.3} style={styles.batchItemTitle}>Vegetables</Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.batchItemDetail}>3-4 types</Text>
              </View>
            </View>
            <View style={styles.batchRow}>
              <View style={[styles.batchItem, { backgroundColor: colors.accentLight }]}>
                <Text maxFontSizeMultiplier={1.3} style={styles.batchItemTitle}>Carbs</Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.batchItemDetail}>1-2 bases</Text>
              </View>
              <View style={[styles.batchItem, { backgroundColor: colors.surfaceMuted }]}>
                <Text maxFontSizeMultiplier={1.3} style={styles.batchItemTitle}>Sauces</Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.batchItemDetail}>2 options</Text>
              </View>
            </View>
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.diagramNote}>
            Prep components, not meals. Mix and match all week.
          </Text>
        </View>
      );

    case 'identity_evidence':
      return (
        <View style={styles.diagram}>
          <View style={styles.diagramFlow}>
            <DiagramNode label="Small action" variant="neutral" />
            <DiagramArrow />
            <DiagramNode label="Evidence" variant="accent" />
            <DiagramArrow />
            <DiagramNode label="Belief shifts" variant="neutral" />
            <DiagramArrow />
            <DiagramNode label="More action" variant="brand" />
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.diagramNote}>
            You do not decide to believe. You collect proof until you do.
          </Text>
        </View>
      );

    case 'stability_dashboard':
      return (
        <View style={styles.diagram}>
          <View style={styles.stabilityGrid}>
            <View style={styles.stabilityItem}>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityIcon}>⚖</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityLabel}>Weight</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityDetail}>Weekly trend</Text>
            </View>
            <View style={styles.stabilityItem}>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityIcon}>⚡</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityLabel}>Energy</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityDetail}>Steady days</Text>
            </View>
            <View style={styles.stabilityItem}>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityIcon}>🍽</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityLabel}>Appetite</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityDetail}>Predictable</Text>
            </View>
            <View style={styles.stabilityItem}>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityIcon}>☀</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityLabel}>Emotional</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.stabilityDetail}>Calm around food</Text>
            </View>
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.diagramNote}>
            When these four stabilise, weight loss becomes a side effect.
          </Text>
        </View>
      );

    case 'perfectionism_spectrum':
      return (
        <View style={styles.diagram}>
          <View style={styles.spectrumContainer}>
            <View style={styles.spectrumBar}>
              <View style={[styles.spectrumSegment, { backgroundColor: colors.surfaceMuted, flex: 1 }]} />
              <View style={[styles.spectrumSegment, { backgroundColor: colors.brandLight, flex: 2 }]} />
              <View style={[styles.spectrumSegment, { backgroundColor: colors.surfaceMuted, flex: 1 }]} />
            </View>
            <View style={styles.spectrumLabels}>
              <Text maxFontSizeMultiplier={1.3} style={styles.spectrumLabelEdge}>All or nothing</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.spectrumLabelCenter}>Consistent enough</Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.spectrumLabelEdge}>Perfect</Text>
            </View>
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.diagramNote}>
            The middle is where results live. Not perfection. Not chaos. Consistency.
          </Text>
        </View>
      );

    default:
      return null;
  }
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  diagram: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginTop: spacing.base,
  },
  diagramFlow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  diagramNote: {
    ...typography.body.sizes.sm,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: spacing.base,
    fontStyle: 'italic',
  },

  // Rhythm
  rhythmTimeline: {
    flexDirection: 'row',
    gap: spacing.sm,
  },

  // Plate
  plateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },

  // Glucose
  glucoseContainer: { alignItems: 'center' },
  glucoseLine: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
    height: 80,
    marginBottom: spacing.sm,
  },
  glucoseBar: {
    width: 24,
    backgroundColor: colors.brandLight,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderWidth: 1,
    borderColor: colors.brand,
  },
  glucoseLabel: {
    ...typography.body.sizes.xs,
    color: colors.textSecondary,
  },

  // Identity layers
  identityStack: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  identityLayer: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.full,
    alignItems: 'center',
  },
  identityOuter: {
    backgroundColor: colors.surfaceMuted,
    alignSelf: 'stretch',
  },
  identityMiddle: {
    backgroundColor: colors.brandLight,
    alignSelf: 'center',
    paddingHorizontal: spacing['3xl'],
  },
  identityInner: {
    backgroundColor: colors.brand,
    paddingHorizontal: spacing['2xl'],
  },
  identityLayerText: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  identityLayerTextBrand: {
    ...typography.body.sizes.sm,
    color: colors.textInverse,
    fontWeight: '600',
  },

  // Batch cooking
  batchGrid: {
    gap: spacing.sm,
  },
  batchRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  batchItem: {
    flex: 1,
    padding: spacing.base,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  batchItemTitle: {
    ...typography.body.sizes.sm,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  batchItemDetail: {
    ...typography.body.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // Stability dashboard
  stabilityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  stabilityItem: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    alignItems: 'center',
  },
  stabilityIcon: {
    fontSize: 20,
    marginBottom: spacing.xs,
  },
  stabilityLabel: {
    ...typography.body.sizes.sm,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  stabilityDetail: {
    ...typography.body.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // Perfectionism spectrum
  spectrumContainer: {
    paddingVertical: spacing.md,
  },
  spectrumBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  spectrumSegment: {
    height: '100%',
  },
  spectrumLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  spectrumLabelEdge: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    flex: 1,
  },
  spectrumLabelCenter: {
    ...typography.body.sizes.xs,
    color: colors.brand,
    fontWeight: '600',
    flex: 2,
    textAlign: 'center',
  },
});
