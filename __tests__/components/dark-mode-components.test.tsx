/**
 * Dark mode — migrated components render tests
 * Verifies that all recently migrated components render without error
 * in both light and dark themes.
 */

import React from 'react';
import { render } from '@testing-library/react-native';

jest.mock('../../src/theme/ThemeContext', () => ({
  useTheme: jest.fn(),
}));

import { useTheme } from '../../src/theme/ThemeContext';
import { ProgressRing } from '../../src/components/ui/ProgressRing';
import { DiagramRenderer } from '../../src/components/diagrams/DiagramRenderer';
import { PlateSection } from '../../src/components/diagrams/PlateSection';
import { RhythmBlock } from '../../src/components/diagrams/RhythmBlock';

const mockUseTheme = useTheme as jest.MockedFunction<typeof useTheme>;

// ─── Shared theme fixtures ────────────────────────────────

const LIGHT = {
  background: '#FFFFFF',
  surface: '#F8F8F8',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#F0F0F0',
  brand: '#1A6B5A',
  brandLight: '#E8F4F1',
  accent: '#E67E22',
  accentLight: '#FDF0E7',
  border: '#E0E0E0',
  textPrimary: '#1A1A1A',
  textSecondary: '#555555',
  textTertiary: '#888888',
  textInverse: '#FFFFFF',
} as const;

const DARK = {
  background: '#121212',
  surface: '#1E1E1E',
  surfaceElevated: '#2A2A2A',
  surfaceMuted: '#2E2E2E',
  brand: '#2ECC9A',
  brandLight: '#1A3D33',
  accent: '#F0A050',
  accentLight: '#3D2A14',
  border: '#333333',
  textPrimary: '#F0F0F0',
  textSecondary: '#AAAAAA',
  textTertiary: '#777777',
  textInverse: '#121212',
} as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function setColors(colors: any) {
  mockUseTheme.mockReturnValue({ colors, isDark: false, themeMode: 'system', setThemeMode: jest.fn() });
}

describe('Dark mode — migrated components', () => {
  // ─── ProgressRing ────────────────────────────────────

  it('ProgressRing renders without error in light mode', () => {
    setColors(LIGHT);
    expect(() => render(<ProgressRing progress={0.5} />)).not.toThrow();
  });

  it('ProgressRing renders without error in dark mode', () => {
    setColors(DARK);
    expect(() => render(<ProgressRing progress={0.5} />)).not.toThrow();
  });

  // ─── DiagramRenderer ─────────────────────────────────

  it('DiagramRenderer renders without error in light mode', () => {
    setColors(LIGHT);
    expect(() => render(<DiagramRenderer type="return_rule" />)).not.toThrow();
  });

  it('DiagramRenderer renders without error in dark mode', () => {
    setColors(DARK);
    expect(() => render(<DiagramRenderer type="return_rule" />)).not.toThrow();
  });

  // ─── PlateSection ─────────────────────────────────────

  it('PlateSection renders without error in light mode', () => {
    setColors(LIGHT);
    expect(() =>
      render(<PlateSection number="1" label="Protein" detail="1-2 palms" size="large" />)
    ).not.toThrow();
  });

  it('PlateSection renders without error in dark mode', () => {
    setColors(DARK);
    expect(() =>
      render(<PlateSection number="1" label="Protein" detail="1-2 palms" size="large" />)
    ).not.toThrow();
  });

  // ─── RhythmBlock ──────────────────────────────────────

  it('RhythmBlock renders without error in light mode', () => {
    setColors(LIGHT);
    expect(() =>
      render(<RhythmBlock label="Morning" detail="Clean, calm" time="Wake" variant="light" />)
    ).not.toThrow();
  });

  it('RhythmBlock renders without error in dark mode', () => {
    setColors(DARK);
    expect(() =>
      render(<RhythmBlock label="Morning" detail="Clean, calm" time="Wake" variant="light" />)
    ).not.toThrow();
  });
});
