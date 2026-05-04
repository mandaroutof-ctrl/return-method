import { View, StyleSheet, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface ProgressBarProps {
  progress: number; // 0-1
  color?: string;
  trackColor?: string;
  height?: number;
  style?: ViewStyle;
  accessibilityLabel?: string;
  testID?: string;
}

export function ProgressBar({
  progress,
  color,
  trackColor,
  height = 8,
  style,
  accessibilityLabel = 'Progress',
  testID,
}: ProgressBarProps) {
  const { colors } = useTheme();
  const barColor = color ?? colors.brand;
  const barTrackColor = trackColor ?? colors.surfaceElevated;
  const clampedProgress = Math.min(Math.max(progress, 0), 1);

  return (
    <View
      style={[
        styles.track,
        { height, borderRadius: height / 2, backgroundColor: barTrackColor },
        style,
      ]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedProgress * 100) }}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${clampedProgress * 100}%`,
            height,
            borderRadius: height / 2,
            backgroundColor: barColor,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
