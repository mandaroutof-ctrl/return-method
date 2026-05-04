---
name: tdd-workflow
description: Test-driven development workflow for ReturnMethod
---

# TDD Workflow — ReturnMethod

## The Cycle
1. **RED:** Write a failing test that describes the desired behavior
2. **GREEN:** Write the minimum code to make it pass
3. **REFACTOR:** Clean up both test and implementation

## Setup
```bash
# Install test dependencies (if not already)
npm install --save-dev jest @testing-library/react-native @testing-library/jest-native jest-expo

# Run a single test
npx jest __tests__/services/storage.test.ts

# Run tests matching a pattern
npx jest --testPathPattern="health-data"

# Run with coverage
npx jest --coverage
```

## Test File Convention
```
__tests__/
  services/
    storage.test.ts
    onboarding-algorithm.test.ts
    coach.test.ts
    health-data.test.ts
  components/
    Card.test.tsx
    Button.test.tsx
  screens/
    onboarding.test.tsx
    home.test.tsx
  data/
    lessons.test.ts
```

## What to Test (Priority Order)
1. **Services first** — pure logic, no UI, highest value
   - `onboarding-algorithm.ts`: BMR calculation, deficit, protein targets
   - `storage.ts`: CRUD operations, data integrity
   - `health-data.ts`: unified service, permission handling
2. **Data integrity** — lesson content, decision flows, craving data
3. **Components** — render, interaction, accessibility
4. **Screens** — integration tests, navigation flows

## Test Patterns

### Service Test
```typescript
describe('OnboardingAlgorithm', () => {
  it('calculates BMR using Mifflin-St Jeor for male', () => {
    const result = calculateBMR({ weight: 85, height: 178, age: 35, sex: 'male' });
    expect(result).toBeCloseTo(1783.5, 0);
  });

  it('applies 22% deficit correctly', () => {
    const bmr = 1800;
    const deficit = applyDeficit(bmr, 0.22);
    expect(deficit).toBe(1404);
  });
});
```

### Component Test
```typescript
describe('Card', () => {
  it('renders with correct variant styling', () => {
    const { getByTestId } = render(<Card variant="glass" testID="card" />);
    expect(getByTestId('card')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(<Card onPress={onPress} testID="card" />);
    fireEvent.press(getByTestId('card'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
```

## Rules
- NEVER run the full test suite during development — run single files
- Mock AsyncStorage and native modules (HealthKit, etc.)
- Test behavior, not implementation details
- Each test should be independent — no shared state between tests
- Name tests as sentences: "it calculates BMR for female with activity factor"
- Keep tests close to the code they test

## When Writing New Features
1. Write the test file FIRST
2. Run it — confirm it fails (RED)
3. Implement the feature
4. Run the test — confirm it passes (GREEN)
5. Refactor if needed
6. Run `npx tsc --noEmit` to verify types
7. Commit

## User-Foods Mock Pattern (Sprint 17 — IMPORTANT)

When writing tests for any service or component that transitively imports `user-foods.ts` (which uses MMKV, a native module), you must mock it or Jest will throw a native module init error.

**Affected files:** any test that imports `food-database`, `coach`, `FoodSearch`, or any file that calls `searchFoods()`.

**Pattern to add at the top of the test file:**
```ts
jest.mock('../../src/services/user-foods', () => ({
  getUserFoods: () => [],
  userFoodToFoodItem: (f: unknown) => f,
}));
```

**Files already using this pattern:**
- `__tests__/services/food-database.test.ts`
- `__tests__/services/coach.test.ts`
- `__tests__/services/coach-crisis.test.ts`
- `__tests__/components/FoodSearch.test.tsx`

If a new test fails with `Cannot find native module 'MMKV'` or similar, add this mock.

## Sources
- Martin Fowler: Test-Driven Development (Red-Green-Refactor)
- Claude Code Best Practices: "Give Claude a way to verify its work"
