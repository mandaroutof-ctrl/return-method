/**
 * User Authentication Service — Supabase email/password + Apple Sign-In
 *
 * Wraps Supabase Auth with typed results and audit logging.
 * The existing biometric/session-timeout auth (auth.ts) remains active
 * as a second layer on top of Supabase session auth.
 */

import { Platform } from 'react-native';
import type { Session, User, AuthError } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { logAuditEvent } from './audit-log';

// ─── Result type ─────────────────────────────────────────

export interface AuthResult {
  success: boolean;
  user?: User;
  session?: Session;
  error?: string;
}

// ─── Email / Password ─────────────────────────────────────

export async function signUpWithEmail(
  email: string,
  password: string
): Promise<AuthResult> {
  try {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { success: false, error: friendlyError(error) };

    logAuditEvent('AUTH_SUCCESS', undefined, 'email_signup');
    return { success: true, user: data.user ?? undefined, session: data.session ?? undefined };
  } catch {
    return { success: false, error: 'Could not connect. Check your connection and try again.' };
  }
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthResult> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, error: friendlyError(error) };

    logAuditEvent('AUTH_SUCCESS', undefined, 'email_signin');
    return { success: true, user: data.user, session: data.session };
  } catch {
    return { success: false, error: 'Could not connect. Check your connection and try again.' };
  }
}

// ─── Apple Sign-In ────────────────────────────────────────

export async function signInWithApple(): Promise<AuthResult> {
  if (Platform.OS !== 'ios') {
    return { success: false, error: 'Apple Sign-In is only available on iOS.' };
  }

  try {
    // Dynamic import to avoid bundling on Android
    const AppleAuthentication = await import('expo-apple-authentication');

    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    if (!credential.identityToken) {
      return { success: false, error: 'Apple did not return an identity token.' };
    }

    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'apple',
      token: credential.identityToken,
    });

    if (error) return { success: false, error: friendlyError(error) };

    logAuditEvent('AUTH_SUCCESS', undefined, 'apple_signin');
    return { success: true, user: data.user, session: data.session };
  } catch (err: unknown) {
    // User cancelled Apple dialog — not an error
    if (typeof err === 'object' && err !== null && 'code' in err) {
      const code = (err as { code: string }).code;
      if (code === 'ERR_REQUEST_CANCELED') {
        return { success: false, error: '' }; // silent cancel
      }
    }
    return { success: false, error: 'Apple Sign-In failed. Please try again.' };
  }
}

// ─── Session ──────────────────────────────────────────────

export async function getCurrentSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getCurrentUser(): Promise<User | null> {
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
  logAuditEvent('AUTH_SUCCESS', undefined, 'sign_out');
}

/**
 * Subscribe to auth state changes (session created, refreshed, destroyed).
 * Returns an unsubscribe function — call it on component unmount.
 */
export function onAuthStateChange(
  callback: (session: Session | null) => void
): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}

// ─── Helpers ──────────────────────────────────────────────

function friendlyError(error: AuthError): string {
  const msg = error.message.toLowerCase();
  if (msg.includes('invalid login') || msg.includes('invalid credentials')) {
    return 'Incorrect email or password.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Check your email and click the confirmation link first.';
  }
  if (msg.includes('user already registered') || msg.includes('already been registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (msg.includes('password')) {
    return 'Password must be at least 6 characters.';
  }
  if (msg.includes('rate limit')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return error.message;
}
