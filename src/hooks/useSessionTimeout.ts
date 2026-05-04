import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { router } from 'expo-router';
import { updateLastActive, shouldRequireAuth } from '../services/auth';

/**
 * Monitors app state changes to enforce 15-minute idle session timeout.
 * When the app returns from background and the session has expired,
 * redirects to the auth screen for re-authentication.
 */
export function useSessionTimeout() {
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, []);

  async function handleAppStateChange(nextAppState: AppStateStatus) {
    if (appState.current === 'active' && nextAppState.match(/inactive|background/)) {
      // App going to background — save timestamp
      await updateLastActive();
    }

    if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
      // App returning to foreground — check if session expired
      const needsAuth = await shouldRequireAuth();
      if (needsAuth) {
        router.replace('/auth');
      }
    }

    appState.current = nextAppState;
  }
}
