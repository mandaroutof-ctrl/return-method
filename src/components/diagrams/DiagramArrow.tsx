import { useMemo } from 'react';
import { Text, StyleSheet } from 'react-native';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

export function DiagramArrow() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return <Text maxFontSizeMultiplier={1.3} style={styles.diagramArrow}>↓</Text>;
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  diagramArrow: {
    fontSize: 18,
    color: colors.textTertiary,
  },
});
