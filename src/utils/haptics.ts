/**
 * Haptic feedback utility — wraps expo-haptics with reduced motion guard.
 * All haptic calls are no-ops when the user has enabled reduced motion.
 */
import * as Haptics from 'expo-haptics';
import { AccessibilityInfo, Platform } from 'react-native';

let reducedMotionEnabled = false;

// Listen for reduced motion changes
AccessibilityInfo.isReduceMotionEnabled().then((v) => {
  reducedMotionEnabled = v;
});
AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => {
  reducedMotionEnabled = v;
});

const isHapticsAvailable = Platform.OS !== 'web';

/** Light tap — meal logged */
export function hapticLight() {
  if (reducedMotionEnabled || !isHapticsAvailable) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/** Medium tap — "Return" press */
export function hapticMedium() {
  if (reducedMotionEnabled || !isHapticsAvailable) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

/** Success notification — lesson complete, weekly save */
export function hapticSuccess() {
  if (reducedMotionEnabled || !isHapticsAvailable) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}
