import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '../../src/components/ui/Button';

describe('Button', () => {
  const onPress = jest.fn();

  beforeEach(() => {
    onPress.mockClear();
  });

  // ─── Rendering ────────────────────────────────────────

  it('renders with title text', () => {
    const { getByText } = render(<Button title="Continue" onPress={onPress} />);
    expect(getByText('Continue')).toBeTruthy();
  });

  it('renders icon when provided', () => {
    const { getByText } = render(<Button title="Next" onPress={onPress} icon="→" />);
    expect(getByText('→')).toBeTruthy();
    expect(getByText('Next')).toBeTruthy();
  });

  // ─── Press handling ───────────────────────────────────

  it('calls onPress when pressed', () => {
    const { getByText } = render(<Button title="Submit" onPress={onPress} />);
    fireEvent.press(getByText('Submit'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', () => {
    const { getByText } = render(
      <Button title="Submit" onPress={onPress} disabled />
    );
    fireEvent.press(getByText('Submit'));
    expect(onPress).not.toHaveBeenCalled();
  });

  // ─── Variants ─────────────────────────────────────────

  it.each(['primary', 'secondary', 'outline', 'ghost', 'accent'] as const)(
    'renders %s variant without crashing',
    (variant) => {
      const { getByText } = render(
        <Button title="Test" onPress={onPress} variant={variant} />
      );
      expect(getByText('Test')).toBeTruthy();
    }
  );

  // ─── Sizes ────────────────────────────────────────────

  it.each(['sm', 'md', 'lg'] as const)(
    'renders %s size without crashing',
    (size) => {
      const { getByText } = render(
        <Button title="Test" onPress={onPress} size={size} />
      );
      expect(getByText('Test')).toBeTruthy();
    }
  );

  // ─── Full width ───────────────────────────────────────

  it('renders full width variant', () => {
    const { getByText } = render(
      <Button title="Full Width" onPress={onPress} fullWidth />
    );
    expect(getByText('Full Width')).toBeTruthy();
  });
});
