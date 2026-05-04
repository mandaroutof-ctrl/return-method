import PostHog from 'posthog-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── PRIVACY-FIRST ANALYTICS ─────────────────────────────
// HIPAA CRITICAL: Never include PHI in any analytics event.
// PHI includes: weight, height, age, sex, BMR, meal details,
// coach messages, reflections, identity statements, or any
// field from UserProfile / DailyLog / WeeklyCheckIn.
//
// Only track: anonymous behavioral events (screen views,
// feature usage counts, completion flags).
// ──────────────────────────────────────────────────────────

const ANALYTICS_OPT_OUT_KEY = 'rm_analytics_opt_out';

let posthog: PostHog | null = null;
let _optedOut = false;

export async function initAnalytics(): Promise<void> {
  // Check opt-out preference before initializing
  _optedOut = (await AsyncStorage.getItem(ANALYTICS_OPT_OUT_KEY)) === 'true';
  if (_optedOut) return;

  // PostHog API key — set via app.json extra or env
  // Using a placeholder; replace with real key before production
  const apiKey = process.env.EXPO_PUBLIC_POSTHOG_API_KEY;

  if (!apiKey || apiKey === '') {
    // Silently skip analytics in development or when unconfigured
    return;
  }

  posthog = new PostHog(apiKey, {
    host: 'https://us.i.posthog.com',
    // Privacy-first settings — HIPAA compliant
    enableSessionReplay: false,
    captureAppLifecycleEvents: false,
    customAppProperties: () => ({}),
  });
}

/** Check if analytics is opted out */
export async function isAnalyticsOptedOut(): Promise<boolean> {
  return (await AsyncStorage.getItem(ANALYTICS_OPT_OUT_KEY)) === 'true';
}

/** Set analytics opt-out preference. When opted out, all tracking stops. */
export async function setAnalyticsOptOut(optOut: boolean): Promise<void> {
  _optedOut = optOut;
  await AsyncStorage.setItem(ANALYTICS_OPT_OUT_KEY, optOut ? 'true' : 'false');
  if (optOut && posthog) {
    await posthog.flush();
    posthog = null;
  } else if (!optOut && !posthog) {
    // Re-initialize if opting back in
    _optedOut = false;
    await initAnalytics();
  }
}

// ─── Screen Views ────────────────────────────────────────

export function trackScreen(screenName: string): void {
  if (_optedOut) return;
  posthog?.screen(screenName);
}

// ─── Feature Events ──────────────────────────────────────
// RULE: Only pass safe, non-PHI properties.
// Safe: lesson_id, flow_id, category, week_number, meal_type,
//       craving_name, count, duration, boolean flags
// NEVER: weight, height, age, sex, BMR, meal content,
//        coach messages, reflection text, protein source

export function trackEvent(
  event: string,
  properties?: Record<string, string | number | boolean>,
): void {
  if (_optedOut) return;
  posthog?.capture(event, properties);
}

// ─── Typed Event Helpers (prevent PHI leakage by design) ─

export function trackLessonCompleted(lessonId: string, category: string, weekNumber: number): void {
  trackEvent('lesson_completed', {
    lesson_id: lessonId,
    category,
    week: weekNumber,
  });
}

export function trackFlowCompleted(flowId: string, stepsCompleted: number): void {
  trackEvent('flow_completed', {
    flow_id: flowId,
    steps_completed: stepsCompleted,
  });
}

export function trackMealLogged(mealType: string): void {
  // Only meal type — no food content, points, or protein source
  trackEvent('meal_logged', {
    meal_type: mealType,
  });
}

export function trackCoachMessageSent(): void {
  // No message content — just the count event
  trackEvent('coach_message_sent');
}

export function trackCravingRedirectUsed(cravingName: string): void {
  trackEvent('craving_redirect_used', {
    craving: cravingName,
  });
}

export function trackWeightLogged(source: string): void {
  // Source only (manual/HealthKit) — NEVER the actual weight value
  trackEvent('weight_logged', {
    source,
  });
}

export function trackOnboardingCompleted(track: string): void {
  // Only the track choice — no demographics or body measurements
  trackEvent('onboarding_completed', {
    track,
  });
}

export function trackDataExported(): void {
  trackEvent('data_exported');
}

export function trackDataDeleted(): void {
  trackEvent('data_deleted');
}

export function trackHealthConnected(connected: boolean): void {
  trackEvent('health_data_toggled', {
    connected,
  });
}

// ─── Paywall / Revenue Events ─────────────────────────────
// HIPAA: Subscription status is NOT PHI. No user health data in these events.

export function trackPaywallViewed(source: string): void {
  trackEvent('paywall_viewed', { source });
}

export function trackPaywallPlanSelected(plan: 'monthly' | 'annual'): void {
  trackEvent('paywall_plan_selected', { plan });
}

export function trackPurchaseStarted(plan: 'monthly' | 'annual'): void {
  trackEvent('purchase_started', { plan });
}

export function trackPurchaseCompleted(plan: 'monthly' | 'annual'): void {
  trackEvent('purchase_completed', { plan });
}

export function trackPurchaseCancelled(plan: 'monthly' | 'annual'): void {
  trackEvent('purchase_cancelled', { plan });
}

export function trackPurchaseFailed(plan: 'monthly' | 'annual', errorCode: string): void {
  trackEvent('purchase_failed', { plan, error_code: errorCode });
}

export function trackPurchaseRestored(restored: boolean): void {
  trackEvent('purchase_restored', { restored });
}

export function trackPaywallDismissed(source: string): void {
  trackEvent('paywall_dismissed', { source });
}

// ─── Cleanup ─────────────────────────────────────────────

export async function shutdownAnalytics(): Promise<void> {
  await posthog?.flush();
}
