import { Text, type TextProps } from 'react-native';

const DEFAULT_MAX_MULTIPLIER = 1.3;

interface ScaledTextProps extends TextProps {
  maxFontSizeMultiplier?: number;
}

export function ScaledText({
  maxFontSizeMultiplier = DEFAULT_MAX_MULTIPLIER,
  ...props
}: ScaledTextProps) {
  return <Text maxFontSizeMultiplier={maxFontSizeMultiplier} {...props} />;
}
