/**
 * Purchases Service — RevenueCat subscription management
 *
 * Wraps react-native-purchases for subscription status, offerings,
 * and purchase flows. All PHI rules: subscription status is NOT PHI
 * (safe in AsyncStorage / RevenueCat's own storage).
 */

import Purchases, {
  type PurchasesOffering,
  type PurchasesPackage,
  LOG_LEVEL,
} from 'react-native-purchases';
import type { SubscriptionStatus, PurchaseResult } from '../types';

const ENTITLEMENT_ID = 'premium';

export async function initPurchases(): Promise<void> {
  const apiKey = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;
  if (!apiKey) {
    if (__DEV__) {
      console.warn('[Purchases] EXPO_PUBLIC_REVENUECAT_API_KEY not set — RevenueCat not initialised');
    }
    return;
  }
  if (__DEV__) {
    Purchases.setLogLevel(LOG_LEVEL.DEBUG);
  }
  Purchases.configure({ apiKey });
}

export async function getSubscriptionStatus(): Promise<SubscriptionStatus> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];
    if (entitlement) {
      return {
        isPremium: true,
        entitlement: 'premium',
        expiresAt: entitlement.expirationDate ?? undefined,
      };
    }
    return { isPremium: false, entitlement: 'free' };
  } catch {
    return { isPremium: false, entitlement: 'free' };
  }
}

export async function getOfferings(): Promise<PurchasesOffering | null> {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current;
  } catch {
    return null;
  }
}

export async function purchasePackage(pkg: PurchasesPackage): Promise<PurchaseResult> {
  try {
    await Purchases.purchasePackage(pkg);
    return { success: true, cancelled: false };
  } catch (e: unknown) {
    const err = e as { userCancelled?: boolean; message?: string; code?: number };
    if (err.userCancelled) {
      return { success: false, cancelled: true };
    }
    return {
      success: false,
      cancelled: false,
      error: err.message ?? 'Purchase failed',
    };
  }
}

export async function restorePurchases(): Promise<SubscriptionStatus> {
  try {
    await Purchases.restorePurchases();
    return getSubscriptionStatus();
  } catch {
    return { isPremium: false, entitlement: 'free' };
  }
}

export async function identifyUser(userId: string): Promise<void> {
  try {
    await Purchases.logIn(userId);
  } catch {
    // Non-fatal — analytics association fails silently
  }
}
