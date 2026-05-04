/**
 * ReturnMethod Design Tokens — 2026 Refresh
 *
 * Breaking from clinic/slimming branding.
 * Calm, premium, nature-inspired with 2026 sensibility:
 * teal-sage primary, warm terracotta accent, soft depth.
 * No hype, no urgency, no motivation pressure.
 */

export const lightColors = {
  // Core palette — warm neutrals, soft depth
  background: '#F7F6F2',
  surface: '#FFFFFF',
  surfaceElevated: '#F0EFEA',
  surfaceMuted: '#E8E7E2',

  // Glass effect
  glass: 'rgba(255, 255, 255, 0.72)',
  glassBorder: 'rgba(255, 255, 255, 0.45)',

  // Text hierarchy
  textPrimary: '#1C1C1A',
  textSecondary: '#5C5C58',
  textTertiary: '#9C9C96',
  textInverse: '#FFFFFF',

  // Brand — deep teal-sage (fresh, not clinical, not spa)
  brand: '#1A6B5A',
  brandLight: '#E2F0EC',
  brandMuted: '#3D8B7A',
  brandSubtle: '#D1E8E2',

  // Accent — warm terracotta (human, approachable)
  accent: '#E08A52',
  accentLight: '#FDF0E6',
  accentMuted: '#D4956C',

  // Secondary — dusty blue (for data/charts/progress)
  secondary: '#5B7DB8',
  secondaryLight: '#E8EEF6',

  // Satiety indicators (NEVER used for morality)
  satietyHigh: '#3D8B7A',
  satietyMedium: '#E08A52',
  satietyLight: '#D4A373',

  // Functional
  success: '#3D8B7A',
  warning: '#E08A52',
  error: '#C25555',
  errorLight: '#FCEAEA',
  info: '#5B7DB8',

  // Borders
  border: '#E5E4DF',
  borderFocused: '#1A6B5A',

  // Overlays
  overlay: 'rgba(28, 28, 26, 0.5)',
  overlayLight: 'rgba(28, 28, 26, 0.15)',
} as const;

export const darkColors: { [K in keyof typeof lightColors]: string } = {
  // Core palette — deep, warm, calm dark backgrounds
  background: '#1A1A18',
  surface: '#252522',
  surfaceElevated: '#2E2E2A',
  surfaceMuted: '#333330',

  // Glass effect
  glass: 'rgba(37, 37, 34, 0.85)',
  glassBorder: 'rgba(255, 255, 255, 0.08)',

  // Text hierarchy — inverted
  textPrimary: '#EFEEEA',
  textSecondary: '#A8A8A2',
  textTertiary: '#6E6E68',
  textInverse: '#1C1C1A',

  // Brand — teal-sage lifted for dark backgrounds
  brand: '#3D9E87',
  brandLight: '#1A302B',
  brandMuted: '#5BB8A2',
  brandSubtle: '#1F3A33',

  // Accent — terracotta warmed up for dark
  accent: '#E9A574',
  accentLight: '#2E231A',
  accentMuted: '#D4956C',

  // Secondary — dusty blue lifted
  secondary: '#7B9DD8',
  secondaryLight: '#1E2A3A',

  // Satiety indicators
  satietyHigh: '#5BB8A2',
  satietyMedium: '#E9A574',
  satietyLight: '#D4A373',

  // Functional
  success: '#5BB8A2',
  warning: '#E9A574',
  error: '#E87070',
  errorLight: '#2E1A1A',
  info: '#7B9DD8',

  // Borders
  border: '#3A3A36',
  borderFocused: '#3D9E87',

  // Overlays
  overlay: 'rgba(0, 0, 0, 0.6)',
  overlayLight: 'rgba(255, 255, 255, 0.06)',
} as const;

export type AppColors = { [K in keyof typeof lightColors]: string };

/**
 * Default colors export — light mode.
 * For theme-aware components, use `useTheme().colors` from ThemeContext instead.
 * This export exists for backward compatibility with existing screens.
 */
export const colors = lightColors;

/**
 * Gradient presets — used with expo-linear-gradient
 * Each gradient is an array of color stops [start, end] or [start, mid, end]
 */
export const gradients = {
  // Brand gradients — teal-sage depth
  brandSoft: ['#1A6B5A', '#2A8F76'] as const,
  brandDeep: ['#0F4F42', '#1A6B5A', '#3D8B7A'] as const,
  brandHero: ['#0F4F42', '#1A6B5A'] as const,

  // Warm gradients — terracotta warmth
  warmSoft: ['#E08A52', '#E9A574'] as const,
  warmSunset: ['#E08A52', '#D4956C', '#C8A88A'] as const,

  // Surface gradients — subtle depth on cards and backgrounds
  surfaceGlow: ['rgba(26, 107, 90, 0.06)', 'rgba(26, 107, 90, 0.0)'] as const,
  surfaceWarm: ['rgba(224, 138, 82, 0.05)', 'rgba(224, 138, 82, 0.0)'] as const,
  surfaceMist: ['#F7F6F2', '#FFFFFF'] as const,

  // Header gradients — screen top fade
  headerBrand: ['#0F4F42', '#1A6B5A', '#E2F0EC'] as const,
  headerWarm: ['#E08A52', '#FDF0E6', '#F7F6F2'] as const,

  // Glass overlay — frosted depth
  glassFrost: ['rgba(255, 255, 255, 0.9)', 'rgba(255, 255, 255, 0.6)'] as const,
  glassDark: ['rgba(28, 28, 26, 0.8)', 'rgba(28, 28, 26, 0.4)'] as const,

  // Card gradients — for GradientActionCards on Home
  brandCard: ['#0F4F42', '#1A6B5A', '#2A8F76'] as const,
  secondaryDeep: ['#3D5A96', '#5B7DB8', '#7B9DD8'] as const,
  warmDeep: ['#C67040', '#E08A52', '#E9A574'] as const,

  // Tab bar
  tabBarFrost: ['rgba(247, 246, 242, 0.92)', 'rgba(247, 246, 242, 0.98)'] as const,
} as const;

export const spacing = {
  /** 4px */
  xs: 4,
  /** 8px */
  sm: 8,
  /** 12px */
  md: 12,
  /** 16px */
  base: 16,
  /** 20px */
  lg: 20,
  /** 24px */
  xl: 24,
  /** 32px */
  '2xl': 32,
  /** 40px */
  '3xl': 40,
  /** 48px */
  '4xl': 48,
  /** 64px */
  '5xl': 64,
} as const;

export const typography = {
  heading: {
    fontFamily: 'System',
    sizes: {
      hero: { fontSize: 32, lineHeight: 40, fontWeight: '700' as const, letterSpacing: -0.5 },
      h1: { fontSize: 26, lineHeight: 34, fontWeight: '700' as const, letterSpacing: -0.3 },
      h2: { fontSize: 22, lineHeight: 30, fontWeight: '600' as const, letterSpacing: -0.2 },
      h3: { fontSize: 18, lineHeight: 26, fontWeight: '600' as const },
    },
  },
  body: {
    fontFamily: 'System',
    sizes: {
      lg: { fontSize: 17, lineHeight: 26, fontWeight: '400' as const },
      md: { fontSize: 15, lineHeight: 24, fontWeight: '400' as const },
      sm: { fontSize: 13, lineHeight: 20, fontWeight: '400' as const },
      xs: { fontSize: 11, lineHeight: 16, fontWeight: '400' as const },
    },
  },
  label: {
    fontFamily: 'System',
    sizes: {
      lg: { fontSize: 15, lineHeight: 20, fontWeight: '600' as const },
      md: { fontSize: 13, lineHeight: 18, fontWeight: '600' as const },
      sm: { fontSize: 11, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.5, textTransform: 'uppercase' as const },
    },
  },
} as const;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
} as const;

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 5,
  },
  glow: {
    shadowColor: '#1A6B5A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 3,
  },
} as const;

export const animation = {
  duration: {
    fast: 150,
    normal: 250,
    slow: 400,
    entrance: 350,
  },
  spring: {
    gentle: { damping: 20, stiffness: 150, mass: 1 },
    bouncy: { damping: 12, stiffness: 200, mass: 0.8 },
    snappy: { damping: 20, stiffness: 300, mass: 0.5 },
  },
  scale: {
    pressed: 0.96,
    active: 1.02,
  },
} as const;
