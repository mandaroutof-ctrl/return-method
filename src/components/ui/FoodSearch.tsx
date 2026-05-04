import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import Animated, {
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  useReducedMotion,
} from 'react-native-reanimated';
import { spacing, typography, borderRadius, animation } from '../../theme/tokens';
import type { AppColors } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { searchFoods, getBetterSwaps } from '../../services/food-database';
import type { FoodItem, FoodCategory } from '../../types';
import { hapticLight } from '../../utils/haptics';
import { Icon } from './Icon';

// ─── Types ──────────────────────────────────────────────

export interface FoodSearchProps {
  /** Optional category filter (e.g., 'protein' in plate builder protein step) */
  category?: FoodCategory;
  /** Called when a single food is selected */
  onSelect: (food: FoodItem) => void;
  /** Input placeholder text */
  placeholder?: string;
  /** Show "Try instead?" for ultra-processed foods (default true) */
  showSwaps?: boolean;
  /** Enable multi-select mode for veg/fat steps */
  multiSelect?: boolean;
  /** Called with all selected foods in multi-select mode */
  onMultiSelect?: (foods: FoodItem[]) => void;
  /** Pre-selected food IDs for multi-select */
  initialSelections?: string[];
  /** Called when user picks "Something else..." free text fallback */
  onFreeText?: (text: string) => void;
  /** Called when user taps the barcode scan button — caller handles navigation */
  onBarcodePress?: () => void;
  /** Container style override */
  style?: ViewStyle;
}

// ─── Constants ──────────────────────────────────────────

const DEBOUNCE_MS = 300;
const SEARCH_LIMIT = 20;
const POPULAR_LIMIT = 6;

const PROCESSING_LABELS: Record<string, string> = {
  minimally_processed: 'Whole food',
  processed: 'Lightly processed',
  ultra_processed: 'Heavily processed',
};

const DIETARY_TAG_LABELS: Record<string, string> = {
  vegan: 'VN',
  vegetarian: 'V',
  pescatarian: 'P',
  halal: 'H',
  kosher: 'K',
  'gluten-free': 'GF',
  'dairy-free': 'DF',
};

// ─── Component ──────────────────────────────────────────

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function FoodSearch({
  category,
  onSelect,
  placeholder = 'Search foods...',
  showSwaps = true,
  multiSelect = false,
  onMultiSelect,
  initialSelections = [],
  onFreeText,
  onBarcodePress,
  style,
}: FoodSearchProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const reduced = useReducedMotion();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FoodItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set(initialSelections),
  );
  const [swapTarget, setSwapTarget] = useState<FoodItem | null>(null);
  const [swaps, setSwaps] = useState<FoodItem[]>([]);
  const [showResults, setShowResults] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<TextInput>(null);

  // Populate popular foods on mount (empty state)
  const popularFoods = useMemo(
    () =>
      searchFoods({
        category,
        locale: 'GB',
        limit: POPULAR_LIMIT,
        processingLevel: 'minimally_processed',
      }),
    [category],
  );

  // Debounced search
  const handleSearch = useCallback(
    (text: string) => {
      setQuery(text);

      if (debounceRef.current) clearTimeout(debounceRef.current);

      if (!text.trim()) {
        setResults([]);
        setSwapTarget(null);
        setSwaps([]);
        return;
      }

      debounceRef.current = setTimeout(() => {
        const found = searchFoods({
          query: text,
          category,
          locale: 'GB',
          limit: SEARCH_LIMIT,
        });
        setResults(found);
      }, DEBOUNCE_MS);
    },
    [category],
  );

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleSelectFood = useCallback(
    (food: FoodItem) => {
      hapticLight();

      if (multiSelect) {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          if (next.has(food.id)) {
            next.delete(food.id);
          } else {
            next.add(food.id);
          }
          // Resolve selected foods and notify
          const allResults = searchFoods({ category, locale: 'GB', limit: 200 });
          const selectedFoods = allResults.filter((f) => next.has(f.id));
          onMultiSelect?.(selectedFoods);
          return next;
        });
        return;
      }

      // Single select
      onSelect(food);

      // Show swaps for ultra-processed if enabled
      if (
        showSwaps &&
        food.processingLevel === 'ultra_processed' &&
        food.betterSwaps?.length
      ) {
        const betterSwaps = getBetterSwaps(food.id);
        if (betterSwaps.length) {
          setSwapTarget(food);
          setSwaps(betterSwaps);
          return;
        }
      }

      setQuery('');
      setResults([]);
      setShowResults(false);
    },
    [category, multiSelect, onMultiSelect, onSelect, showSwaps],
  );

  const handleSwapSelect = useCallback(
    (swap: FoodItem) => {
      hapticLight();
      onSelect(swap);
      setSwapTarget(null);
      setSwaps([]);
      setQuery('');
      setResults([]);
      setShowResults(false);
    },
    [onSelect],
  );

  const handleDismissSwaps = useCallback(() => {
    setSwapTarget(null);
    setSwaps([]);
    setQuery('');
    setResults([]);
    setShowResults(false);
  }, []);

  const handleFreeText = useCallback(() => {
    if (onFreeText && query.trim()) {
      onFreeText(query.trim());
    }
    setQuery('');
    setResults([]);
    setShowResults(false);
  }, [onFreeText, query]);

  const displayResults = query.trim() ? results : popularFoods;
  const showFreeTextOption = query.trim().length > 0;

  // ─── Processing dot color ──────────────────────────────

  const getProcessingColor = useCallback(
    (level?: string) => {
      switch (level) {
        case 'minimally_processed':
          return colors.success;
        case 'processed':
          return colors.warning;
        case 'ultra_processed':
          return colors.textTertiary;
        default:
          return colors.textTertiary;
      }
    },
    [colors],
  );

  // ─── Render items ─────────────────────────────────────

  const renderFoodItem = useCallback(
    ({ item, index }: { item: FoodItem; index: number }) => {
      const isSelected = selectedIds.has(item.id);
      const pointsLabel = item.isFreeVeg
        ? '0 pts'
        : `${item.pointsPerServing} pts`;

      return (
        <Animated.View
          entering={reduced ? undefined : FadeIn.delay(index * 30).duration(200)}
        >
          <Pressable
            style={[styles.resultRow, isSelected && styles.resultRowSelected]}
            onPress={() => handleSelectFood(item)}
            accessibilityRole="button"
            accessibilityLabel={`${item.name}, ${item.typicalServingLabel}, ${pointsLabel}`}
            accessibilityState={{ selected: isSelected }}
          >
            {/* Processing dot */}
            <View
              style={[
                styles.processingDot,
                { backgroundColor: getProcessingColor(item.processingLevel) },
              ]}
            />

            {/* Food info */}
            <View style={styles.resultInfo}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={styles.resultName}
                numberOfLines={1}
              >
                {item.name}
                <Text style={styles.resultServing}>
                  {' '}
                  · {item.typicalServingLabel}
                </Text>
              </Text>

              {/* Dietary tags */}
              {item.dietaryTags.length > 0 && (
                <View style={styles.tagsRow}>
                  {item.dietaryTags.slice(0, 3).map((tag) => (
                    <View key={tag} style={styles.tagChip}>
                      <Text maxFontSizeMultiplier={1.3} style={styles.tagText}>
                        {DIETARY_TAG_LABELS[tag] || tag}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Points badge */}
            <View
              style={[
                styles.pointsBadge,
                item.isFreeVeg && styles.pointsBadgeFree,
              ]}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={[
                  styles.pointsText,
                  item.isFreeVeg && styles.pointsTextFree,
                ]}
              >
                {pointsLabel}
              </Text>
            </View>

            {/* Multi-select checkmark */}
            {multiSelect && isSelected && (
              <View style={styles.checkmark}>
                <Icon name="check" size={14} color={colors.brand} />
              </View>
            )}
          </Pressable>
        </Animated.View>
      );
    },
    [
      colors,
      getProcessingColor,
      handleSelectFood,
      multiSelect,
      reduced,
      selectedIds,
      styles,
    ],
  );

  // ─── Swap suggestion row ──────────────────────────────

  const renderSwapSection = () => {
    if (!swapTarget || swaps.length === 0) return null;

    return (
      <Animated.View
        entering={reduced ? undefined : FadeIn.duration(250)}
        style={styles.swapSection}
      >
        <Text maxFontSizeMultiplier={1.3} style={styles.swapHeader}>
          Try instead?
        </Text>
        {swaps.map((swap) => {
          const saved = swapTarget.pointsPerServing - swap.pointsPerServing;
          return (
            <Pressable
              key={swap.id}
              style={styles.swapRow}
              onPress={() => handleSwapSelect(swap)}
              accessibilityRole="button"
              accessibilityLabel={`${swap.name}, ${swap.pointsPerServing} points${saved > 0 ? `, saves ${saved} points` : ''}`}
            >
              <View style={styles.resultInfo}>
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={styles.swapName}
                  numberOfLines={1}
                >
                  {swap.name}
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.swapServing}>
                  {swap.typicalServingLabel} · {swap.pointsPerServing} pts
                </Text>
              </View>
              {saved > 0 && (
                <View style={styles.savedBadge}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.savedText}>
                    Saves {saved}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
        <Pressable
          style={styles.dismissSwaps}
          onPress={handleDismissSwaps}
          accessibilityRole="button"
          accessibilityLabel="Keep original selection"
        >
          <Text maxFontSizeMultiplier={1.3} style={styles.dismissSwapsText}>
            Keep {swapTarget.name}
          </Text>
        </Pressable>
      </Animated.View>
    );
  };

  // ─── Footer: "Something else..." ─────────────────────

  const renderFooter = () => {
    if (!showFreeTextOption) return null;

    return (
      <Pressable
        style={styles.freeTextRow}
        onPress={handleFreeText}
        accessibilityRole="button"
        accessibilityLabel={`Something else: ${query}`}
      >
        <Icon name="plus" size={16} color={colors.textTertiary} />
        <Text
          maxFontSizeMultiplier={1.3}
          style={styles.freeTextLabel}
          numberOfLines={1}
        >
          Something else...{' '}
          <Text style={styles.freeTextQuery}>"{query}"</Text>
        </Text>
      </Pressable>
    );
  };

  // ─── Empty state header ───────────────────────────────

  const renderHeader = () => {
    if (query.trim() || displayResults.length === 0) return null;

    return (
      <Text maxFontSizeMultiplier={1.3} style={styles.popularHeader}>
        Popular
      </Text>
    );
  };

  // ─── Render ───────────────────────────────────────────

  return (
    <View style={[styles.container, style]}>
      {/* Search input */}
      <View style={[styles.inputContainer, showResults && styles.inputFocused]}>
        <Icon name="search" size={18} color={colors.textTertiary} />
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={query}
          onChangeText={handleSearch}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          maxFontSizeMultiplier={1.3}
          returnKeyType="search"
          autoCorrect={false}
          onFocus={() => setShowResults(true)}
          accessibilityLabel={placeholder}
        />
        {query.length > 0 && (
          <Pressable
            onPress={() => {
              setQuery('');
              setResults([]);
              setSwapTarget(null);
              setSwaps([]);
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <Icon name="close" size={16} color={colors.textTertiary} />
          </Pressable>
        )}
        {onBarcodePress && (
          <Pressable
            onPress={onBarcodePress}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Scan barcode"
          >
            <Icon name="barcode" size={20} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>

      {/* Results list */}
      {showResults && !swapTarget && (
        <FlatList
          data={displayResults}
          keyExtractor={(item) => item.id}
          renderItem={renderFoodItem}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          keyboardShouldPersistTaps="handled"
          style={styles.resultsList}
          contentContainerStyle={styles.resultsContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Swap suggestion */}
      {renderSwapSection()}
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: {
      width: '100%',
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceElevated,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
      gap: spacing.sm,
    },
    inputFocused: {
      borderColor: colors.borderFocused,
      backgroundColor: colors.surface,
    },
    input: {
      flex: 1,
      paddingVertical: spacing.md,
      ...typography.body.sizes.md,
      color: colors.textPrimary,
    },

    // Results list
    resultsList: {
      maxHeight: 320,
      marginTop: spacing.sm,
      backgroundColor: colors.surface,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    resultsContent: {
      paddingVertical: spacing.xs,
    },
    popularHeader: {
      ...typography.label.sizes.sm,
      color: colors.textTertiary,
      paddingHorizontal: spacing.base,
      paddingTop: spacing.sm,
      paddingBottom: spacing.xs,
    },

    // Result row
    resultRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.md,
      gap: spacing.sm,
    },
    resultRowSelected: {
      backgroundColor: colors.brandLight,
    },
    processingDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    resultInfo: {
      flex: 1,
      gap: 2,
    },
    resultName: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
    },
    resultServing: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
    },
    tagsRow: {
      flexDirection: 'row',
      gap: spacing.xs,
      marginTop: 2,
    },
    tagChip: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: borderRadius.sm,
      paddingHorizontal: spacing.xs,
      paddingVertical: 1,
    },
    tagText: {
      ...typography.label.sizes.sm,
      fontSize: 9,
      color: colors.textTertiary,
    },

    // Points badge
    pointsBadge: {
      backgroundColor: colors.brandLight,
      borderRadius: borderRadius.full,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
    pointsBadgeFree: {
      backgroundColor: colors.surfaceElevated,
    },
    pointsText: {
      ...typography.label.sizes.sm,
      color: colors.brand,
    },
    pointsTextFree: {
      color: colors.textTertiary,
    },

    // Multi-select checkmark
    checkmark: {
      marginLeft: spacing.xs,
    },

    // Swap section
    swapSection: {
      marginTop: spacing.sm,
      backgroundColor: colors.accentLight,
      borderRadius: borderRadius.md,
      padding: spacing.base,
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
    swapName: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      fontWeight: '500',
    },
    swapServing: {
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

    // Free text fallback
    freeTextRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      gap: spacing.sm,
    },
    freeTextLabel: {
      ...typography.body.sizes.md,
      color: colors.textTertiary,
      flex: 1,
    },
    freeTextQuery: {
      color: colors.textSecondary,
      fontStyle: 'italic',
    },
  });
