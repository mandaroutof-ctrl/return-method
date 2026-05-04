/**
 * useFeatureGate — check whether a premium feature is accessible
 * and navigate to the paywall when it is not.
 */

import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { useSubscription } from '../context/SubscriptionContext';
import { trackEvent } from '../services/analytics';
import type { PremiumFeature } from '../types';

export function useFeatureGate(feature: PremiumFeature): {
  allowed: boolean;
  showPaywall: (source: string) => void;
} {
  const { isPremium } = useSubscription();
  const router = useRouter();

  const allowed = isPremium;

  // Track first gate display per feature (fires once when allowed === false)
  const hasTrackedShown = useRef(false);
  useEffect(() => {
    if (!isPremium && !hasTrackedShown.current) {
      hasTrackedShown.current = true;
      trackEvent('feature_gate_shown', { feature });
    }
  }, [isPremium, feature]);

  const showPaywall = useCallback(
    (source: string) => {
      trackEvent('feature_gate_tapped', { feature, source });
      router.push(`/paywall?source=${encodeURIComponent(source)}`);
    },
    [feature, router]
  );

  return { allowed, showPaywall };
}
