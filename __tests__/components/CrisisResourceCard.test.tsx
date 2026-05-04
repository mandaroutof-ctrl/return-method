/**
 * P2.2 — CrisisResourceCard "I'm OK" dismiss
 * TDD: tests written before implementation.
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { CrisisResourceCard } from '../../src/components/ui/CrisisResourceCard';

jest.mock('../../src/theme/ThemeContext', () => ({
  useTheme: () => ({
    colors: {
      surface: '#FFFFFF',
      secondary: '#1A6B5A',
      textPrimary: '#1A1A1A',
      textSecondary: '#555555',
      textTertiary: '#888888',
    },
  }),
}));

describe('CrisisResourceCard', () => {
  it('renders without onDismiss (backward compat)', () => {
    const { getByText } = render(<CrisisResourceCard />);
    expect(getByText(/things are really hard/i)).toBeTruthy();
  });

  it('does NOT render "I\'m OK" button when onDismiss is undefined', () => {
    const { queryByText } = render(<CrisisResourceCard />);
    expect(queryByText("I'm OK")).toBeNull();
  });

  it('renders "I\'m OK" button when onDismiss is provided', () => {
    const onDismiss = jest.fn();
    const { getByText } = render(<CrisisResourceCard onDismiss={onDismiss} />);
    expect(getByText("I'm OK")).toBeTruthy();
  });

  it('calls onDismiss when "I\'m OK" is tapped', () => {
    const onDismiss = jest.fn();
    const { getByText } = render(<CrisisResourceCard onDismiss={onDismiss} />);
    fireEvent.press(getByText("I'm OK"));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
