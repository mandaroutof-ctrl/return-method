import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors, type AppColors } from './tokens';

// ─── Types ─────────────────────────────────────────────────

export type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeContextValue {
  /** Current resolved color palette */
  colors: AppColors;
  /** Whether dark mode is currently active */
  isDark: boolean;
  /** User's theme preference */
  themeMode: ThemeMode;
  /** Update the theme preference */
  setThemeMode: (mode: ThemeMode) => void;
}

// ─── Storage ───────────────────────────────────────────────

const THEME_STORAGE_KEY = 'rm_theme_mode';

async function loadThemeMode(): Promise<ThemeMode> {
  try {
    const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // Fallback to system
  }
  return 'system';
}

async function saveThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Non-critical — preference won't persist
  }
}

// ─── Context ───────────────────────────────────────────────

const ThemeContext = createContext<ThemeContextValue>({
  colors: lightColors,
  isDark: false,
  themeMode: 'system',
  setThemeMode: () => {},
});

// ─── Provider ──────────────────────────────────────────────

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadThemeMode().then((mode) => {
      setThemeModeState(mode);
      setLoaded(true);
    });
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    saveThemeMode(mode);
  }, []);

  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');

  const currentColors = isDark ? darkColors : lightColors;

  // Don't render until preference is loaded to avoid flash
  if (!loaded) return null;

  return (
    <ThemeContext.Provider
      value={{
        colors: currentColors,
        isDark,
        themeMode,
        setThemeMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────────

/**
 * Access the current theme colors and mode.
 * Use this instead of importing `colors` from tokens for theme-aware components.
 */
export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
