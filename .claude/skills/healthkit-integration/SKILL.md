---
name: healthkit-integration
description: Apple HealthKit and Google Health Connect integration guide for ReturnMethod
---

# HealthKit / Health Connect Integration — ReturnMethod

## Architecture Overview
Two platform-specific native libraries behind a unified TypeScript service layer.

**IMPORTANT:** Requires custom development client (expo-dev-client). Will NOT work in Expo Go.

## Libraries

### iOS — Apple HealthKit
```
npm install react-native-health
# OR (TypeScript-first alternative):
npm install @kingstinct/react-native-healthkit
```

### Android — Google Health Connect
```
npm install react-native-health-connect
```

## Expo Config Plugin Setup

### app.json additions
```json
{
  "expo": {
    "plugins": [
      ["react-native-health", {
        "healthSharePermission": "ReturnMethod reads your health data to track your progress",
        "healthUpdatePermission": "ReturnMethod saves your weight entries to Apple Health"
      }]
    ],
    "ios": {
      "infoPlist": {
        "NSHealthShareUsageDescription": "ReturnMethod reads your health data to track your wellness journey",
        "NSHealthUpdateUsageDescription": "ReturnMethod saves weight entries to Apple Health"
      }
    },
    "android": {
      "permissions": [
        "android.permission.health.READ_STEPS",
        "android.permission.health.READ_WEIGHT",
        "android.permission.health.WRITE_WEIGHT",
        "android.permission.health.READ_SLEEP",
        "android.permission.health.READ_HEART_RATE",
        "android.permission.health.READ_ACTIVE_CALORIES_BURNED"
      ]
    }
  }
}
```

## Data Types for ReturnMethod

| Metric | iOS HealthKit | Android Health Connect | Priority |
|--------|---------------|----------------------|----------|
| Weight | `HKQuantityTypeIdentifierBodyMass` | `WeightRecord` | P0 — core |
| Steps | `HKQuantityTypeIdentifierStepCount` | `StepsRecord` | P1 |
| Active Calories | `HKQuantityTypeIdentifierActiveEnergyBurned` | `ActiveCaloriesBurnedRecord` | P1 |
| Sleep | `HKCategoryTypeIdentifierSleepAnalysis` | `SleepSessionRecord` | P2 |
| Heart Rate | `HKQuantityTypeIdentifierHeartRate` | `HeartRateRecord` | P3 |

## Unified Service Pattern

Create `src/services/health-data.ts`:

```typescript
import { Platform } from 'react-native';

interface HealthDataService {
  isAvailable(): Promise<boolean>;
  requestPermissions(dataTypes: HealthDataType[]): Promise<boolean>;
  getWeight(startDate: Date, endDate: Date): Promise<WeightEntry[]>;
  saveWeight(value: number, date: Date): Promise<void>;
  getSteps(startDate: Date, endDate: Date): Promise<number>;
  getSleep(startDate: Date, endDate: Date): Promise<SleepEntry[]>;
}

// Platform-specific implementations
const service: HealthDataService = Platform.select({
  ios: () => require('./health-data.ios').default,
  android: () => require('./health-data.android').default,
  default: () => require('./health-data.stub').default,
})();
```

## Permission UX Rules (Empathy-First)
1. Explain WHY each permission is needed BEFORE the system dialog
2. Request one category at a time, not bulk
3. App MUST work fully without health data — graceful degradation
4. "Connect Health Data" should be optional, not required in onboarding
5. Show a preview of what the user will see before requesting
6. If denied, never nag — offer to reconnect in Settings only

## Testing
- iOS: Test on physical device (HealthKit not available in Simulator by default)
- Android: Health Connect app must be installed on device
- Create mock service (`health-data.stub.ts`) for web/testing

## Build After Install
```bash
npx expo prebuild
npx expo run:ios    # or eas build --profile development
npx expo run:android
```
