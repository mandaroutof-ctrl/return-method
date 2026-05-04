/**
 * P2.3 — AI Disclosure in Coach Welcome
 * TDD: tests written before implementation.
 */

import { WELCOME_MESSAGE } from '../../app/(tabs)/coach';

describe('WELCOME_MESSAGE', () => {
  it('includes the phrase "I\'m an AI"', () => {
    expect(WELCOME_MESSAGE.content).toContain("I'm an AI");
  });

  it('includes "not a human"', () => {
    expect(WELCOME_MESSAGE.content).toContain('not a human');
  });

  it('still includes "no judgement" (regression)', () => {
    expect(WELCOME_MESSAGE.content).toContain('no judgement');
  });

  it('still ends with "What is on your mind?" (regression)', () => {
    expect(WELCOME_MESSAGE.content.trim()).toMatch(/What is on your mind\?$/);
  });
});
