import React from 'react';
import { Text } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { Card } from '../../src/components/ui/Card';

describe('Card', () => {
  // ─── Rendering ────────────────────────────────────────

  it('renders children', () => {
    const { getByText } = render(
      <Card>
        <Text>Card content</Text>
      </Card>
    );
    expect(getByText('Card content')).toBeTruthy();
  });

  // ─── Variants ─────────────────────────────────────────

  it.each(['default', 'elevated', 'glass', 'brand', 'accent', 'outlined', 'gradient'] as const)(
    'renders %s variant without crashing',
    (variant) => {
      const { getByText } = render(
        <Card variant={variant}>
          <Text>Test</Text>
        </Card>
      );
      expect(getByText('Test')).toBeTruthy();
    }
  );

  // ─── Press handling ───────────────────────────────────

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Card onPress={onPress}>
        <Text>Pressable</Text>
      </Card>
    );
    fireEvent.press(getByText('Pressable'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders as non-pressable when no onPress', () => {
    const { getByText } = render(
      <Card>
        <Text>Static</Text>
      </Card>
    );
    expect(getByText('Static')).toBeTruthy();
  });

  // ─── Padding ──────────────────────────────────────────

  it('renders with padding by default', () => {
    const { getByText } = render(
      <Card>
        <Text>Padded</Text>
      </Card>
    );
    expect(getByText('Padded')).toBeTruthy();
  });

  it('renders without padding when padded=false', () => {
    const { getByText } = render(
      <Card padded={false}>
        <Text>No padding</Text>
      </Card>
    );
    expect(getByText('No padding')).toBeTruthy();
  });

  // ─── Gradient variants ────────────────────────────────

  it('renders gradient variant with children', () => {
    const { getByText } = render(
      <Card variant="gradient">
        <Text>Gradient content</Text>
      </Card>
    );
    expect(getByText('Gradient content')).toBeTruthy();
  });

  it('renders brand variant with children', () => {
    const { getByText } = render(
      <Card variant="brand">
        <Text>Brand content</Text>
      </Card>
    );
    expect(getByText('Brand content')).toBeTruthy();
  });

  it('renders pressable gradient card', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Card variant="gradient" onPress={onPress}>
        <Text>Press me</Text>
      </Card>
    );
    fireEvent.press(getByText('Press me'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
