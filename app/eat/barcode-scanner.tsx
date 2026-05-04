/**
 * Barcode Scanner Screen
 *
 * Scan a product barcode → look up via Open Food Facts → quick-add to meal.
 *
 * Design rules:
 * - Ask camera permission before launching
 * - Handle not-found gracefully (offer "Add manually" fallback)
 * - Never block on network — show loading state, not freeze
 * - HIPAA: no barcode or product data sent to analytics
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { spacing, typography, borderRadius, shadows } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { lookupBarcode } from '../../src/services/food-api';
import { Icon } from '../../src/components/ui/Icon';
import type { FoodItem } from '../../src/types';

type ScanState = 'scanning' | 'loading' | 'found' | 'not_found' | 'permission_denied';

export default function BarcodeScannerScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [permission, requestPermission] = useCameraPermissions();
  const [scanState, setScanState] = useState<ScanState>('scanning');
  const [foundFood, setFoundFood] = useState<FoodItem | null>(null);
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);
  const [scanned, setScanned] = useState(false);

  // Caller context — e.g. 'plate_builder', 'meal_logger'
  const { context } = useLocalSearchParams<{ context?: string }>();

  useEffect(() => {
    if (permission && !permission.granted && !permission.canAskAgain) {
      setScanState('permission_denied');
    }
  }, [permission]);

  const handleBarcodeScanned = useCallback(
    async ({ data }: BarcodeScanningResult) => {
      if (scanned) return; // prevent duplicate scans
      setScanned(true);
      setScannedBarcode(data);
      setScanState('loading');

      const food = await lookupBarcode(data);

      if (food) {
        setFoundFood(food);
        setScanState('found');
      } else {
        setScanState('not_found');
      }
    },
    [scanned]
  );

  function handleSelectFood() {
    if (!foundFood) return;
    // Pass the food back via router state — caller listens on focus
    router.navigate({
      pathname: `/eat/${context ?? 'plate-builder'}` as never,
      params: { scannedFoodId: foundFood.id, scannedFoodJson: JSON.stringify(foundFood) },
    });
  }

  function handleScanAgain() {
    setScanned(false);
    setFoundFood(null);
    setScannedBarcode(null);
    setScanState('scanning');
  }

  function handleManualEntry() {
    router.back();
  }

  // ─── Permission not yet requested ─────────────────────

  if (!permission) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <ActivityIndicator color={colors.brand} style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  // ─── Permission denied ─────────────────────────────────

  if (permission && !permission.granted) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.centeredContent}>
          <Icon name="close" size={48} color={colors.textTertiary} />
          <Text maxFontSizeMultiplier={1.3} style={styles.notFoundTitle}>Camera permission needed</Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.notFoundDesc}>
            Allow camera access to scan barcodes.
          </Text>
          <Pressable
            style={styles.primaryButton}
            onPress={requestPermission}
            accessibilityRole="button"
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.primaryButtonText}>Allow Camera</Text>
          </Pressable>
          <Pressable onPress={() => router.back()} style={styles.ghostButton}>
            <Text maxFontSizeMultiplier={1.2} style={styles.ghostButtonText}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Result: food found ─────────────────────────────────

  if (scanState === 'found' && foundFood) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.centeredContent}>
          <View style={styles.successIcon}>
            <Icon name="check" size={28} color={colors.brand} />
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.foundTitle}>{foundFood.name}</Text>
          {foundFood.subcategory && (
            <Text maxFontSizeMultiplier={1.3} style={styles.foundBrand}>{foundFood.subcategory}</Text>
          )}

          <View style={styles.nutritionRow}>
            <View style={styles.nutritionChip}>
              <Text maxFontSizeMultiplier={1.2} style={styles.nutritionValue}>{foundFood.pointsPerServing}</Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.nutritionLabel}>pts/serving</Text>
            </View>
            <View style={styles.nutritionChip}>
              <Text maxFontSizeMultiplier={1.2} style={styles.nutritionValue}>{foundFood.proteinPer100g}g</Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.nutritionLabel}>protein/100g</Text>
            </View>
            <View style={styles.nutritionChip}>
              <Text maxFontSizeMultiplier={1.2} style={styles.nutritionValue}>{foundFood.typicalServingLabel}</Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.nutritionLabel}>serving</Text>
            </View>
          </View>

          <Pressable
            style={styles.primaryButton}
            onPress={handleSelectFood}
            accessibilityRole="button"
            accessibilityLabel={`Add ${foundFood.name}`}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.primaryButtonText}>Add this food</Text>
          </Pressable>
          <Pressable onPress={handleScanAgain} style={styles.ghostButton}>
            <Text maxFontSizeMultiplier={1.2} style={styles.ghostButtonText}>Scan another</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Result: not found ─────────────────────────────────

  if (scanState === 'not_found') {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.centeredContent}>
          <Icon name="search" size={48} color={colors.textTertiary} />
          <Text maxFontSizeMultiplier={1.3} style={styles.notFoundTitle}>Product not found</Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.notFoundDesc}>
            Barcode {scannedBarcode} wasn't found in the Open Food Facts database.
          </Text>
          <Pressable style={styles.primaryButton} onPress={handleScanAgain} accessibilityRole="button">
            <Text maxFontSizeMultiplier={1.2} style={styles.primaryButtonText}>Try again</Text>
          </Pressable>
          <Pressable onPress={handleManualEntry} style={styles.ghostButton}>
            <Text maxFontSizeMultiplier={1.2} style={styles.ghostButtonText}>Search manually</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Loading overlay ────────────────────────────────────

  if (scanState === 'loading') {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.centeredContent}>
          <ActivityIndicator size="large" color={colors.brand} />
          <Text maxFontSizeMultiplier={1.3} style={styles.loadingText}>Looking up product…</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Camera viewfinder ─────────────────────────────────

  return (
    <View style={styles.cameraContainer}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128'] }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      />

      {/* Dark overlay with cutout hint */}
      <View style={styles.overlay}>
        <SafeAreaView edges={['top']} style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.closeBtn}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Close scanner"
          >
            <Icon name="close" size={20} color="#FFFFFF" />
          </Pressable>
          <Text maxFontSizeMultiplier={1.2} style={styles.scannerTitle}>Scan barcode</Text>
          <View style={{ width: 36 }} />
        </SafeAreaView>

        {/* Viewfinder frame */}
        <View style={styles.viewfinderFrame} />

        <Text maxFontSizeMultiplier={1.2} style={styles.scannerHint}>
          Point the camera at a product barcode
        </Text>
      </View>
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.base,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerTitle: {
    ...typography.body.sizes.md,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  viewfinderFrame: {
    width: 260,
    height: 160,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.brand,
    backgroundColor: 'transparent',
  },
  scannerHint: {
    ...typography.body.sizes.sm,
    color: 'rgba(255,255,255,0.75)',
    marginTop: spacing.xl,
    textAlign: 'center',
  },

  // Result / non-camera screens
  centeredContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.base,
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.brandLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  foundTitle: {
    ...typography.heading.sizes.h3,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  foundBrand: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  nutritionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginVertical: spacing.base,
  },
  nutritionChip: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    alignItems: 'center',
    ...shadows.sm,
  },
  nutritionValue: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  nutritionLabel: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    textAlign: 'center',
  },
  notFoundTitle: {
    ...typography.heading.sizes.h3,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  notFoundDesc: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  loadingText: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    marginTop: spacing.lg,
  },
  primaryButton: {
    width: '100%',
    paddingVertical: spacing.base,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.brand,
    alignItems: 'center',
    ...shadows.glow,
    marginTop: spacing.sm,
  },
  primaryButtonText: {
    ...typography.body.sizes.md,
    color: colors.textInverse,
    fontWeight: '700',
  },
  ghostButton: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  ghostButtonText: {
    ...typography.body.sizes.sm,
    color: colors.textTertiary,
  },
});
