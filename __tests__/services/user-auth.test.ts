/**
 * user-auth.ts — Tests
 *
 * Mocks @supabase/supabase-js so no real network calls are made.
 */

import {
  signInWithEmail,
  signUpWithEmail,
  signInWithApple,
  signOut,
  getCurrentSession,
  getCurrentUser,
  onAuthStateChange,
} from '../../src/services/user-auth';

// ─── Mocks ───────────────────────────────────────────────

const mockSignInWithPassword = jest.fn();
const mockSignUp = jest.fn();
const mockSignOut = jest.fn();
const mockGetSession = jest.fn();
const mockGetUser = jest.fn();
const mockSignInWithIdToken = jest.fn();
const mockOnAuthStateChange = jest.fn();

jest.mock('../../src/services/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: (...args: unknown[]) => mockSignInWithPassword(...args),
      signUp: (...args: unknown[]) => mockSignUp(...args),
      signOut: (...args: unknown[]) => mockSignOut(...args),
      getSession: (...args: unknown[]) => mockGetSession(...args),
      getUser: (...args: unknown[]) => mockGetUser(...args),
      signInWithIdToken: (...args: unknown[]) => mockSignInWithIdToken(...args),
      onAuthStateChange: (...args: unknown[]) => mockOnAuthStateChange(...args),
    },
  },
  isSupabaseConfigured: () => true,
}));

jest.mock('../../src/services/audit-log', () => ({
  logAuditEvent: jest.fn(),
}));

const mockSession = { user: { id: 'user-1', email: 'test@example.com' }, access_token: 'tok' };

// ─── signInWithEmail ──────────────────────────────────────

describe('signInWithEmail', () => {
  it('returns success + session on valid credentials', async () => {
    mockSignInWithPassword.mockResolvedValueOnce({ data: { user: mockSession.user, session: mockSession }, error: null });
    const result = await signInWithEmail('test@example.com', 'password123');
    expect(result.success).toBe(true);
    expect(result.user?.email).toBe('test@example.com');
    expect(result.session).toBeDefined();
  });

  it('returns friendly error for invalid credentials', async () => {
    mockSignInWithPassword.mockResolvedValueOnce({ data: {}, error: { message: 'Invalid login credentials' } });
    const result = await signInWithEmail('test@example.com', 'wrong');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Incorrect email or password.');
  });

  it('returns friendly error for rate limit', async () => {
    mockSignInWithPassword.mockResolvedValueOnce({ data: {}, error: { message: 'rate limit exceeded' } });
    const result = await signInWithEmail('test@example.com', 'p');
    expect(result.success).toBe(false);
    expect(result.error).toContain('Too many attempts');
  });

  it('returns connection error when network throws', async () => {
    mockSignInWithPassword.mockRejectedValueOnce(new Error('Network error'));
    const result = await signInWithEmail('test@example.com', 'pass');
    expect(result.success).toBe(false);
    expect(result.error).toContain('connection');
  });
});

// ─── signUpWithEmail ──────────────────────────────────────

describe('signUpWithEmail', () => {
  it('returns success + session when email confirmation not required', async () => {
    mockSignUp.mockResolvedValueOnce({ data: { user: mockSession.user, session: mockSession }, error: null });
    const result = await signUpWithEmail('new@example.com', 'password123');
    expect(result.success).toBe(true);
    expect(result.user).toBeDefined();
  });

  it('returns success with null session when email confirmation required', async () => {
    mockSignUp.mockResolvedValueOnce({ data: { user: mockSession.user, session: null }, error: null });
    const result = await signUpWithEmail('new@example.com', 'password123');
    expect(result.success).toBe(true);
    expect(result.session).toBeUndefined();
  });

  it('returns friendly error when email already registered', async () => {
    mockSignUp.mockResolvedValueOnce({ data: {}, error: { message: 'User already registered' } });
    const result = await signUpWithEmail('existing@example.com', 'pass123');
    expect(result.success).toBe(false);
    expect(result.error).toContain('already exists');
  });

  it('returns friendly error for weak password', async () => {
    mockSignUp.mockResolvedValueOnce({ data: {}, error: { message: 'Password should be at least 6 characters' } });
    const result = await signUpWithEmail('new@example.com', '12');
    expect(result.success).toBe(false);
    expect(result.error).toContain('6 characters');
  });
});

// ─── signInWithApple ──────────────────────────────────────

// Platform.OS is 'ios' by default in jest-expo; no mock manipulation needed.
// We test the Android rejection path by mocking the Platform module.
jest.mock('react-native', () => {
  const rn = jest.requireActual('react-native');
  return rn;
});

describe('signInWithApple', () => {
  it('returns iOS-only error when called on android', async () => {
    // Patch Platform.OS for this test only
    const Platform = require('react-native').Platform;
    const original = Platform.OS;
    Platform.OS = 'android';
    const result = await signInWithApple();
    Platform.OS = original;
    expect(result.success).toBe(false);
    expect(result.error).toContain('iOS');
  });
});

// ─── signOut ──────────────────────────────────────────────

describe('signOut', () => {
  it('calls supabase.auth.signOut', async () => {
    mockSignOut.mockResolvedValueOnce({ error: null });
    await signOut();
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });
});

// ─── getCurrentSession ────────────────────────────────────

describe('getCurrentSession', () => {
  it('returns session when one exists', async () => {
    mockGetSession.mockResolvedValueOnce({ data: { session: mockSession } });
    const session = await getCurrentSession();
    expect(session).toEqual(mockSession);
  });

  it('returns null when no session', async () => {
    mockGetSession.mockResolvedValueOnce({ data: { session: null } });
    const session = await getCurrentSession();
    expect(session).toBeNull();
  });
});

// ─── getCurrentUser ───────────────────────────────────────

describe('getCurrentUser', () => {
  it('returns user when signed in', async () => {
    mockGetUser.mockResolvedValueOnce({ data: { user: mockSession.user } });
    const user = await getCurrentUser();
    expect(user?.email).toBe('test@example.com');
  });

  it('returns null when not signed in', async () => {
    mockGetUser.mockResolvedValueOnce({ data: { user: null } });
    const user = await getCurrentUser();
    expect(user).toBeNull();
  });
});

// ─── onAuthStateChange ────────────────────────────────────

describe('onAuthStateChange', () => {
  it('calls callback when auth state changes', () => {
    const unsubscribeMock = jest.fn();
    const subscriptionMock = { unsubscribe: unsubscribeMock };
    mockOnAuthStateChange.mockImplementationOnce((cb: (event: string, session: unknown) => void) => {
      cb('SIGNED_IN', mockSession);
      return { data: { subscription: subscriptionMock } };
    });

    const callback = jest.fn();
    const unsubscribe = onAuthStateChange(callback);

    expect(callback).toHaveBeenCalledWith(mockSession);
    unsubscribe();
    expect(unsubscribeMock).toHaveBeenCalled();
  });
});
