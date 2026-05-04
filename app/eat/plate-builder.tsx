import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { spacing, typography, borderRadius } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { useEntranceAnimation } from '../../src/hooks/useEntranceAnimation';
import { Card } from '../../src/components/ui/Card';
import { getPlateFavorites, savePlateFavorite, deletePlateFavorite } from '../../src/services/storage';
import { Icon } from '../../src/components/ui/Icon';
import { FoodSearch } from '../../src/components/ui/FoodSearch';
import { FoodDetailSheet } from '../../src/components/ui/FoodDetailSheet';
import { searchFoods } from '../../src/services/food-database';
import type { PlateTemplate, FoodItem, FoodCategory } from '../../src/types';
import { hapticLight } from '../../src/utils/haptics';

type PlateStep = 'protein' | 'vegetables' | 'carbs' | 'fats' | 'review';

const STEPS: PlateStep[] = ['protein', 'vegetables', 'carbs', 'fats', 'review'];

const STEP_CONFIG: Record<Exclude<PlateStep, 'review'>, {
  number: string;
  title: string;
  instruction: string;
  guide: string;
  category: FoodCategory;
  multiSelect: boolean;
  noneLabel?: string;
}> = {
  protein: {
    number: '1',
    title: 'Protein First',
    instruction: 'Search proteins...',
    guide: '1-2 palm portions (30-40g per palm)',
    category: 'protein',
    multiSelect: false,
  },
  vegetables: {
    number: '2',
    title: 'Vegetables Next',
    instruction: 'Search vegetables...',
    guide: '2 fist portions — zero points',
    category: 'vegetable',
    multiSelect: true,
  },
  carbs: {
    number: '3',
    title: 'Carbs — One Source',
    instruction: 'Search carbs...',
    guide: 'One source per meal. Pick one, enjoy it.',
    category: 'carb',
    multiSelect: false,
    noneLabel: 'None this meal',
  },
  fats: {
    number: '4',
    title: 'Fats — Purposeful',
    instruction: 'Search fats...',
    guide: 'Intentional, not accidental. Choose, don\'t default.',
    category: 'fat',
    multiSelect: true,
    noneLabel: 'None added',
  },
};

export default function PlateBuilder() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { enter } = useEntranceAnimation();
  const { scannedFoodJson } = useLocalSearchParams<{ scannedFoodJson?: string }>();

  const [stepIndex, setStepIndex] = useState(0);
  const [selections, setSelections] = useState<Record<string, string[]>>({
    protein: [],
    vegetables: [],
    carbs: [],
    fats: [],
  });
  // Track FoodItem objects for points/processing display in review
  const [foodItemMap, setFoodItemMap] = useState<Record<string, FoodItem>>({});
  const [palmPortions, setPalmPortions] = useState(1);
  const [favorites, setFavorites] = useState<PlateTemplate[]>([]);
  const [savedThisPlate, setSavedThisPlate] = useState(false);
  const [detailFood, setDetailFood] = useState<FoodItem | null>(null);

  useEffect(() => {
    getPlateFavorites().then(setFavorites);
  }, []);

  // Handle food returned from barcode scanner
  useEffect(() => {
    if (!scannedFoodJson) return;
    try {
      const food = JSON.parse(scannedFoodJson) as FoodItem;
      handleFoodSelect(food);
    } catch {
      // malformed param — ignore
    }
  }, [scannedFoodJson]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentStep = STEPS[stepIndex];

  // Handle single-select from FoodSearch
  const handleFoodSelect = useCallback(
    (food: FoodItem) => {
      if (currentStep === 'review') return;
      hapticLight();
      const config = STEP_CONFIG[currentStep as Exclude<PlateStep, 'review'>];
      if (!config) return;
      setSelections((prev) => {
        if (!config.multiSelect) {
          // Single-select: replace
          return { ...prev, [currentStep]: [food.name] };
        }
        // Multi-select: toggle
        const current = prev[currentStep] || [];
        if (current.includes(food.name)) {
          return { ...prev, [currentStep]: current.filter((n) => n !== food.name) };
        }
        return { ...prev, [currentStep]: [...current, food.name] };
      });
      setFoodItemMap((prev) => ({ ...prev, [food.name]: food }));
    },
    [currentStep],
  );

  // Handle multi-select callback from FoodSearch
  const handleMultiSelect = useCallback(
    (foods: FoodItem[]) => {
      if (currentStep === 'review') return;
      setSelections((prev) => ({
        ...prev,
        [currentStep]: foods.map((f) => f.name),
      }));
      setFoodItemMap((prev) => {
        const next = { ...prev };
        foods.forEach((f) => { next[f.name] = f; });
        return next;
      });
    },
    [currentStep],
  );

  // Handle free text fallback from FoodSearch
  const handleFreeText = useCallback(
    (text: string) => {
      if (currentStep === 'review') return;
      hapticLight();
      const config = STEP_CONFIG[currentStep as Exclude<PlateStep, 'review'>];
      if (!config) return;
      setSelections((prev) => {
        if (!config.multiSelect) {
          return { ...prev, [currentStep]: [text] };
        }
        const current = prev[currentStep] || [];
        if (current.includes(text)) return prev;
        return { ...prev, [currentStep]: [...current, text] };
      });
    },
    [currentStep],
  );

  // Handle "None this meal" / "None added"
  const handleNone = useCallback(() => {
    if (currentStep === 'review') return;
    hapticLight();
    const config = STEP_CONFIG[currentStep as Exclude<PlateStep, 'review'>];
    if (!config?.noneLabel) return;
    setSelections((prev) => ({ ...prev, [currentStep]: [config.noneLabel!] }));
  }, [currentStep]);

  // Remove a selection
  const removeSelection = useCallback(
    (step: string, item: string) => {
      hapticLight();
      setSelections((prev) => ({
        ...prev,
        [step]: (prev[step] || []).filter((n) => n !== item),
      }));
    },
    [],
  );

  const handleNext = useCallback(() => {
    if (stepIndex < STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    }
  }, [stepIndex]);

  const handleBack = useCallback(() => {
    if (stepIndex === 0) {
      router.back();
    } else {
      setStepIndex((i) => i - 1);
    }
  }, [stepIndex]);

  const loadFavorite = useCallback((fav: PlateTemplate) => {
    setSelections(fav.selections);
    setPalmPortions(fav.palmPortions);
    // Try to resolve food items from names for points display
    const map: Record<string, FoodItem> = {};
    const allNames = [
      ...fav.selections.protein,
      ...fav.selections.vegetables,
      ...fav.selections.carbs,
      ...fav.selections.fats,
    ];
    allNames.forEach((name) => {
      const results = searchFoods({ query: name, locale: 'GB', limit: 1 });
      if (results.length > 0 && results[0].name.toLowerCase() === name.toLowerCase()) {
        map[name] = results[0];
      }
    });
    setFoodItemMap((prev) => ({ ...prev, ...map }));
    setStepIndex(STEPS.indexOf('review'));
  }, []);

  const handleSaveFavorite = useCallback(() => {
    const proteinName = selections.protein.length > 0
      ? selections.protein[0]
      : 'My Plate';
    const defaultName = proteinName + (selections.carbs.length > 0 ? ` + ${selections.carbs[0]}` : '');

    Alert.prompt(
      'Save as Favorite',
      'Give this plate a name:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: (name?: string) => {
            const plate: PlateTemplate = {
              id: randomUUID(),
              name: (name || '').trim() || defaultName,
              selections: {
                protein: selections.protein || [],
                vegetables: selections.vegetables || [],
                carbs: selections.carbs || [],
                fats: selections.fats || [],
              },
              palmPortions,
              createdAt: new Date().toISOString(),
            };
            savePlateFavorite(plate).then(() => {
              setFavorites((prev) => [plate, ...prev]);
              setSavedThisPlate(true);
            });
          },
        },
      ],
      'plain-text',
      defaultName,
    );
  }, [selections, palmPortions]);

  const handleDeleteFavorite = useCallback((fav: PlateTemplate) => {
    Alert.alert('Remove favorite?', `"${fav.name}" will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          deletePlateFavorite(fav.id).then(() => {
            setFavorites((prev) => prev.filter((f) => f.id !== fav.id));
          });
        },
      },
    ]);
  }, []);

  // Calculate total estimated points for review
  const totalPoints = useMemo(() => {
    let total = 0;
    const allSelections = [
      ...selections.protein,
      ...selections.vegetables,
      ...selections.carbs,
      ...selections.fats,
    ];
    allSelections.forEach((name) => {
      const food = foodItemMap[name];
      if (food) {
        total += food.isFreeVeg ? 0 : food.pointsPerServing;
      }
    });
    return total;
  }, [selections, foodItemMap]);

  const hasAnyFoodData = useMemo(() => {
    const allSelections = [
      ...selections.protein,
      ...selections.vegetables,
      ...selections.carbs,
      ...selections.fats,
    ];
    return allSelections.some((name) => foodItemMap[name]);
  }, [selections, foodItemMap]);

  const handleDetailLogMeal = useCallback((food: FoodItem) => {
    setDetailFood(null);
    router.replace({
      pathname: '/eat/meal-logger',
      params: {
        proteinSource: food.name,
        proteinPalms: '1',
        vegetables: '0',
        estimatedPoints: food.pointsPerServing.toString(),
      },
    });
  }, []);

  const handleDetailSwap = useCallback((swap: FoodItem) => {
    setDetailFood(swap);
  }, []);

  const handleDone = useCallback(() => {
    const proteinStr = selections.protein.join(', ');
    const hasVeg = selections.vegetables.length > 0;
    const carbStr = selections.carbs.length > 0 ? selections.carbs[0] : '';
    const fatStr = selections.fats.length > 0 ? selections.fats.join(', ') : '';
    const notesParts = [
      carbStr ? `Carbs: ${carbStr}` : '',
      fatStr ? `Fats: ${fatStr}` : '',
    ].filter(Boolean).join('. ');

    router.replace({
      pathname: '/eat/meal-logger',
      params: {
        proteinSource: proteinStr,
        proteinPalms: palmPortions.toString(),
        vegetables: hasVeg ? '1' : '0',
        notes: notesParts,
        ...(hasAnyFoodData ? { estimatedPoints: totalPoints.toString() } : {}),
      },
    });
  }, [selections, palmPortions, totalPoints, hasAnyFoodData]);

  // Review screen
  if (currentStep === 'review') {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[colors.brandLight, colors.background]} style={styles.headerGradient}>
          <SafeAreaView edges={['top']}>
            <Animated.View entering={enter(0)} style={styles.headerRow}>
              <Pressable onPress={handleBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
                <Icon name="chevronLeft" size={24} color={colors.textPrimary} />
              </Pressable>
              <Text maxFontSizeMultiplier={1.3} style={styles.headerTitle}>Your Plate</Text>
              <View style={{ width: 24 }} />
            </Animated.View>
          </SafeAreaView>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.reviewScroll}>
          <Animated.View entering={enter(80)}>
            <Card variant="elevated" style={{ gap: spacing.lg }}>
              <ReviewSection
                label="Protein"
                items={selections.protein}
                foodItemMap={foodItemMap}
                detail={`${palmPortions} palm portion${palmPortions > 1 ? 's' : ''}`}
                color={colors.brand}
              />
              <ReviewSection
                label="Vegetables"
                items={selections.vegetables}
                foodItemMap={foodItemMap}
                detail="Zero points"
                color={colors.success}
              />
              <ReviewSection
                label="Carbs"
                items={selections.carbs}
                foodItemMap={foodItemMap}
                detail="One source"
                color={colors.accent}
              />
              <ReviewSection
                label="Fats"
                items={selections.fats}
                foodItemMap={foodItemMap}
                detail="Purposeful"
                color={colors.warning}
              />
            </Card>

            {/* Total estimated points */}
            {hasAnyFoodData && (
              <View style={styles.totalPointsCard}>
                <Text style={styles.totalPointsLabel}>Estimated total</Text>
                <Text style={styles.totalPointsValue}>{totalPoints} pts</Text>
              </View>
            )}

            <View style={styles.reviewNote}>
              <Text style={styles.reviewNoteText}>
                This is your selection order — what goes on the plate — not the
                order you chew.
              </Text>
            </View>
          </Animated.View>
        </ScrollView>

        <View style={styles.bottomBar}>
          {!savedThisPlate && (
            <Pressable style={styles.saveFavoriteButton} onPress={handleSaveFavorite}>
              <Icon name="heart" size={16} color={colors.brand} />
              <Text style={styles.saveFavoriteText}>Save as Favorite</Text>
            </Pressable>
          )}
          {savedThisPlate && (
            <View style={styles.savedConfirmation}>
              <Icon name="check" size={16} color={colors.success} />
              <Text style={styles.savedConfirmationText}>Saved to favorites</Text>
            </View>
          )}
          <Pressable style={styles.doneButton} onPress={handleDone} accessibilityRole="button" accessibilityLabel="Log this meal">
            <Text style={styles.doneButtonText}>Log this meal</Text>
          </Pressable>
        </View>

        {detailFood && (
          <FoodDetailSheet
            food={detailFood}
            onDismiss={() => setDetailFood(null)}
            onLogMeal={handleDetailLogMeal}
            onSwapSelect={handleDetailSwap}
          />
        )}
      </View>
    );
  }

  const config = STEP_CONFIG[currentStep];
  const stepSelections = selections[currentStep] || [];
  const isNoneSelected = config.noneLabel ? stepSelections.includes(config.noneLabel) : false;

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={[colors.brandLight, colors.background]} style={styles.headerGradient}>
        <SafeAreaView edges={['top']}>
          <Animated.View entering={enter(0)} style={styles.headerRow}>
            <Pressable
              onPress={handleBack}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={stepIndex === 0 ? 'Close' : 'Back'}
            >
              <Icon name={stepIndex === 0 ? 'close' : 'chevronLeft'} size={24} color={colors.textPrimary} />
            </Pressable>
            <View style={styles.stepIndicator}>
              {STEPS.slice(0, 4).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.stepDot,
                    i === stepIndex && styles.stepDotActive,
                    i < stepIndex && styles.stepDotDone,
                  ]}
                />
              ))}
            </View>
            <View style={{ width: 24 }} />
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.contentScroll} keyboardShouldPersistTaps="handled">
        <Animated.View entering={enter(80)}>
        {/* Favorites — shown on first step */}
        {stepIndex === 0 && favorites.length > 0 && (
          <View style={styles.favoritesSection}>
            <Text style={styles.favoritesLabel}>FAVORITES</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.favoritesScroll}>
              <View style={styles.favoritesRow}>
                {favorites.map((fav) => (
                  <Pressable
                    key={fav.id}
                    style={styles.favoriteChip}
                    onPress={() => loadFavorite(fav)}
                    onLongPress={() => handleDeleteFavorite(fav)}
                    accessibilityRole="button"
                    accessibilityLabel={`Load favorite: ${fav.name}. Long press to delete.`}
                  >
                    <Icon name="heart" size={12} color={colors.brand} />
                    <Text style={styles.favoriteChipText} numberOfLines={1}>{fav.name}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Step header */}
        <View style={styles.stepHeader}>
          <View style={styles.stepNumberCircle}>
            <Text style={styles.stepNumberText}>{config.number}</Text>
          </View>
          <View>
            <Text style={styles.stepTitle}>{config.title}</Text>
            <Text style={styles.stepGuide}>{config.guide}</Text>
          </View>
        </View>

        {/* Palm portions for protein */}
        {currentStep === 'protein' && (
          <View style={styles.portionRow}>
            <Text style={styles.portionLabel}>Palm portions:</Text>
            <View style={styles.portionButtons}>
              {[1, 2].map((n) => (
                <Pressable
                  key={n}
                  style={[
                    styles.portionButton,
                    palmPortions === n && styles.portionButtonActive,
                  ]}
                  onPress={() => setPalmPortions(n)}
                >
                  <Text
                    style={[
                      styles.portionButtonText,
                      palmPortions === n && styles.portionButtonTextActive,
                    ]}
                  >
                    {n}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Selected items chips */}
        {stepSelections.length > 0 && !isNoneSelected && (
          <View style={styles.selectedChips}>
            {stepSelections.map((name) => {
              const food = foodItemMap[name];
              return (
                <View key={name} style={styles.selectedChip}>
                  <Text style={styles.selectedChipText} numberOfLines={1}>
                    {name}
                  </Text>
                  {food && !food.isFreeVeg && (
                    <Text style={styles.selectedChipPoints}>{food.pointsPerServing} pts</Text>
                  )}
                  {food?.isFreeVeg && (
                    <Text style={styles.selectedChipFree}>0 pts</Text>
                  )}
                  <Pressable
                    onPress={() => removeSelection(currentStep, name)}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${name}`}
                  >
                    <Icon name="close" size={12} color={colors.textTertiary} />
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}

        {/* "None this meal" indicator */}
        {isNoneSelected && (
          <View style={styles.noneSelected}>
            <Text style={styles.noneSelectedText}>{config.noneLabel}</Text>
            <Pressable
              onPress={() => removeSelection(currentStep, config.noneLabel!)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Remove none selection"
            >
              <Icon name="close" size={14} color={colors.textTertiary} />
            </Pressable>
          </View>
        )}

        {/* Food search — hidden when "None" is selected */}
        {!isNoneSelected && (
          <FoodSearch
            category={config.category}
            onSelect={handleFoodSelect}
            placeholder={config.instruction}
            multiSelect={config.multiSelect}
            onMultiSelect={config.multiSelect ? handleMultiSelect : undefined}
            initialSelections={
              config.multiSelect
                ? stepSelections
                    .map((name) => foodItemMap[name]?.id)
                    .filter((id): id is string => Boolean(id))
                : undefined
            }
            onFreeText={handleFreeText}
            showSwaps={true}
            onBarcodePress={() => router.push(`/eat/barcode-scanner?context=plate-builder`)}
            style={styles.foodSearch}
          />
        )}

        {/* "None" option for carbs and fats */}
        {config.noneLabel && !isNoneSelected && (
          <Pressable
            style={styles.noneButton}
            onPress={handleNone}
            accessibilityRole="button"
            accessibilityLabel={config.noneLabel}
          >
            <Icon name="close" size={14} color={colors.textTertiary} />
            <Text style={styles.noneButtonText}>{config.noneLabel}</Text>
          </Pressable>
        )}
        </Animated.View>
      </ScrollView>

      {/* Bottom */}
      <View style={styles.bottomBar}>
        <Pressable style={styles.continueButton} onPress={handleNext}>
          <Text style={styles.continueText}>
            {stepSelections.length === 0 ? 'Skip' : 'Next'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// ─── Review Section ────────────────────────────────────────

function ReviewSection({
  label,
  items,
  foodItemMap,
  detail,
  color,
}: {
  label: string;
  items: string[];
  foodItemMap: Record<string, FoodItem>;
  detail: string;
  color: string;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const sectionPoints = items.reduce((total, name) => {
    const food = foodItemMap[name];
    if (food) return total + (food.isFreeVeg ? 0 : food.pointsPerServing);
    return total;
  }, 0);
  const hasFoodData = items.some((name) => foodItemMap[name]);

  return (
    <View style={styles.reviewSection}>
      <View style={[styles.reviewDot, { backgroundColor: color }]} />
      <View style={styles.reviewContent}>
        <View style={styles.reviewLabelRow}>
          <Text style={styles.reviewLabel}>{label}</Text>
          {hasFoodData && (
            <Text style={styles.reviewSectionPoints}>{sectionPoints} pts</Text>
          )}
        </View>
        {items.length > 0 ? (
          items.map((name) => {
            const food = foodItemMap[name];
            return (
              <View key={name} style={styles.reviewItemRow}>
                <Text style={styles.reviewItemName} numberOfLines={1}>{name}</Text>
                {food && (
                  <View style={styles.reviewItemMeta}>
                    {food.processingLevel && (
                      <View
                        style={[
                          styles.reviewProcessingDot,
                          { backgroundColor: getProcessingColor(food.processingLevel, colors) },
                        ]}
                      />
                    )}
                    <Text style={styles.reviewItemPoints}>
                      {food.isFreeVeg ? '0' : food.pointsPerServing} pts
                    </Text>
                  </View>
                )}
              </View>
            );
          })
        ) : (
          <Text style={styles.reviewEmpty}>None selected</Text>
        )}
        <Text style={styles.reviewDetail}>{detail}</Text>
      </View>
    </View>
  );
}

function getProcessingColor(level: string, colors: AppColors): string {
  switch (level) {
    case 'minimally_processed': return colors.success;
    case 'processed': return colors.warning;
    case 'ultra_processed': return colors.textTertiary;
    default: return colors.textTertiary;
  }
}

// ─── Styles ────────────────────────────────────────────────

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
  stepIndicator: { flexDirection: 'row', gap: spacing.xs },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceMuted,
  },
  stepDotActive: { backgroundColor: colors.brand, width: 20 },
  stepDotDone: { backgroundColor: colors.brandMuted },

  // Content
  contentScroll: {
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
  },

  // Step header
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    marginBottom: spacing.xl,
  },
  stepNumberCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    ...typography.heading.sizes.h3,
    color: colors.textInverse,
    fontWeight: '700',
  },
  stepTitle: {
    ...typography.heading.sizes.h3,
    color: colors.textPrimary,
  },
  stepGuide: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // Portion selector
  portionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
    backgroundColor: colors.surfaceElevated,
    padding: spacing.base,
    borderRadius: borderRadius.md,
  },
  portionLabel: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
  },
  portionButtons: { flexDirection: 'row', gap: spacing.sm },
  portionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  portionButtonActive: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  portionButtonText: {
    ...typography.body.sizes.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  portionButtonTextActive: { color: colors.textInverse },

  // Selected items chips
  selectedChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingLeft: spacing.base,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.brandLight,
    borderWidth: 1,
    borderColor: colors.brand,
  },
  selectedChipText: {
    ...typography.body.sizes.sm,
    color: colors.brand,
    fontWeight: '500',
    maxWidth: 160,
  },
  selectedChipPoints: {
    ...typography.label.sizes.sm,
    color: colors.brand,
  },
  selectedChipFree: {
    ...typography.label.sizes.sm,
    color: colors.textTertiary,
  },

  // None selected state
  noneSelected: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.base,
    marginBottom: spacing.base,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
  },
  noneSelectedText: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },

  // Food search
  foodSearch: {
    marginBottom: spacing.sm,
  },

  // None button
  noneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    marginTop: spacing.xs,
  },
  noneButtonText: {
    ...typography.body.sizes.sm,
    color: colors.textTertiary,
  },

  // Bottom
  bottomBar: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  continueButton: {
    backgroundColor: colors.brand,
    paddingVertical: spacing.base,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  continueText: {
    ...typography.body.sizes.md,
    color: colors.textInverse,
    fontWeight: '600',
  },

  // Review
  reviewScroll: {
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  reviewSection: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  reviewDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },
  reviewContent: { flex: 1 },
  reviewLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewLabel: {
    ...typography.body.sizes.sm,
    fontWeight: '600',
    color: colors.textPrimary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  reviewSectionPoints: {
    ...typography.label.sizes.sm,
    color: colors.brand,
    fontWeight: '600',
  },
  reviewItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  reviewItemName: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    flex: 1,
  },
  reviewItemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginLeft: spacing.sm,
  },
  reviewProcessingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  reviewItemPoints: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
  },
  reviewEmpty: {
    ...typography.body.sizes.md,
    color: colors.textTertiary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  reviewDetail: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    marginTop: 4,
  },

  // Total points
  totalPointsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.brandLight,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    marginTop: spacing.base,
  },
  totalPointsLabel: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  totalPointsValue: {
    ...typography.heading.sizes.h3,
    color: colors.brand,
    fontWeight: '700',
  },

  // Review note
  reviewNote: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    marginTop: spacing.base,
  },
  reviewNoteText: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
  },

  // Favorites
  favoritesSection: {
    marginBottom: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  favoritesLabel: {
    ...typography.label.sizes.sm,
    color: colors.textTertiary,
    marginBottom: spacing.sm,
  },
  favoritesScroll: { marginHorizontal: -spacing.xl },
  favoritesRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  favoriteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.brandLight,
    borderWidth: 1,
    borderColor: colors.brandSubtle,
  },
  favoriteChipText: {
    ...typography.body.sizes.sm,
    color: colors.brand,
    fontWeight: '500',
    maxWidth: 140,
  },

  // Save favorite
  saveFavoriteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  saveFavoriteText: {
    ...typography.body.sizes.sm,
    color: colors.brand,
    fontWeight: '600',
  },
  savedConfirmation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  savedConfirmationText: {
    ...typography.body.sizes.sm,
    color: colors.success,
    fontWeight: '500',
  },

  // Done
  doneButton: {
    backgroundColor: colors.brand,
    paddingVertical: spacing.base,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  doneButtonText: {
    ...typography.body.sizes.md,
    color: colors.textInverse,
    fontWeight: '600',
  },
});
