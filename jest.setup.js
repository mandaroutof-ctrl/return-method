// Mock @supabase/supabase-js globally so createClient doesn't throw on empty URLs in tests.
// Individual test files that need specific supabase behavior use their own jest.mock() which overrides this.
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    auth: {
      signInWithPassword: jest.fn(),
      signUp: jest.fn(),
      signOut: jest.fn(),
      getSession: jest.fn(),
      getUser: jest.fn(() => Promise.resolve({ data: { user: null }, error: null })),
      signInWithIdToken: jest.fn(),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
    },
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      upsert: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      single: jest.fn(() => Promise.resolve({ data: null, error: null })),
      maybeSingle: jest.fn(() => Promise.resolve({ data: null, error: null })),
    })),
  })),
}));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock expo-constants
jest.mock('expo-constants', () => ({
  expoConfig: {
    extra: {
      apiUrl: 'http://localhost:3001',
    },
  },
}));

// Mock expo-linear-gradient
jest.mock('expo-linear-gradient', () => {
  const { View } = require('react-native');
  return {
    LinearGradient: View,
  };
});

// Mock react-native-reanimated (manual mock — avoids worklets native module)
jest.mock('react-native-reanimated', () => {
  const { View, Pressable } = require('react-native');
  return {
    __esModule: true,
    default: {
      View,
      Text: require('react-native').Text,
      createAnimatedComponent: (component) => component || View,
      call: () => {},
      Value: jest.fn(),
      event: jest.fn(),
      add: jest.fn(),
      eq: jest.fn(),
      set: jest.fn(),
      cond: jest.fn(),
      interpolate: jest.fn(),
      Extrapolate: { CLAMP: jest.fn() },
    },
    useSharedValue: jest.fn((init) => ({ value: init })),
    useAnimatedStyle: jest.fn(() => ({})),
    withSpring: jest.fn((val) => val),
    withTiming: jest.fn((val) => val),
    withDelay: jest.fn((_, val) => val),
    withSequence: jest.fn((...vals) => vals[0]),
    withRepeat: jest.fn((val) => val),
    Easing: {
      linear: jest.fn(),
      ease: jest.fn(),
      bezier: jest.fn(),
    },
    createAnimatedComponent: (component) => component || View,
    useReducedMotion: jest.fn(() => false),
    FadeIn: { duration: jest.fn().mockReturnThis(), delay: jest.fn().mockReturnValue({ duration: jest.fn().mockReturnThis() }) },
    FadeInDown: { duration: jest.fn().mockReturnValue({ delay: jest.fn().mockReturnThis() }) },
    FadeOut: { duration: jest.fn().mockReturnThis() },
    SlideInDown: { springify: jest.fn().mockReturnValue({ damping: jest.fn().mockReturnValue({ stiffness: jest.fn().mockReturnThis() }) }) },
    SlideOutDown: { duration: jest.fn().mockReturnThis() },
    SlideInRight: { duration: jest.fn().mockReturnThis() },
    SlideOutLeft: { duration: jest.fn().mockReturnThis() },
    Layout: { springify: jest.fn().mockReturnThis() },
  };
});

// Mock react-native-worklets
jest.mock('react-native-worklets', () => ({}));

// Mock react-native-mmkv (in-memory store for tests)
jest.mock('react-native-mmkv', () => {
  class MockMMKV {
    constructor() {
      this._store = new Map();
    }
    set(key, value) { this._store.set(key, value); }
    getString(key) { return this._store.get(key); }
    delete(key) { this._store.delete(key); }
    getAllKeys() { return Array.from(this._store.keys()); }
    clearAll() { this._store.clear(); }
  }
  return { MMKV: MockMMKV };
});

// Mock expo-secure-store (in-memory keychain for tests)
jest.mock('expo-secure-store', () => {
  const store = new Map();
  return {
    getItemAsync: jest.fn((key) => Promise.resolve(store.get(key) || null)),
    setItemAsync: jest.fn((key, value) => { store.set(key, value); return Promise.resolve(); }),
    deleteItemAsync: jest.fn((key) => { store.delete(key); return Promise.resolve(); }),
  };
});

// Mock expo-file-system
jest.mock('expo-file-system', () => ({
  documentDirectory: '/mock/documents/',
  writeAsStringAsync: jest.fn(() => Promise.resolve()),
}));

// Mock expo-sharing
jest.mock('expo-sharing', () => ({
  shareAsync: jest.fn(() => Promise.resolve()),
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
}));

// Mock react-native-health (iOS HealthKit)
jest.mock('react-native-health', () => ({
  __esModule: true,
  default: {
    isAvailable: jest.fn((cb) => cb(null, true)),
    initHealthKit: jest.fn((permissions, cb) => cb(null)),
    getWeightSamples: jest.fn((options, cb) =>
      cb(null, [
        { value: 75000, startDate: '2026-03-09T10:00:00.000Z', endDate: '2026-03-09T10:00:00.000Z' },
      ])
    ),
    saveWeight: jest.fn((options, cb) => cb(null)),
    getStepCount: jest.fn((options, cb) => cb(null, { value: 5432 })),
    Constants: {
      Permissions: { Weight: 'Weight', Steps: 'Steps' },
      Units: { gram: 'gram' },
    },
  },
}));

// Mock react-native-health-connect (Android)
jest.mock('react-native-health-connect', () => ({
  initialize: jest.fn(() => Promise.resolve(true)),
  requestPermission: jest.fn(() =>
    Promise.resolve([
      { recordType: 'WeightRecord', accessType: 'read' },
      { recordType: 'WeightRecord', accessType: 'write' },
    ])
  ),
  getGrantedPermissions: jest.fn(() =>
    Promise.resolve([
      { recordType: 'WeightRecord', accessType: 'read' },
      { recordType: 'WeightRecord', accessType: 'write' },
    ])
  ),
  readRecords: jest.fn(() =>
    Promise.resolve({
      records: [
        { weight: { inKilograms: 75 }, time: '2026-03-09T10:00:00.000Z' },
      ],
    })
  ),
  insertRecords: jest.fn(() => Promise.resolve()),
}));

// Mock expo-crypto
jest.mock('expo-crypto', () => {
  const crypto = require('crypto');
  return {
    randomUUID: jest.fn(() => crypto.randomUUID()),
    getRandomBytes: jest.fn((count) => new Uint8Array(crypto.randomBytes(count))),
    digestStringAsync: jest.fn((algorithm, data) => {
      const hash = crypto.createHash('sha256').update(data).digest('hex');
      return Promise.resolve(hash);
    }),
    CryptoDigestAlgorithm: {
      SHA256: 'SHA-256',
      SHA384: 'SHA-384',
      SHA512: 'SHA-512',
    },
  };
});

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  setNotificationChannelAsync: jest.fn(() => Promise.resolve()),
  scheduleNotificationAsync: jest.fn(() => Promise.resolve('mock-notification-id')),
  cancelAllScheduledNotificationsAsync: jest.fn(() => Promise.resolve()),
  cancelScheduledNotificationAsync: jest.fn(() => Promise.resolve()),
  getAllScheduledNotificationsAsync: jest.fn(() => Promise.resolve([])),
  AndroidImportance: { DEFAULT: 3, HIGH: 4, LOW: 2, MAX: 5, MIN: 1 },
  SchedulableTriggerInputTypes: { CALENDAR: 1, TIME_INTERVAL: 2, DAILY: 3, WEEKLY: 4, DATE: 5 },
}));

// Mock expo-local-authentication
jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(() => Promise.resolve(true)),
  isEnrolledAsync: jest.fn(() => Promise.resolve(true)),
  authenticateAsync: jest.fn(() => Promise.resolve({ success: true })),
  SecurityLevel: { NONE: 0, SECRET: 1, BIOMETRIC: 2 },
  AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
}));

// Mock react-native-purchases (RevenueCat) — prevents native module errors in tests
jest.mock('react-native-purchases', () => ({
  __esModule: true,
  default: {
    configure: jest.fn(),
    getCustomerInfo: jest.fn().mockResolvedValue({ entitlements: { active: {} } }),
    getOfferings: jest.fn().mockResolvedValue({ current: null }),
    purchasePackage: jest.fn(),
    restorePurchases: jest.fn(),
    logIn: jest.fn(),
    setLogLevel: jest.fn(),
  },
  LOG_LEVEL: { DEBUG: 'debug', VERBOSE: 'verbose', INFO: 'info', WARN: 'warn', ERROR: 'error' },
}));
