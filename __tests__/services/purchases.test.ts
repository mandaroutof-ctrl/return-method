/**
 * purchases.ts — Tests
 *
 * Mocks react-native-purchases so no real RevenueCat calls are made.
 */

import {
  getSubscriptionStatus,
  purchasePackage,
  restorePurchases,
  identifyUser,
  initPurchases,
} from '../../src/services/purchases';

// ─── Mocks ────────────────────────────────────────────────

const mockConfigure = jest.fn();
const mockGetCustomerInfo = jest.fn();
const mockGetOfferings = jest.fn();
const mockPurchasePackage = jest.fn();
const mockRestorePurchases = jest.fn();
const mockLogIn = jest.fn();
const mockSetLogLevel = jest.fn();

jest.mock('react-native-purchases', () => ({
  __esModule: true,
  default: {
    configure: (...args: unknown[]) => mockConfigure(...args),
    getCustomerInfo: (...args: unknown[]) => mockGetCustomerInfo(...args),
    getOfferings: (...args: unknown[]) => mockGetOfferings(...args),
    purchasePackage: (...args: unknown[]) => mockPurchasePackage(...args),
    restorePurchases: (...args: unknown[]) => mockRestorePurchases(...args),
    logIn: (...args: unknown[]) => mockLogIn(...args),
    setLogLevel: (...args: unknown[]) => mockSetLogLevel(...args),
  },
  LOG_LEVEL: { DEBUG: 'debug' },
}));

// ─── Helpers ──────────────────────────────────────────────

function makeCustomerInfo(entitlements: Record<string, unknown>) {
  return { entitlements: { active: entitlements } };
}

// ─── getSubscriptionStatus ────────────────────────────────

describe('getSubscriptionStatus', () => {
  it('returns isPremium: false when no active entitlement', async () => {
    mockGetCustomerInfo.mockResolvedValue(makeCustomerInfo({}));
    const status = await getSubscriptionStatus();
    expect(status.isPremium).toBe(false);
    expect(status.entitlement).toBe('free');
  });

  it('returns isPremium: true when premium entitlement is active', async () => {
    mockGetCustomerInfo.mockResolvedValue(
      makeCustomerInfo({ premium: { expirationDate: null } })
    );
    const status = await getSubscriptionStatus();
    expect(status.isPremium).toBe(true);
    expect(status.entitlement).toBe('premium');
  });

  it('returns expiresAt when entitlement has expiration date', async () => {
    const expiry = '2027-01-01T00:00:00.000Z';
    mockGetCustomerInfo.mockResolvedValue(
      makeCustomerInfo({ premium: { expirationDate: expiry } })
    );
    const status = await getSubscriptionStatus();
    expect(status.expiresAt).toBe(expiry);
  });

  it('returns entitlement: free when not premium', async () => {
    mockGetCustomerInfo.mockResolvedValue(makeCustomerInfo({}));
    const status = await getSubscriptionStatus();
    expect(status.entitlement).toBe('free');
  });

  it('returns entitlement: premium when active', async () => {
    mockGetCustomerInfo.mockResolvedValue(
      makeCustomerInfo({ premium: { expirationDate: null } })
    );
    const status = await getSubscriptionStatus();
    expect(status.entitlement).toBe('premium');
  });

  it('returns isPremium: false when getCustomerInfo throws', async () => {
    mockGetCustomerInfo.mockRejectedValue(new Error('Network error'));
    const status = await getSubscriptionStatus();
    expect(status.isPremium).toBe(false);
  });
});

// ─── purchasePackage ──────────────────────────────────────

describe('purchasePackage', () => {
  const fakePkg = { identifier: 'annual' } as Parameters<typeof purchasePackage>[0];

  it('returns { success: true } on successful purchase', async () => {
    mockPurchasePackage.mockResolvedValue({ customerInfo: makeCustomerInfo({ premium: {} }) });
    const result = await purchasePackage(fakePkg);
    expect(result.success).toBe(true);
    expect(result.cancelled).toBe(false);
  });

  it('returns { cancelled: true } when user cancels', async () => {
    mockPurchasePackage.mockRejectedValue({ userCancelled: true });
    const result = await purchasePackage(fakePkg);
    expect(result.cancelled).toBe(true);
    expect(result.success).toBe(false);
  });

  it('returns { error: string } when purchase fails', async () => {
    mockPurchasePackage.mockRejectedValue({ userCancelled: false, message: 'Payment failed' });
    const result = await purchasePackage(fakePkg);
    expect(result.success).toBe(false);
    expect(result.cancelled).toBe(false);
    expect(result.error).toBe('Payment failed');
  });
});

// ─── restorePurchases ──────────────────────────────────────

describe('restorePurchases', () => {
  it('returns updated status with isPremium: true after restore', async () => {
    mockRestorePurchases.mockResolvedValue(undefined);
    mockGetCustomerInfo.mockResolvedValue(
      makeCustomerInfo({ premium: { expirationDate: null } })
    );
    const status = await restorePurchases();
    expect(status.isPremium).toBe(true);
  });

  it('returns isPremium: false if no restorable purchases', async () => {
    mockRestorePurchases.mockResolvedValue(undefined);
    mockGetCustomerInfo.mockResolvedValue(makeCustomerInfo({}));
    const status = await restorePurchases();
    expect(status.isPremium).toBe(false);
  });
});

// ─── identifyUser ─────────────────────────────────────────

describe('identifyUser', () => {
  it('calls Purchases.logIn with correct userId', async () => {
    mockLogIn.mockResolvedValue(undefined);
    await identifyUser('user-abc');
    expect(mockLogIn).toHaveBeenCalledWith('user-abc');
  });
});

// ─── initPurchases ────────────────────────────────────────

describe('initPurchases', () => {
  it('calls Purchases.configure with REVENUECAT_API_KEY', async () => {
    process.env.EXPO_PUBLIC_REVENUECAT_API_KEY = 'test_key_123';
    await initPurchases();
    expect(mockConfigure).toHaveBeenCalledWith(
      expect.objectContaining({ apiKey: 'test_key_123' })
    );
    delete process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;
  });
});
