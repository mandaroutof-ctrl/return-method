import * as ImagePicker from 'expo-image-picker';
import {
  requestPhotoPermissions,
  pickMealPhotoFromCamera,
  pickMealPhotoFromLibrary,
} from '../../src/services/photo-meal';

jest.mock('expo-image-picker');

const mockImagePicker = ImagePicker as jest.Mocked<typeof ImagePicker>;

describe('photo-meal service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─── requestPhotoPermissions ─────────────────────────────
  describe('requestPhotoPermissions', () => {
    it('returns true when camera permission is granted', async () => {
      mockImagePicker.requestCameraPermissionsAsync.mockResolvedValue({
        status: 'granted',
        granted: true,
        expires: 'never',
        canAskAgain: true,
      } as ImagePicker.PermissionResponse);
      const result = await requestPhotoPermissions();
      expect(result).toBe(true);
    });

    it('returns false when camera permission is denied', async () => {
      mockImagePicker.requestCameraPermissionsAsync.mockResolvedValue({
        status: 'denied',
        granted: false,
        expires: 'never',
        canAskAgain: false,
      } as ImagePicker.PermissionResponse);
      const result = await requestPhotoPermissions();
      expect(result).toBe(false);
    });
  });

  // ─── pickMealPhotoFromCamera ─────────────────────────────
  describe('pickMealPhotoFromCamera', () => {
    it('returns null when camera permission is denied', async () => {
      mockImagePicker.requestCameraPermissionsAsync.mockResolvedValue({
        status: 'denied',
        granted: false,
        expires: 'never',
        canAskAgain: false,
      } as ImagePicker.PermissionResponse);
      const result = await pickMealPhotoFromCamera();
      expect(result).toBeNull();
      expect(mockImagePicker.launchCameraAsync).not.toHaveBeenCalled();
    });

    it('returns null when user cancels camera', async () => {
      mockImagePicker.requestCameraPermissionsAsync.mockResolvedValue({
        status: 'granted',
        granted: true,
        expires: 'never',
        canAskAgain: true,
      } as ImagePicker.PermissionResponse);
      mockImagePicker.launchCameraAsync.mockResolvedValue({
        canceled: true,
        assets: null,
      });
      const result = await pickMealPhotoFromCamera();
      expect(result).toBeNull();
    });

    it('returns URI when camera capture succeeds', async () => {
      mockImagePicker.requestCameraPermissionsAsync.mockResolvedValue({
        status: 'granted',
        granted: true,
        expires: 'never',
        canAskAgain: true,
      } as ImagePicker.PermissionResponse);
      mockImagePicker.launchCameraAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file://photo.jpg' } as ImagePicker.ImagePickerAsset],
      });
      const result = await pickMealPhotoFromCamera();
      expect(result).toBe('file://photo.jpg');
    });

    it('passes correct options to launchCameraAsync', async () => {
      mockImagePicker.requestCameraPermissionsAsync.mockResolvedValue({
        status: 'granted',
        granted: true,
        expires: 'never',
        canAskAgain: true,
      } as ImagePicker.PermissionResponse);
      mockImagePicker.launchCameraAsync.mockResolvedValue({
        canceled: true,
        assets: null,
      });
      await pickMealPhotoFromCamera();
      expect(mockImagePicker.launchCameraAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.7,
        })
      );
    });
  });

  // ─── pickMealPhotoFromLibrary ────────────────────────────
  describe('pickMealPhotoFromLibrary', () => {
    it('returns null when media library permission is denied', async () => {
      mockImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({
        status: 'denied',
        granted: false,
        expires: 'never',
        canAskAgain: false,
      } as ImagePicker.PermissionResponse);
      const result = await pickMealPhotoFromLibrary();
      expect(result).toBeNull();
      expect(mockImagePicker.launchImageLibraryAsync).not.toHaveBeenCalled();
    });

    it('returns null when user cancels library picker', async () => {
      mockImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({
        status: 'granted',
        granted: true,
        expires: 'never',
        canAskAgain: true,
      } as ImagePicker.PermissionResponse);
      mockImagePicker.launchImageLibraryAsync.mockResolvedValue({
        canceled: true,
        assets: null,
      });
      const result = await pickMealPhotoFromLibrary();
      expect(result).toBeNull();
    });

    it('returns URI when library pick succeeds', async () => {
      mockImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({
        status: 'granted',
        granted: true,
        expires: 'never',
        canAskAgain: true,
      } as ImagePicker.PermissionResponse);
      mockImagePicker.launchImageLibraryAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file://library-photo.jpg' } as ImagePicker.ImagePickerAsset],
      });
      const result = await pickMealPhotoFromLibrary();
      expect(result).toBe('file://library-photo.jpg');
    });
  });
});
