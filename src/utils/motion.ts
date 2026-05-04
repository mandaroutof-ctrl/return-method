import { FadeInDown, FadeIn, withSpring } from 'react-native-reanimated';
import { animation } from '../theme/tokens';

export function fadeInDown(reduced: boolean, duration: number = 400, delay: number = 0) {
  if (reduced) return FadeInDown.duration(0);
  return FadeInDown.duration(duration).delay(delay);
}

export function fadeIn(reduced: boolean, duration: number = 400, delay: number = 0) {
  if (reduced) return FadeIn.duration(0);
  return FadeIn.duration(duration).delay(delay);
}

export function springScale(reduced: boolean, value: number, config = animation.spring.gentle) {
  'worklet';
  if (reduced) return value;
  return withSpring(value, config);
}
