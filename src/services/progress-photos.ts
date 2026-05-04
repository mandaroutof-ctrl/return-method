/**
 * Progress Photos Service — Encrypted local storage for body photos
 *
 * HIPAA compliance:
 * - Photos stay on device (no cloud upload)
 * - Metadata stored in MMKV encrypted storage
 * - Photo files stored via expo-image-picker's app directory
 *
 * Privacy: always emphasize "stored only on your device"
 */

import { secureSetItem, secureGetItem, secureDeleteItem } from './secure-storage';
import { logAuditEvent } from './audit-log';
import type { ProgressPhoto } from '../types';

const STORAGE_KEY = 'rm_progress_photos';

function generateId(): string {
  return 'photo_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ─── CRUD ───────────────────────────────────────────────

export async function saveProgressPhoto(
  photo: Omit<ProgressPhoto, 'id' | 'createdAt'>
): Promise<ProgressPhoto> {
  const newPhoto: ProgressPhoto = {
    ...photo,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };

  const existing = await getProgressPhotos();
  existing.push(newPhoto);
  secureSetItem(STORAGE_KEY, JSON.stringify(existing));
  logAuditEvent('PHI_WRITE', STORAGE_KEY);

  return newPhoto;
}

export async function getProgressPhotos(): Promise<ProgressPhoto[]> {
  const data = secureGetItem(STORAGE_KEY);
  if (data) logAuditEvent('PHI_READ', STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export async function getPhotosByMonth(yearMonth: string): Promise<ProgressPhoto[]> {
  const photos = await getProgressPhotos();
  return photos.filter((p) => p.date.startsWith(yearMonth));
}

export async function deleteProgressPhoto(id: string): Promise<void> {
  const photos = await getProgressPhotos();
  const filtered = photos.filter((p) => p.id !== id);
  secureSetItem(STORAGE_KEY, JSON.stringify(filtered));
  logAuditEvent('PHI_DELETE', STORAGE_KEY);
}

// ─── Comparison ─────────────────────────────────────────

export function getComparisonPair(
  photos: ProgressPhoto[],
  type: 'front' | 'side'
): { earliest: ProgressPhoto; latest: ProgressPhoto } | null {
  const typed = photos.filter((p) => p.type === type);
  if (typed.length < 2) return null;

  const sorted = [...typed].sort((a, b) => a.date.localeCompare(b.date));
  return {
    earliest: sorted[0],
    latest: sorted[sorted.length - 1],
  };
}
