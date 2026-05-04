export type WeightUnit = 'kg' | 'lbs';

export function kgToLbs(kg: number): number {
  return Math.round(kg * 2.20462 * 10) / 10;
}

export function lbsToKg(lbs: number): number {
  return Math.round(lbs / 2.20462 * 10) / 10;
}

export function displayWeight(valueInKg: number, unit: WeightUnit): number {
  return unit === 'lbs' ? kgToLbs(valueInKg) : valueInKg;
}

export function formatWeight(valueInKg: number, unit: WeightUnit): string {
  return `${displayWeight(valueInKg, unit)} ${unit}`;
}

export function toKg(value: number, unit: WeightUnit): number {
  return unit === 'lbs' ? lbsToKg(value) : value;
}

export const WEIGHT_VALIDATION = {
  kg: { min: 30, max: 300 },
  lbs: { min: 66, max: 660 },
} as const;
