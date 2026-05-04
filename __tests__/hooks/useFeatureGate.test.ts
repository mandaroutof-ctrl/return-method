/**
 * useFeatureGate — Tests
 */

import { renderHook } from '@testing-library/react-native';
import { useFeatureGate } from '../../src/hooks/useFeatureGate';

// ─── Mocks ────────────────────────────────────────────────

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

let mockIsPremium = false;
jest.mock('../../src/context/SubscriptionContext', () => ({
  useSubscription: () => ({ isPremium: mockIsPremium }),
}));

jest.mock('../../src/services/analytics', () => ({
  trackEvent: jest.fn(),
}));

// ─── Tests ────────────────────────────────────────────────

describe('useFeatureGate', () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('returns allowed: true for any feature when isPremium: true', () => {
    mockIsPremium = true;
    const { result } = renderHook(() => useFeatureGate('lessons_extended'));
    expect(result.current.allowed).toBe(true);
  });

  it('returns allowed: false for gated features when isPremium: false', () => {
    mockIsPremium = false;
    const { result } = renderHook(() => useFeatureGate('coach_unlimited'));
    expect(result.current.allowed).toBe(false);
  });

  it('showPaywall navigates to /paywall with source param', () => {
    mockIsPremium = false;
    const { result } = renderHook(() => useFeatureGate('photo_meal_logging'));
    result.current.showPaywall('meal_photo');
    expect(mockPush).toHaveBeenCalledWith('/paywall?source=meal_photo');
  });

  it('returns allowed: true for all premium features when subscribed', () => {
    mockIsPremium = true;
    const features = [
      'lessons_extended',
      'photo_meal_logging',
      'coach_unlimited',
      'healthkit_sync',
      'pattern_insights',
      'cycle_tracking',
    ] as const;
    for (const feature of features) {
      const { result } = renderHook(() => useFeatureGate(feature));
      expect(result.current.allowed).toBe(true);
    }
  });
});
