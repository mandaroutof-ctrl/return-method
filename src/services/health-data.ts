/**
 * Health Data — Web / Expo Go stub
 *
 * On iOS, the bundler resolves health-data.ios.ts instead.
 * On Android, it resolves health-data.android.ts instead.
 * This file is the fallback for web and Expo Go where native health APIs
 * are unavailable.
 */
import type { HealthWeightSample, HealthPermissions } from '../types';

export async function isHealthDataAvailable(): Promise<boolean> {
  return false;
}

export async function requestHealthPermissions(): Promise<HealthPermissions> {
  return { weight: false };
}

export async function getHealthPermissionStatus(): Promise<HealthPermissions> {
  return { weight: false };
}

export async function getWeightSamples(
  _startDate: Date,
  _endDate: Date
): Promise<HealthWeightSample[]> {
  return [];
}

export async function getLatestWeight(): Promise<HealthWeightSample | null> {
  return null;
}

export async function saveWeight(
  _weightKg: number,
  _date: Date
): Promise<boolean> {
  return false;
}

export async function getStepsToday(): Promise<number | null> {
  return null;
}

export async function getActiveCaloriesToday(): Promise<number | null> {
  return null;
}
