/**
 * P2.4 — Onboarding Question Count Audit (5 max before value)
 * TDD: tests written before implementation.
 */

import { createDeferredFields } from '../../src/services/progressive-profile';

// Mock all native modules the onboarding component depends on
jest.mock('expo-router', () => ({ router: { replace: jest.fn() } }));
jest.mock('expo-crypto', () => ({ randomUUID: jest.fn(() => 'test-uuid') }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: 'SafeAreaView',
}));
jest.mock('react-native-svg', () => ({
  Svg: 'Svg', Path: 'Path', Circle: 'Circle', Polygon: 'Polygon',
  Defs: 'Defs', LinearGradient: 'LinearGradient', Stop: 'Stop', Ellipse: 'Ellipse',
}));
jest.mock('../../src/services/storage', () => ({
  saveProfile: jest.fn(),
  markOnboardingComplete: jest.fn(),
}));
jest.mock('../../src/services/auth', () => ({
  isBiometricAvailable: jest.fn(() => Promise.resolve(false)),
  setAuthEnabled: jest.fn(),
}));
jest.mock('../../src/theme/ThemeContext', () => ({
  useTheme: () => ({ colors: {} }),
}));

import { TOTAL_QUESTIONS } from '../../app/onboarding/index';

// ─── TOTAL_QUESTIONS ─────────────────────────────────────

describe('Onboarding step count', () => {
  it('TOTAL_QUESTIONS equals 9', () => {
    expect(TOTAL_QUESTIONS).toBe(9);
  });
});

// ─── Progressive Profile — timing deferred field ──────────

describe('createDeferredFields', () => {
  it('includes a timing-related deferred field', () => {
    const fields = createDeferredFields();
    const timingField = fields.find(
      (f) => f.field === 'wakeTime' || f.field === 'firstMealTime'
    );
    expect(timingField).toBeDefined();
  });

  it('timing field is scheduled for Day 2', () => {
    const fields = createDeferredFields();
    const timingField = fields.find(
      (f) => f.field === 'wakeTime' || f.field === 'firstMealTime'
    );
    expect(timingField?.promptDay).toBe(2);
  });

  it('timing field starts uncollected', () => {
    const fields = createDeferredFields();
    const timingField = fields.find(
      (f) => f.field === 'wakeTime' || f.field === 'firstMealTime'
    );
    expect(timingField?.collected).toBe(false);
  });
});
