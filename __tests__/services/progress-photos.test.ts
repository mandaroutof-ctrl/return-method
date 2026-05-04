import {
  saveProgressPhoto,
  getProgressPhotos,
  getPhotosByMonth,
  deleteProgressPhoto,
  getComparisonPair,
} from '../../src/services/progress-photos';
import type { ProgressPhoto } from '../../src/types';

// Mock secure storage
jest.mock('../../src/services/secure-storage', () => {
  let store: Record<string, string> = {};
  return {
    secureSetItem: (key: string, value: string) => { store[key] = value; },
    secureGetItem: (key: string) => store[key] ?? null,
    secureDeleteItem: (key: string) => { delete store[key]; },
    secureGetAllKeys: () => Object.keys(store),
    _reset: () => { store = {}; },
  };
});

jest.mock('../../src/services/audit-log', () => ({
  logAuditEvent: jest.fn(),
}));

const { _reset } = require('../../src/services/secure-storage');

beforeEach(() => {
  _reset();
});

describe('Progress Photos Service', () => {
  describe('saveProgressPhoto + getProgressPhotos', () => {
    it('saves and retrieves a photo', async () => {
      const saved = await saveProgressPhoto({
        date: '2026-04-01',
        type: 'front',
        uri: 'file:///photo1.jpg',
        weight: 75,
      });
      expect(saved.id).toBeTruthy();
      expect(saved.createdAt).toBeTruthy();

      const photos = await getProgressPhotos();
      expect(photos).toHaveLength(1);
      expect(photos[0].uri).toBe('file:///photo1.jpg');
      expect(photos[0].type).toBe('front');
    });

    it('saves multiple photos', async () => {
      await saveProgressPhoto({ date: '2026-04-01', type: 'front', uri: 'file:///p1.jpg' });
      await saveProgressPhoto({ date: '2026-04-01', type: 'side', uri: 'file:///p2.jpg' });
      await saveProgressPhoto({ date: '2026-04-15', type: 'front', uri: 'file:///p3.jpg' });

      const photos = await getProgressPhotos();
      expect(photos).toHaveLength(3);
    });
  });

  describe('getPhotosByMonth', () => {
    it('filters photos by month', async () => {
      await saveProgressPhoto({ date: '2026-03-15', type: 'front', uri: 'file:///march.jpg' });
      await saveProgressPhoto({ date: '2026-04-01', type: 'front', uri: 'file:///april.jpg' });

      const marchPhotos = await getPhotosByMonth('2026-03');
      expect(marchPhotos).toHaveLength(1);
      expect(marchPhotos[0].uri).toBe('file:///march.jpg');

      const aprilPhotos = await getPhotosByMonth('2026-04');
      expect(aprilPhotos).toHaveLength(1);
    });
  });

  describe('deleteProgressPhoto', () => {
    it('deletes a photo by id', async () => {
      const saved = await saveProgressPhoto({ date: '2026-04-01', type: 'front', uri: 'file:///p1.jpg' });
      await saveProgressPhoto({ date: '2026-04-02', type: 'side', uri: 'file:///p2.jpg' });

      await deleteProgressPhoto(saved.id);

      const photos = await getProgressPhotos();
      expect(photos).toHaveLength(1);
      expect(photos[0].uri).toBe('file:///p2.jpg');
    });
  });

  describe('getComparisonPair', () => {
    it('returns earliest and latest of same type', () => {
      const photos: ProgressPhoto[] = [
        { id: '1', date: '2026-01-15', type: 'front', uri: 'f1.jpg', createdAt: '2026-01-15T10:00:00Z' },
        { id: '2', date: '2026-02-15', type: 'front', uri: 'f2.jpg', createdAt: '2026-02-15T10:00:00Z' },
        { id: '3', date: '2026-03-15', type: 'front', uri: 'f3.jpg', createdAt: '2026-03-15T10:00:00Z' },
        { id: '4', date: '2026-02-15', type: 'side', uri: 's1.jpg', createdAt: '2026-02-15T10:00:00Z' },
      ];

      const pair = getComparisonPair(photos, 'front');
      expect(pair).not.toBeNull();
      expect(pair!.earliest.id).toBe('1');
      expect(pair!.latest.id).toBe('3');
    });

    it('returns null when fewer than 2 photos of same type', () => {
      const photos: ProgressPhoto[] = [
        { id: '1', date: '2026-01-15', type: 'front', uri: 'f1.jpg', createdAt: '2026-01-15T10:00:00Z' },
        { id: '2', date: '2026-02-15', type: 'side', uri: 's1.jpg', createdAt: '2026-02-15T10:00:00Z' },
      ];

      expect(getComparisonPair(photos, 'front')).toBeNull();
      expect(getComparisonPair(photos, 'side')).toBeNull();
    });

    it('returns null for empty array', () => {
      expect(getComparisonPair([], 'front')).toBeNull();
    });
  });
});
