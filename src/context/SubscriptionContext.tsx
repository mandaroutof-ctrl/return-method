/**
 * SubscriptionContext — subscription status for the whole app
 *
 * Provides: isPremium, status, loading, refresh
 * Wrap inside <AuthProvider> so RevenueCat user identity can be set after sign-in.
 */

import { createContext, useContext, useEffect, useState, useCallback, useRef, type ReactNode } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { getSubscriptionStatus } from '../services/purchases';
import { trackEvent } from '../services/analytics';
import type { SubscriptionStatus } from '../types';

interface SubscriptionContextValue {
  isPremium: boolean;
  status: SubscriptionStatus;
  loading: boolean;
  refresh: () => Promise<void>;
}

const DEFAULT_STATUS: SubscriptionStatus = { isPremium: false, entitlement: 'free' };

const SubscriptionContext = createContext<SubscriptionContextValue>({
  isPremium: false,
  status: DEFAULT_STATUS,
  loading: true,
  refresh: async () => {},
});

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SubscriptionStatus>(DEFAULT_STATUS);
  const [loading, setLoading] = useState(true);
  const prevIsPremiumRef = useRef<boolean | null>(null);
  const isFirstLoadRef = useRef(true);

  const refresh = useCallback(async () => {
    try {
      const s = await getSubscriptionStatus();
      const wasPremium = prevIsPremiumRef.current;

      setStatus(s);

      // Track status on first load
      if (isFirstLoadRef.current) {
        isFirstLoadRef.current = false;
        trackEvent('subscription_status_loaded', { is_premium: s.isPremium });
      } else if (wasPremium === false && s.isPremium) {
        // Transition free → premium: either purchase or restore
        trackEvent('subscription_activated', { plan: s.entitlement ?? 'unknown' });
      }

      prevIsPremiumRef.current = s.isPremium;
    } catch {
      // Non-fatal — keep last known status
    } finally {
      setLoading(false);
    }
  }, []);

  // Check on mount
  useEffect(() => {
    refresh();
  }, [refresh]);

  // Re-check when app comes to foreground (catches App Store sheet dismissal)
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active') {
        refresh();
      }
    });
    return () => sub.remove();
  }, [refresh]);

  return (
    <SubscriptionContext.Provider
      value={{ isPremium: status.isPremium, status, loading, refresh }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription(): SubscriptionContextValue {
  return useContext(SubscriptionContext);
}
