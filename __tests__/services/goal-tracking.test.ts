import {
  checkGoalStatus,
  getTransitionOptions,
} from '../../src/services/goal-tracking';
import type { GoalStatus } from '../../src/types';

describe('Goal Tracking', () => {
  describe('checkGoalStatus', () => {
    it('marks achieved when current weight is at or below target', () => {
      const result = checkGoalStatus(70, 70);
      expect(result.achieved).toBe(true);
      expect(result.withinRange).toBe(true);
    });

    it('marks achieved when current weight is below target', () => {
      const result = checkGoalStatus(69, 70);
      expect(result.achieved).toBe(true);
    });

    it('marks within range when within 1kg of target', () => {
      const result = checkGoalStatus(70.5, 70);
      expect(result.achieved).toBe(false);
      expect(result.withinRange).toBe(true);
      expect(result.difference).toBeCloseTo(0.5, 1);
    });

    it('not within range when more than 1kg from target', () => {
      const result = checkGoalStatus(72, 70);
      expect(result.achieved).toBe(false);
      expect(result.withinRange).toBe(false);
      expect(result.difference).toBe(2);
    });

    it('calculates correct difference', () => {
      const result = checkGoalStatus(75, 70);
      expect(result.difference).toBe(5);
    });
  });

  describe('getTransitionOptions', () => {
    it('returns all three options when within range', () => {
      const status: GoalStatus = {
        achieved: false,
        withinRange: true,
        currentWeight: 70.5,
        targetWeight: 70,
        difference: 0.5,
      };
      const options = getTransitionOptions(status);
      expect(options).toContain('new_target');
      expect(options).toContain('maintenance');
      expect(options).toContain('body_composition');
    });

    it('returns empty array when not within range', () => {
      const status: GoalStatus = {
        achieved: false,
        withinRange: false,
        currentWeight: 75,
        targetWeight: 70,
        difference: 5,
      };
      const options = getTransitionOptions(status);
      expect(options).toEqual([]);
    });
  });
});
