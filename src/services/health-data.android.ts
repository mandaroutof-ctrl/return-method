import {
  initialize,
  requestPermission,
  getGrantedPermissions,
  readRecords,
  insertRecords,
} from 'react-native-health-connect';
import { logAuditEvent } from './audit-log';
import type { HealthWeightSample, HealthPermissions } from '../types';

const WEIGHT_PERMISSIONS = [
  { accessType: 'read' as const, recordType: 'Weight' as const },
  { accessType: 'write' as const, recordType: 'Weight' as const },
];

const STEPS_PERMISSIONS = [
  { accessType: 'read' as const, recordType: 'Steps' as const },
];

const CALORIES_PERMISSIONS = [
  { accessType: 'read' as const, recordType: 'ActiveCaloriesBurned' as const },
];

// ─── Availability ───────────────────────────────────────

export async function isHealthDataAvailable(): Promise<boolean> {
  try {
    const initialized = await initialize();
    return initialized;
  } catch {
    return false;
  }
}

// ─── Permissions ────────────────────────────────────────

export async function requestHealthPermissions(): Promise<HealthPermissions> {
  try {
    await initialize();
    const granted = await requestPermission(WEIGHT_PERMISSIONS);
    const hasWeight = granted.some(
      (p) => p.recordType === 'Weight' && p.accessType === 'read'
    );
    return { weight: hasWeight };
  } catch {
    return { weight: false };
  }
}

export async function getHealthPermissionStatus(): Promise<HealthPermissions> {
  try {
    await initialize();
    const granted = await getGrantedPermissions();
    const hasWeight = granted.some(
      (p) => p.recordType === 'Weight' && p.accessType === 'read'
    );
    return { weight: hasWeight };
  } catch {
    return { weight: false };
  }
}

// ─── Read Weight ────────────────────────────────────────

export async function getWeightSamples(
  startDate: Date,
  endDate: Date
): Promise<HealthWeightSample[]> {
  try {
    await initialize();
    const result = await readRecords('Weight', {
      timeRangeFilter: {
        operator: 'between',
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
      },
    });
    logAuditEvent('PHI_READ', 'health_connect_weight');
    return result.records.map((r) => ({
      value: r.weight?.inKilograms ?? 0,
      date: r.time ?? new Date().toISOString(),
      source: 'Health Connect',
    }));
  } catch {
    return [];
  }
}

export async function getLatestWeight(): Promise<HealthWeightSample | null> {
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const samples = await getWeightSamples(thirtyDaysAgo, now);
  // Sort by date descending, return most recent
  samples.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return samples.length > 0 ? samples[0] : null;
}

// ─── Write Weight ───────────────────────────────────────

export async function saveWeight(
  weightKg: number,
  date: Date
): Promise<boolean> {
  try {
    await initialize();
    await insertRecords([
      {
        recordType: 'Weight',
        weight: { value: weightKg, unit: 'kilograms' },
        time: date.toISOString(),
      },
    ]);
    logAuditEvent('PHI_WRITE', 'health_connect_weight');
    return true;
  } catch {
    return false;
  }
}

// ─── Read Steps ─────────────────────────────────────────────

export async function getStepsToday(): Promise<number | null> {
  try {
    await initialize();
    await requestPermission(STEPS_PERMISSIONS);
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const result = await readRecords('Steps', {
      timeRangeFilter: {
        operator: 'between',
        startTime: startOfDay.toISOString(),
        endTime: now.toISOString(),
      },
    });
    logAuditEvent('PHI_READ', 'health_connect_steps');
    const total = result.records.reduce(
      (sum, r) => sum + ((r as { count?: number }).count ?? 0),
      0
    );
    return total;
  } catch {
    return null;
  }
}

// ─── Read Active Calories ────────────────────────────────

export async function getActiveCaloriesToday(): Promise<number | null> {
  try {
    await initialize();
    await requestPermission(CALORIES_PERMISSIONS);
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const result = await readRecords('ActiveCaloriesBurned', {
      timeRangeFilter: {
        operator: 'between',
        startTime: startOfDay.toISOString(),
        endTime: now.toISOString(),
      },
    });
    logAuditEvent('PHI_READ', 'health_connect_active_calories');
    const total = result.records.reduce(
      (sum, r) => sum + ((r as { energy?: { inKilocalories?: number } }).energy?.inKilocalories ?? 0),
      0
    );
    return Math.round(total);
  } catch {
    return null;
  }
}
