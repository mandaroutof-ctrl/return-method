/**
 * AuthContext — Supabase session state for the whole app
 *
 * Provides: session, user, loading, signOut
 * Wrap RootLayout with <AuthProvider> so all screens can read auth state.
 */

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  getCurrentSession,
  onAuthStateChange,
  signOut as supabaseSignOut,
} from '../services/user-auth';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  /** True while the initial session is being loaded from AsyncStorage */
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  loading: true,
  signOut: async () => {},
});

/**
 * Hard cap on how long `loading` can stay true. If Supabase is unreachable
 * (paused free-tier project, network failure, hung token refresh) the
 * listener may never fire — without this fallback the splash wedges forever.
 */
const AUTH_LOADING_TIMEOUT_MS = 3000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let didResolveLoading = false;
    const stopLoadingOnce = () => {
      if (didResolveLoading) return;
      didResolveLoading = true;
      setLoading(false);
    };

    // Immediate read from AsyncStorage — typically resolves in milliseconds
    getCurrentSession()
      .then((s) => {
        setSession(s);
        stopLoadingOnce();
      })
      .catch(stopLoadingOnce);

    // Hard fallback — guarantees `loading` resolves even if Supabase is down
    const fallback = setTimeout(stopLoadingOnce, AUTH_LOADING_TIMEOUT_MS);

    // Listen for sign-in / sign-out / token refresh after initial load
    const unsubscribe = onAuthStateChange((newSession) => {
      setSession(newSession);
      stopLoadingOnce();
    });

    return () => {
      clearTimeout(fallback);
      unsubscribe();
    };
  }, []);

  async function signOut() {
    await supabaseSignOut();
    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{ session, user: session?.user ?? null, loading, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
