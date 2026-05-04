import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { typography } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface ProgressRingProps {
  progress: number; // 0-1
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  sublabel?: string;
  accessibilityLabel?: string;
}

export function ProgressRing({
  progress,
  size = 100,
  strokeWidth = 8,
  color,
  trackColor,
  label,
  sublabel,
  accessibilityLabel = 'Progress',
}: ProgressRingProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const resolvedColor = color ?? colors.brand;
  const resolvedTrackColor = trackColor ?? colors.surfaceElevated;

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - Math.min(Math.max(progress, 0), 1));

  return (
    <View
      style={[styles.container, { width: size, height: size }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 1, now: Math.min(Math.max(progress, 0), 1) }}
      accessibilityLabel={accessibilityLabel}
    >
      <Svg width={size} height={size} style={styles.svg}>
        {/* Track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={resolvedTrackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={resolvedColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {(label || sublabel) && (
        <View style={styles.labelContainer}>
          {label && <Text maxFontSizeMultiplier={1.3} style={styles.label}>{label}</Text>}
          {sublabel && <Text maxFontSizeMultiplier={1.3} style={styles.sublabel}>{sublabel}</Text>}
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  labelContainer: {
    alignItems: 'center',
  },
  label: {
    ...typography.heading.sizes.h3,
    color: colors.textPrimary,
  },
  sublabel: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    marginTop: 1,
  },
});
