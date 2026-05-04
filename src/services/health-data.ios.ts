import AppleHealthKit, {
  HealthKitPermissions,
  HealthValue,
} from 'react-native-health';
import { logAuditEvent } from './audit-log';
import type { HealthWeightSample, HealthPermissions } from '../types';

const permissions: HealthKitPermissions = {
  permissions: {
    read: [
      AppleHealthKit.Constants.Permissions.Weight,
      AppleHealthKit.Constants.Permissions.Steps,
      AppleHealthKit.Constants.Permissions.ActiveEnergyBurned,
    ],
    write: [AppleHealthKit.Constants.Permissions.Weight],
  },
};

// ─── Availability ───────────────────────────────────────

export async function isHealthDataAvailable(): Promise<boolean> {
  return new Promise((resolve) => {
    AppleHealthKit.isAvailable((err, available) => {
      resolve(!err && available);
    });
  });
}

// ─── Permissions ────────────────────────────────────────

export async function requestHealthPermissions(): Promise<HealthPermissions> {
  return new Promise((resolve) => {
    AppleHealthKit.initHealthKit(permissions, (error) => {
      if (error) {
        resolve({ weight: false });
        return;
      }
      // HealthKit doesn't tell you which specific permissions were granted
      // After initHealthKit succeeds, we assume weight permission was granted
      resolve({ weight: true });
    });
  });
}

export async function getHealthPermissionStatus(): Promise<HealthPermissions> {
  // HealthKit doesn't expose a "check permission" API —
  // we can only know after initHealthKit. Re-init is idempotent.
  return requestHealthPermissions();
}

// ─── Read Weight ────────────────────────────────────────

export async function getWeightSamples(
  startDate: Date,
  endDate: Date
): Promise<HealthWeightSample[]> {
  return new Promise((resolve) => {
    try {
      AppleHealthKit.getWeightSamples(
        {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          ascending: false,
          unit: AppleHealthKit.Constants.Units.gram,
        },
        (err, results: HealthValue[]) => {
          if (err || !results) {
            resolve([]);
            return;
          }
          logAuditEvent('PHI_READ', 'healthkit_weight');
          resolve(
            results.map((r) => ({
              value: r.value / 1000, // grams → kg
              date: r.startDate || r.endDate || new Date().toISOString(),
              source: 'HealthKit',
            }))
          );
        }
      );
    } catch {
      resolve([]);
    }
  });
}

export async function getLatestWeight(): Promise<HealthWeightSample | null> {
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const samples = await getWeightSamples(thirtyDaysAgo, now);
  return samples.length > 0 ? samples[0] : null;
}

// ─── Write Weight ───────────────────────────────────────

export async function saveWeight(
  weightKg: number,
  date: Date
): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      AppleHealthKit.saveWeight(
        {
          value: weightKg * 2.20462, // kg → lbs (HealthKit saveWeight expects lbs)
          startDate: date.toISOString(),
        },
        (err) => {
          if (!err) {
            logAuditEvent('PHI_WRITE', 'healthkit_weight');
          }
          resolve(!err);
        }
      );
    } catch {
      resolve(false);
    }
  });
}

// ─── Read Steps ─────────────────────────────────────────────

export async function getStepsToday(): Promise<number | null> {
  return new Promise((resolve) => {
    try {
      const now = new Date();
      const startOfDay = new Date(now);
      startOfDay.setHours(0, 0, 0, 0);

      AppleHealthKit.getStepCount(
        {
          startDate: startOfDay.toISOString(),
          endDate: now.toISOString(),
        },
        (err, result: HealthValue) => {
          if (err || !result) {
            resolve(null);
            return;
          }
          logAuditEvent('PHI_READ', 'healthkit_steps');
          resolve(Math.round(result.value));
        }
      );
    } catch {
      resolve(null);
    }
  });
}

// ─── Read Active Calories ────────────────────────────────

export async function getActiveCaloriesToday(): Promise<number | null> {
  return new Promise((resolve) => {
    try {
      const now = new Date();
      const startOfDay = new Date(now);
      startOfDay.setHours(0, 0, 0, 0);

      AppleHealthKit.getActiveEnergyBurned(
        {
          startDate: startOfDay.toISOString(),
          endDate: now.toISOString(),
          includeManuallyAdded: true,
        },
        (err, results: HealthValue[]) => {
          if (err || !results) {
            resolve(null);
            return;
          }
          logAuditEvent('PHI_READ', 'healthkit_active_calories');
          const total = results.reduce((sum, r) => sum + r.value, 0);
          resolve(Math.round(total));
        }
      );
    } catch {
      resolve(null);
    }
  });
}
