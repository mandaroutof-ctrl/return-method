import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography, borderRadius } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

export function DiagramNode({ label, variant }: { label: string; variant: 'neutral' | 'brand' | 'accent' }) {
  const { colors } = useTheme();
  const bgColor = variant === 'brand' ? colors.brand : variant === 'accent' ? colors.accent : colors.surfaceElevated;
  const textColor = variant === 'neutral' ? colors.textPrimary : colors.textInverse;

  return (
    <View style={[styles.diagramNode, { backgroundColor: bgColor }]}>
      <Text maxFontSizeMultiplier={1.3} style={[styles.diagramNodeText, { color: textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  diagramNode: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  diagramNodeText: {
    ...typography.body.sizes.md,
    fontWeight: '600',
  },
});
