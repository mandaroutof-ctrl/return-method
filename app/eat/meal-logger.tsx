import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { spacing, typography, borderRadius } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { useEntranceAnimation } from '../../src/hooks/useEntranceAnimation';
import { getDailyLog, saveDailyLog } from '../../src/services/storage';
import { trackScreen, trackMealLogged } from '../../src/services/analytics';
import { FoodSearch } from '../../src/components/ui/FoodSearch';
import { getBetterSwaps } from '../../src/services/food-database';
import type { DailyLog, MealEntry, FoodItem } from '../../src/types';
import { hapticLight } from '../../src/utils/haptics';
import { Icon } from '../../src/components/ui/Icon';
import { pickMealPhotoFromCamera, pickMealPhotoFromLibrary } from '../../src/services/photo-meal';
import { useFeatureGate } from '../../src/hooks/useFeatureGate';

type MealType = 'lunch' | 'dinner' | 'snack' | 'breakfast';

export default function MealLogger() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { enter } = useEntranceAnimation();

  useEffect(() => {
    trackScreen('MealLogger');
  }, []);

  const params = useLocalSearchParams<{
    proteinSource?: string;
    proteinPalms?: string;
    vegetables?: string;
    notes?: string;
    estimatedPoints?: string;
    scannedFoodJson?: string;
  }>();

  const [mealType, setMealType] = useState<MealType>(() => {
    const h = new Date().getHours();
    if (h < 10) return 'breakfast';
    if (h < 14) return 'lunch';
    if (h < 20) return 'dinner';
    return 'snack';
  });
  const [proteinSource, setProteinSource] = useState(params.proteinSource || '');
  const [proteinPalms, setProteinPalms] = useState(
    params.proteinPalms ? parseInt(params.proteinPalms) : 1
  );
  const [vegetables, setVegetables] = useState(
    params.vegetables ? params.vegetables === '1' : true
  );
  const [estimatedPoints, setEstimatedPoints] = useState(params.estimatedPoints || '');
  const [notes, setNotes] = useState(params.notes || '');
  const [saving, setSaving] = useState(false);
  const [mealTime, setMealTime] = useState(() => {
    const now = new Date();
    return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  });

  const [mealPhotoUri, setMealPhotoUri] = useState<string | null>(null);
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const { allowed: photoAllowed, showPaywall: showPhotoPaywall } = useFeatureGate('photo_meal_logging');

  // Track selected food for foodId + processingLevel on save
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  // Track swap suggestions
  const [swapSuggestions, setSwapSuggestions] = useState<FoodItem[]>([]);

  // Handle food returned from barcode scanner
  useEffect(() => {
    if (!params.scannedFoodJson) return;
    try {
      const food = JSON.parse(params.scannedFoodJson) as FoodItem;
      handleFoodSelect(food);
    } catch {
      // malformed param — ignore
    }
  }, [params.scannedFoodJson]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFoodSelect = useCallback((food: FoodItem) => {
    hapticLight();
    setProteinSource(food.name);
    setSelectedFood(food);
    setEstimatedPoints(
      food.isFreeVeg ? '0' : food.pointsPerServing.toString()
    );

    // Show swap suggestions for ultra-processed foods
    if (food.processingLevel === 'ultra_processed' && food.betterSwaps?.length) {
      const swaps = getBetterSwaps(food.id);
      setSwapSuggestions(swaps.slice(0, 3));
    } else {
      setSwapSuggestions([]);
    }
  }, []);

  const handleSwapSelect = useCallback((swap: FoodItem) => {
    hapticLight();
    setProteinSource(swap.name);
    setSelectedFood(swap);
    setEstimatedPoints(
      swap.isFreeVeg ? '0' : swap.pointsPerServing.toString()
    );
    setSwapSuggestions([]);
  }, []);

  const handleFreeText = useCallback((text: string) => {
    setProteinSource(text);
    setSelectedFood(null);
    setSwapSuggestions([]);
  }, []);

  async function proceedWithSave(log: DailyLog) {
    const meal: MealEntry = {
      id: Date.now().toString(),
      type: mealType,
      time: mealTime,
      proteinSource: proteinSource || 'Not specified',
      vegetables,
      estimatedPoints: parseInt(estimatedPoints) || 0,
      proteinPalms,
      notes: notes || undefined,
      foodId: selectedFood?.id,
      processingLevel: selectedFood?.processingLevel,
      photoUri: mealPhotoUri ?? undefined,
    };

    log.meals.push(meal);
    log.pointsConsumed += meal.estimatedPoints;
    log.proteinPalms += meal.proteinPalms;
    if (vegetables) log.vegetableFists += 1;

    await saveDailyLog(log);
    trackMealLogged(mealType);
    hapticLight();
    setSaving(false);
    router.back();
  }

  const handleSave = useCallback(async () => {
    setSaving(true);
    const today = new Date().toISOString().split('T')[0];

    // Load existing log or create new
    let log = await getDailyLog(today);
    if (!log) {
      log = {
        date: today,
        pointsConsumed: 0,
        proteinPalms: 0,
        vegetableFists: 0,
        waterGlasses: 0,
        meals: [],
        returnedToStructure: true,
        ateOut: false,
        slipped: false,
      };
    }

    // Duplicate detection: check if same type within ±30 min
    const duplicate = log.meals.find((m) => {
      if (m.type !== mealType) return false;
      const [existH, existM] = m.time.split(':').map(Number);
      const [newH, newM] = mealTime.split(':').map(Number);
      const existMinutes = existH * 60 + existM;
      const newMinutes = newH * 60 + newM;
      return Math.abs(existMinutes - newMinutes) <= 30;
    });

    if (duplicate) {
      Alert.alert(
        'Possible duplicate',
        `You already logged ${mealType} at ${duplicate.time}. Log another?`,
        [
          { text: 'Cancel', style: 'cancel', onPress: () => setSaving(false) },
          { text: 'Log anyway', onPress: () => proceedWithSave(log!) },
        ]
      );
      return;
    }

    await proceedWithSave(log);
  }, [mealType, proteinSource, proteinPalms, vegetables, estimatedPoints, notes, mealTime, selectedFood, mealPhotoUri]);

  function resetToNow() {
    const now = new Date();
    setMealTime(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`);
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={[colors.brandLight, colors.background]} style={styles.headerGradient}>
        <SafeAreaView edges={['top']}>
          <Animated.View entering={enter(0)} style={styles.headerRow}>
            <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
              <Icon name="close" size={24} color={colors.textPrimary} />
            </Pressable>
            <Text maxFontSizeMultiplier={1.3} style={styles.headerTitle} accessibilityRole="header">Log a Meal</Text>
            <View style={{ width: 24 }} />
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.contentScroll} keyboardShouldPersistTaps="handled">
          <Animated.View entering={enter(80)}>
          {/* Meal Type */}
          <Text maxFontSizeMultiplier={1.3} style={styles.label}>Meal type</Text>
          <View style={styles.mealTypeRow}>
            {(['lunch', 'dinner', 'snack', 'breakfast'] as MealType[]).map((type) => (
              <Pressable
                key={type}
                style={[
                  styles.mealTypeChip,
                  mealType === type && styles.mealTypeChipActive,
                ]}
                onPress={() => setMealType(type)}
                accessibilityRole="button"
                accessibilityLabel={`Meal type ${type.charAt(0).toUpperCase() + type.slice(1)}${mealType === type ? ', selected' : ''}`}
              >
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[
                    styles.mealTypeText,
                    mealType === type && styles.mealTypeTextActive,
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Meal Time */}
          <Text maxFontSizeMultiplier={1.3} style={styles.label}>Time</Text>
          <View style={styles.timeRow}>
            <TextInput
              style={[styles.textInput, styles.timeInput]}
              value={mealTime}
              onChangeText={(t) => {
                // Allow only HH:MM format
                const cleaned = t.replace(/[^0-9:]/g, '');
                if (cleaned.length <= 5) setMealTime(cleaned);
              }}
              placeholder="HH:MM"
              placeholderTextColor={colors.textTertiary}
              keyboardType="numbers-and-punctuation"
              maxLength={5}
              accessibilityLabel="Meal time"
            />
            <Pressable style={styles.nowButton} onPress={resetToNow} accessibilityRole="button" accessibilityLabel="Set time to now">
              <Text maxFontSizeMultiplier={1.3} style={styles.nowButtonText}>Now</Text>
            </Pressable>
          </View>

          {/* What did you eat — FoodSearch */}
          <Text maxFontSizeMultiplier={1.3} style={styles.label}>What did you eat?</Text>

          {/* Show selected food if one is chosen */}
          {proteinSource !== '' && (
            <View style={styles.selectedFoodRow}>
              <View style={styles.selectedFoodInfo}>
                <Text maxFontSizeMultiplier={1.3} style={styles.selectedFoodName} numberOfLines={1}>
                  {proteinSource}
                </Text>
                {selectedFood && (
                  <Text maxFontSizeMultiplier={1.3} style={styles.selectedFoodMeta}>
                    {selectedFood.typicalServingLabel} · {selectedFood.isFreeVeg ? '0' : selectedFood.pointsPerServing} pts
                  </Text>
                )}
              </View>
              <Pressable
                onPress={() => {
                  setProteinSource('');
                  setSelectedFood(null);
                  setSwapSuggestions([]);
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Clear food selection"
              >
                <Icon name="close" size={16} color={colors.textTertiary} />
              </Pressable>
            </View>
          )}

          {/* Swap suggestions for ultra-processed */}
          {swapSuggestions.length > 0 && (
            <View style={styles.swapSection}>
              <Text maxFontSizeMultiplier={1.3} style={styles.swapHeader}>Try instead?</Text>
              {swapSuggestions.map((swap) => {
                const saved = selectedFood
                  ? selectedFood.pointsPerServing - swap.pointsPerServing
                  : 0;
                return (
                  <Pressable
                    key={swap.id}
                    style={styles.swapRow}
                    onPress={() => handleSwapSelect(swap)}
                    accessibilityRole="button"
                    accessibilityLabel={`${swap.name}, ${swap.pointsPerServing} points${saved > 0 ? `, saves ${saved} points` : ''}`}
                  >
                    <View style={styles.swapInfo}>
                      <Text maxFontSizeMultiplier={1.3} style={styles.swapName} numberOfLines={1}>
                        {swap.name}
                      </Text>
                      <Text maxFontSizeMultiplier={1.3} style={styles.swapMeta}>
                        {swap.typicalServingLabel} · {swap.pointsPerServing} pts
                      </Text>
                    </View>
                    {saved > 0 && (
                      <View style={styles.savedBadge}>
                        <Text maxFontSizeMultiplier={1.3} style={styles.savedText}>Saves {saved}</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
              <Pressable
                style={styles.dismissSwaps}
                onPress={() => setSwapSuggestions([])}
                accessibilityRole="button"
                accessibilityLabel="Keep original selection"
              >
                <Text maxFontSizeMultiplier={1.3} style={styles.dismissSwapsText}>
                  Keep {proteinSource}
                </Text>
              </Pressable>
            </View>
          )}

          {/* Food search — show when no food selected */}
          {proteinSource === '' && (
            <FoodSearch
              onSelect={handleFoodSelect}
              placeholder="What did you eat?"
              showSwaps={false}
              onFreeText={handleFreeText}
              onBarcodePress={() => router.push('/eat/barcode-scanner?context=meal-logger')}
            />
          )}

          {/* Protein palms */}
          <Text maxFontSizeMultiplier={1.3} style={styles.label}>Protein palm portions</Text>
          <View style={styles.palmSelector}>
            {[0, 1, 2, 3].map((n) => (
              <Pressable
                key={n}
                style={[
                  styles.palmButton,
                  proteinPalms === n && styles.palmButtonActive,
                ]}
                onPress={() => setProteinPalms(n)}
                accessibilityRole="button"
                accessibilityLabel={`${n} palm portions${proteinPalms === n ? ', selected' : ''}`}
              >
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[
                    styles.palmButtonText,
                    proteinPalms === n && styles.palmButtonTextActive,
                  ]}
                >
                  {n}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Vegetables */}
          <Text maxFontSizeMultiplier={1.3} style={styles.label}>Vegetables included?</Text>
          <View style={styles.vegRow}>
            <Pressable
              style={[styles.vegButton, vegetables && styles.vegButtonActive]}
              onPress={() => setVegetables(true)}
              accessibilityRole="button"
              accessibilityLabel={`Vegetables yes${vegetables ? ', selected' : ''}`}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={[
                  styles.vegButtonText,
                  vegetables && styles.vegButtonTextActive,
                ]}
              >
                Yes
              </Text>
            </Pressable>
            <Pressable
              style={[styles.vegButton, !vegetables && styles.vegButtonActive]}
              onPress={() => setVegetables(false)}
              accessibilityRole="button"
              accessibilityLabel={`Vegetables no${!vegetables ? ', selected' : ''}`}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={[
                  styles.vegButtonText,
                  !vegetables && styles.vegButtonTextActive,
                ]}
              >
                No
              </Text>
            </Pressable>
            <Text maxFontSizeMultiplier={1.3} style={styles.vegNote}>Vegetables = 0 points</Text>
          </View>

          {/* Points — auto-filled from food, editable */}
          <Text maxFontSizeMultiplier={1.3} style={styles.label}>Estimated points</Text>
          <View style={styles.pointsRow}>
            <TextInput
              style={[styles.textInput, styles.pointsInput]}
              placeholder="Rough estimate (1 cal = 1 pt)"
              placeholderTextColor={colors.textTertiary}
              value={estimatedPoints}
              onChangeText={(text) => {
                setEstimatedPoints(text);
              }}
              keyboardType="numeric"
              accessibilityLabel="Estimated points"
            />
            {selectedFood && estimatedPoints !== '' && (
              <Text maxFontSizeMultiplier={1.3} style={styles.pointsAutoNote}>
                Auto-filled from {selectedFood.name}
              </Text>
            )}
          </View>

          {/* Notes */}
          <Text maxFontSizeMultiplier={1.3} style={styles.label}>Notes (optional)</Text>
          <TextInput
            style={[styles.textInput, styles.textInputMulti]}
            placeholder="Anything to remember"
            placeholderTextColor={colors.textTertiary}
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
            accessibilityLabel="Notes"
          />

          {/* Photo (optional) — Premium feature */}
          {mealPhotoUri ? (
            <View style={styles.photoPreviewRow}>
              <Image
                source={{ uri: mealPhotoUri }}
                style={styles.photoThumbnail}
                accessibilityLabel="Meal photo"
              />
              <Pressable
                onPress={() => setMealPhotoUri(null)}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="Remove photo"
                style={styles.photoRemoveBtn}
              >
                <Icon name="close" size={18} color={colors.textSecondary} />
              </Pressable>
            </View>
          ) : (
            <View style={styles.photoSection}>
              {!photoAllowed ? (
                <Pressable
                  style={styles.photoAddRow}
                  accessibilityRole="button"
                  accessibilityLabel="Add photo — Premium feature"
                  onPress={() => showPhotoPaywall('meal_photo')}
                >
                  <Icon name="lock" size={18} color={colors.accent} />
                  <Text maxFontSizeMultiplier={1.3} style={styles.photoAddText}>Add photo (Premium)</Text>
                </Pressable>
              ) : showPhotoOptions ? (
                <View style={styles.photoOptionsRow}>
                  <Pressable
                    style={styles.photoOptionBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Take photo"
                    onPress={async () => {
                      const uri = await pickMealPhotoFromCamera();
                      if (uri) setMealPhotoUri(uri);
                      setShowPhotoOptions(false);
                    }}
                  >
                    <Icon name="activity" size={18} color={colors.brand} />
                    <Text maxFontSizeMultiplier={1.3} style={styles.photoOptionText}>Take photo</Text>
                  </Pressable>
                  <Pressable
                    style={styles.photoOptionBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Choose from library"
                    onPress={async () => {
                      const uri = await pickMealPhotoFromLibrary();
                      if (uri) setMealPhotoUri(uri);
                      setShowPhotoOptions(false);
                    }}
                  >
                    <Icon name="compass" size={18} color={colors.brand} />
                    <Text maxFontSizeMultiplier={1.3} style={styles.photoOptionText}>Choose from library</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setShowPhotoOptions(false)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Cancel"
                  >
                    <Text maxFontSizeMultiplier={1.3} style={styles.photoCancelText}>Cancel</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  style={styles.photoAddRow}
                  accessibilityRole="button"
                  accessibilityLabel="Add photo, optional"
                  onPress={() => setShowPhotoOptions(true)}
                >
                  <Icon name="activity" size={18} color={colors.textTertiary} />
                  <Text maxFontSizeMultiplier={1.3} style={styles.photoAddText}>Add photo (optional)</Text>
                </Pressable>
              )}
            </View>
          )}
          </Animated.View>
        </ScrollView>

        {/* Save */}
        <View style={styles.bottomBar}>
          <Pressable
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel={saving ? 'Saving meal' : 'Log Meal'}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.saveButtonText}>
              {saving ? 'Saving...' : 'Log Meal'}
            </Text>
          </Pressable>
          <Text maxFontSizeMultiplier={1.3} style={styles.saveTip}>Takes 30 seconds. No perfection needed.</Text>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  // Header
  headerGradient: {
    paddingBottom: spacing.base,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  headerTitle: {
    ...typography.body.sizes.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  // Content
  contentScroll: {
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
  },

  // Form
  label: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },

  // Meal type
  mealTypeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  mealTypeChip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  mealTypeChipActive: {
    backgroundColor: colors.brandLight,
    borderColor: colors.brand,
  },
  mealTypeText: {
    ...typography.body.sizes.sm,
    color: colors.textPrimary,
  },
  mealTypeTextActive: {
    color: colors.brand,
    fontWeight: '600',
  },

  // Time picker
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  timeInput: {
    flex: 0,
    width: 80,
    textAlign: 'center',
  },
  nowButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nowButtonText: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },

  // Text input
  textInput: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    ...typography.body.sizes.md,
    color: colors.textPrimary,
  },
  textInputMulti: {
    minHeight: 80,
  },

  // Selected food display
  selectedFoodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.brandLight,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.brand,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  selectedFoodInfo: {
    flex: 1,
    gap: 2,
  },
  selectedFoodName: {
    ...typography.body.sizes.md,
    color: colors.brand,
    fontWeight: '600',
  },
  selectedFoodMeta: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
  },

  // Swap suggestions
  swapSection: {
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    marginTop: spacing.sm,
  },
  swapHeader: {
    ...typography.label.sizes.md,
    color: colors.accent,
    marginBottom: spacing.sm,
  },
  swapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  swapInfo: {
    flex: 1,
    gap: 2,
  },
  swapName: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  swapMeta: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
  },
  savedBadge: {
    backgroundColor: colors.brandLight,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  savedText: {
    ...typography.label.sizes.sm,
    color: colors.success,
  },
  dismissSwaps: {
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  dismissSwapsText: {
    ...typography.body.sizes.sm,
    color: colors.textTertiary,
  },

  // Points row
  pointsRow: {
    gap: spacing.xs,
  },
  pointsInput: {
    flex: undefined,
  },
  pointsAutoNote: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    fontStyle: 'italic',
    marginTop: 2,
  },

  // Palm selector
  palmSelector: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  palmButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  palmButtonActive: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  palmButtonText: {
    ...typography.body.sizes.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  palmButtonTextActive: { color: colors.textInverse },

  // Veg toggle
  vegRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  vegButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  vegButtonActive: {
    backgroundColor: colors.brandLight,
    borderColor: colors.brand,
  },
  vegButtonText: {
    ...typography.body.sizes.sm,
    color: colors.textPrimary,
  },
  vegButtonTextActive: {
    color: colors.brand,
    fontWeight: '600',
  },
  vegNote: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    fontStyle: 'italic',
    marginLeft: spacing.sm,
  },

  // Bottom
  bottomBar: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  saveButton: {
    backgroundColor: colors.brand,
    paddingVertical: spacing.base,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: {
    ...typography.body.sizes.md,
    color: colors.textInverse,
    fontWeight: '600',
  },
  saveTip: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  // Photo
  photoSection: { marginTop: spacing.md },
  photoAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  photoAddText: { ...typography.body.sizes.sm, color: colors.textTertiary },
  photoOptionsRow: { gap: spacing.sm },
  photoOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  photoOptionText: { ...typography.body.sizes.sm, color: colors.brand },
  photoCancelText: { ...typography.body.sizes.sm, color: colors.textTertiary, paddingVertical: spacing.sm },
  photoPreviewRow: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  photoThumbnail: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.md,
  },
  photoRemoveBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
