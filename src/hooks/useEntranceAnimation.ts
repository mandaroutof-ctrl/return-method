import { Platform } from 'react-native';
import { FadeIn, useReducedMotion } from 'react-native-reanimated';

/**
 * Shared entrance animation factory.
 * Returns a function that produces staggered spring-in animations
 * with proper reduced-motion and web fallbacks.
 */
export function useEntranceAnimation() {
  const reduced = useReducedMotion();
  const isWeb = Platform.OS === 'web';

  const enter = (delay: number) =>
    reduced || isWeb
      ? FadeIn.duration(reduced ? 0 : 300).delay(reduced ? 0 : delay)
      : FadeIn.duration(350)
          .delay(delay)
          .withInitialValues({ opacity: 0, transform: [{ scale: 0.95 }] })
          .springify()
          .damping(18)
          .stiffness(120);

  return { enter, reduced, isWeb };
}
