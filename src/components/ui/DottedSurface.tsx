import { useMemo } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface DottedSurfaceProps {
  dotSize?: number;
  spacing?: number;
  opacity?: number;
  color?: string;
}

export function DottedSurface({
  dotSize = 2.5,
  spacing = 20,
  opacity = 0.18,
  color,
}: DottedSurfaceProps) {
  const { colors } = useTheme();
  const dotColor = color ?? colors.brand;

  const dots = useMemo(() => {
    const cols = Math.ceil(SCREEN_WIDTH / spacing) + 2;
    const rows = Math.ceil(SCREEN_HEIGHT / spacing) + 2;
    const result: { x: number; y: number }[] = [];
    for (let row = 0; row < rows; row++) {
      // Honeycomb: offset every other row by half spacing
      const offsetX = row % 2 === 1 ? spacing / 2 : 0;
      for (let col = 0; col < cols; col++) {
        result.push({
          x: col * spacing + offsetX,
          y: row * spacing,
        });
      }
    }
    return result;
  }, [spacing]);

  return (
    <View style={styles.container} pointerEvents="none">
      <Svg
        width={SCREEN_WIDTH}
        height={SCREEN_HEIGHT}
        style={styles.svg}
      >
        {dots.map((dot, i) => (
          <Circle
            key={i}
            cx={dot.x}
            cy={dot.y}
            r={dotSize}
            fill={dotColor}
            opacity={opacity}
          />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    zIndex: 0,
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
