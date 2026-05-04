import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { spacing, typography, borderRadius } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { Icon } from '../../src/components/ui/Icon';
import { RestaurantChain, RestaurantMenuItem } from '../../src/types';
import { searchChains, getRecommendedItems } from '../../src/services/restaurant-service';

type TabType = 'chains' | 'cuisine';

// ─── Cuisine Guide (existing) ─────────────────────────────

type CuisineType =
  | 'italian'
  | 'asian'
  | 'indian'
  | 'mexican'
  | 'british'
  | 'mediterranean'
  | 'fast_food'
  | 'other';

interface CuisineGuide {
  id: CuisineType;
  label: string;
  proteinOptions: string;
  vegOptions: string;
  carbAdvice: string;
  watchOut: string;
  orderTip: string;
}

const cuisineGuides: CuisineGuide[] = [
  {
    id: 'italian',
    label: 'Italian',
    proteinOptions: 'Grilled chicken, fish, prawns, meatballs, or bresaola',
    vegOptions: 'Side salad, grilled vegetables, rocket, or spinach',
    carbAdvice: 'Choose one: pasta OR bread OR risotto. Not all three.',
    watchOut: 'Bread basket before the meal. Ask them to bring it with the main.',
    orderTip: 'Start with a protein antipasti. Then a pasta or main — not both.',
  },
  {
    id: 'asian',
    label: 'Chinese / Thai / Vietnamese',
    proteinOptions: 'Stir-fried chicken, prawns, tofu, or steamed fish',
    vegOptions: 'Stir-fried vegetables, pak choi, edamame, or morning glory',
    carbAdvice: 'One portion of rice or noodles. Share if possible.',
    watchOut: 'Sweet sauces (sweet and sour, teriyaki) add hidden points. Ask for sauce on the side.',
    orderTip: 'One protein dish + one vegetable dish + rice to share.',
  },
  {
    id: 'indian',
    label: 'Indian',
    proteinOptions: 'Tandoori chicken, tikka, grilled fish, dal, or paneer',
    vegOptions: 'Side salad, raita, or any vegetable curry',
    carbAdvice: 'One naan OR rice. Not both. Chapati is a lighter option.',
    watchOut: 'Creamy curries (korma, masala) are higher in points. Dry dishes and tandoori are lighter.',
    orderTip: 'Tandoori or tikka + one vegetable side + one carb. Skip the poppadoms.',
  },
  {
    id: 'mexican',
    label: 'Mexican',
    proteinOptions: 'Grilled chicken, steak, fish, or black beans',
    vegOptions: 'Pico de gallo, grilled peppers, lettuce, or guacamole (small portion)',
    carbAdvice: 'One tortilla or a burrito bowl (no tortilla). Skip the chips.',
    watchOut: 'Sour cream, cheese, and chips stack up fast. Choose one topping.',
    orderTip: 'Burrito bowl with protein, beans, veg, and salsa. Skip the extras.',
  },
  {
    id: 'british',
    label: 'British / Pub',
    proteinOptions: 'Grilled chicken, steak, fish (not battered), or roast meat',
    vegOptions: 'Side salad, steamed veg, or peas',
    carbAdvice: 'Chips OR jacket potato OR mash. Choose one.',
    watchOut: 'Battered fish, pies, and sauces add hidden points. Grilled is almost always better.',
    orderTip: 'Grilled protein + side salad or veg + one carb. Simple.',
  },
  {
    id: 'mediterranean',
    label: 'Mediterranean / Greek',
    proteinOptions: 'Grilled lamb, chicken souvlaki, fish, or halloumi',
    vegOptions: 'Greek salad, grilled aubergine, tzatziki, or roasted peppers',
    carbAdvice: 'Pitta bread or a small portion of rice. Not both.',
    watchOut: 'Olive oil is healthy but high in points. Dressings on the side.',
    orderTip: 'Mezze with protein focus + salad. Mediterranean is naturally plate-formula friendly.',
  },
  {
    id: 'fast_food',
    label: 'Fast Food / Takeaway',
    proteinOptions: 'Grilled chicken burger (not crispy), plain beef burger, or grilled wrap',
    vegOptions: 'Side salad instead of chips, or keep chips small',
    carbAdvice: 'The bun or wrap counts. Skip the chips if you have the bun.',
    watchOut: 'Meal deals stack carbs: bun + chips + drink. Pick two, not three.',
    orderTip: 'Grilled option + water or diet drink. Remove one layer of carbs.',
  },
  {
    id: 'other',
    label: 'Any Restaurant',
    proteinOptions: 'Scan the menu for grilled, baked, or roasted protein first',
    vegOptions: 'Ask for a side salad or extra vegetables. Most restaurants will do this',
    carbAdvice: 'Choose one carb per meal. If unsure, skip bread and have the main carb.',
    watchOut: 'Starters + mains + dessert is three meals. Pick two courses, not three.',
    orderTip: 'Protein first on the menu. Then veg. Then one carb. Enjoy it.',
  },
];

// ─── Main Screen ──────────────────────────────────────────

export default function RestaurantModeScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [activeTab, setActiveTab] = useState<TabType>('chains');
  const [selectedCuisine, setSelectedCuisine] = useState<CuisineType | null>(null);
  const [selectedChain, setSelectedChain] = useState<RestaurantChain | null>(null);

  const guide = selectedCuisine
    ? cuisineGuides.find((c) => c.id === selectedCuisine) || null
    : null;

  const chains = searchChains();

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={[colors.brandLight, colors.background]} style={styles.headerGradient}>
        <SafeAreaView edges={['top']}>
          <View style={styles.header}>
            <View style={styles.headerTopRow}>
              <View style={{ flex: 1 }}>
                <Text maxFontSizeMultiplier={1.3} style={styles.title}>Restaurant Mode</Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.subtitle}>
                  The plate formula works everywhere.
                </Text>
              </View>
              <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
                <Icon name="close" size={24} color={colors.textPrimary} />
              </Pressable>
            </View>

        {/* Tab Switcher */}
        <View style={styles.tabBar}>
          <Pressable
            style={[styles.tab, activeTab === 'chains' && styles.tabActive]}
            onPress={() => {
              setActiveTab('chains');
              setSelectedCuisine(null);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'chains' }}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.tabText, activeTab === 'chains' && styles.tabTextActive]}
            >
              UK Chains
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === 'cuisine' && styles.tabActive]}
            onPress={() => {
              setActiveTab('cuisine');
              setSelectedChain(null);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'cuisine' }}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.tabText, activeTab === 'cuisine' && styles.tabTextActive]}
            >
              Cuisine Guide
            </Text>
          </Pressable>
        </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'chains' ? (
          selectedChain ? (
            <ChainDetailView
              chain={selectedChain}
              onBack={() => setSelectedChain(null)}
            />
          ) : (
            <ChainListView
              chains={chains}
              onSelectChain={setSelectedChain}
            />
          )
        ) : guide ? (
          <CuisineDetailView
            guide={guide}
            onBack={() => setSelectedCuisine(null)}
          />
        ) : (
          <CuisineListView
            cuisines={cuisineGuides}
            onSelectCuisine={setSelectedCuisine}
          />
        )}
      </ScrollView>
    </View>
  );
}

// ─── Chain List View ──────────────────────────────────────

function ChainListView({
  chains,
  onSelectChain,
}: {
  chains: RestaurantChain[];
  onSelectChain: (chain: RestaurantChain) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View>
      <Text maxFontSizeMultiplier={1.3} style={styles.instruction}>
        Where are you eating?
      </Text>

      <View style={styles.quickRules}>
        <Text maxFontSizeMultiplier={1.3} style={styles.quickRulesTitle}>
          The universal rule
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.quickRulesText}>
          1. Find protein on the menu{'\n'}
          2. Order vegetables or salad{'\n'}
          3. Choose one carb{'\n'}
          4. Enjoy your meal
        </Text>
      </View>

      <Text maxFontSizeMultiplier={1.3} style={styles.sectionLabel}>
        Popular UK chains with points:
      </Text>

      <View style={styles.grid}>
        {chains.map((chain) => (
          <Pressable
            key={chain.id}
            style={styles.chainCard}
            onPress={() => onSelectChain(chain)}
            accessibilityLabel={`${chain.name} menu guide`}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.chainName}>
              {chain.name}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.chainItemCount}>
              {chain.menuItems.length} items
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ─── Chain Detail View ────────────────────────────────────

function ChainDetailView({
  chain,
  onBack,
}: {
  chain: RestaurantChain;
  onBack: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const recommended = getRecommendedItems(chain.id);
  const otherItems = chain.menuItems.filter((m) => !m.isRecommended);

  return (
    <View>
      <Pressable style={styles.backRow} onPress={onBack}>
        <Text maxFontSizeMultiplier={1.3} style={styles.backText}>
          ← All chains
        </Text>
      </Pressable>

      <Text maxFontSizeMultiplier={1.3} style={styles.chainDetailTitle}>
        {chain.name}
      </Text>

      {/* Order Tip */}
      <View style={styles.tipCard}>
        <Text maxFontSizeMultiplier={1.3} style={styles.tipLabel}>
          ORDER TIP
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.tipText}>
          {chain.orderTip}
        </Text>
      </View>

      {/* Recommended Items */}
      {recommended.length > 0 && (
        <View style={styles.menuSection}>
          <Text maxFontSizeMultiplier={1.3} style={styles.menuSectionTitle}>
            Plate formula picks
          </Text>
          {recommended.map((item) => (
            <MenuItemCard key={item.id} item={item} isRecommended />
          ))}
        </View>
      )}

      {/* Other Items */}
      {otherItems.length > 0 && (
        <View style={styles.menuSection}>
          <Text maxFontSizeMultiplier={1.3} style={styles.menuSectionTitle}>
            Other popular items
          </Text>
          {otherItems.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </View>
      )}

      {/* Watch Out */}
      <View style={styles.watchOutCard}>
        <Text maxFontSizeMultiplier={1.3} style={styles.watchOutLabel}>
          WATCH OUT FOR
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.watchOutText}>
          {chain.watchOut}
        </Text>
      </View>

      {/* Reminder */}
      <View style={styles.reminderCard}>
        <Text maxFontSizeMultiplier={1.3} style={styles.reminderText}>
          One restaurant meal does not break the system. Enjoy your evening.
          Return to rhythm at the next meal.
        </Text>
      </View>
    </View>
  );
}

// ─── Menu Item Card ───────────────────────────────────────

function MenuItemCard({
  item,
  isRecommended,
}: {
  item: RestaurantMenuItem;
  isRecommended?: boolean;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={[styles.menuItem, isRecommended && styles.menuItemRecommended]}>
      <View style={styles.menuItemHeader}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={styles.menuItemName}
          numberOfLines={2}
        >
          {item.name}
        </Text>
        <View style={styles.menuItemStats}>
          <Text maxFontSizeMultiplier={1.3} style={styles.menuItemPoints}>
            {item.totalPoints} pts
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.menuItemProtein}>
            {item.proteinG}g protein
          </Text>
        </View>
      </View>
      {item.plateFormulaNotes && (
        <Text maxFontSizeMultiplier={1.3} style={styles.menuItemNotes}>
          {item.plateFormulaNotes}
        </Text>
      )}
    </View>
  );
}

// ─── Cuisine List View (existing) ─────────────────────────

function CuisineListView({
  cuisines,
  onSelectCuisine,
}: {
  cuisines: CuisineGuide[];
  onSelectCuisine: (id: CuisineType) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View>
      <Text maxFontSizeMultiplier={1.3} style={styles.instruction}>
        What kind of restaurant?
      </Text>

      <View style={styles.quickRules}>
        <Text maxFontSizeMultiplier={1.3} style={styles.quickRulesTitle}>
          The universal rule
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.quickRulesText}>
          1. Find protein on the menu{'\n'}
          2. Order vegetables or salad{'\n'}
          3. Choose one carb{'\n'}
          4. Enjoy your meal
        </Text>
      </View>

      <Text maxFontSizeMultiplier={1.3} style={styles.sectionLabel}>
        Or get specific guidance:
      </Text>

      <View style={styles.grid}>
        {cuisines.map((cuisine) => (
          <Pressable
            key={cuisine.id}
            style={styles.cuisineCard}
            onPress={() => onSelectCuisine(cuisine.id)}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.cuisineName}>
              {cuisine.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ─── Cuisine Detail View (existing) ───────────────────────

function CuisineDetailView({
  guide,
  onBack,
}: {
  guide: CuisineGuide;
  onBack: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View>
      <Pressable style={styles.backRow} onPress={onBack}>
        <Text maxFontSizeMultiplier={1.3} style={styles.backText}>
          ← All cuisines
        </Text>
      </Pressable>

      <Text maxFontSizeMultiplier={1.3} style={styles.cuisineTitle}>
        {guide.label}
      </Text>

      <View style={styles.guideCard}>
        <GuideSection number="1" label="Find protein" detail={guide.proteinOptions} />
        <GuideSection number="2" label="Add vegetables" detail={guide.vegOptions} />
        <GuideSection number="3" label="Choose one carb" detail={guide.carbAdvice} />
      </View>

      <View style={styles.watchOutCard}>
        <Text maxFontSizeMultiplier={1.3} style={styles.watchOutLabel}>
          WATCH OUT FOR
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.watchOutText}>
          {guide.watchOut}
        </Text>
      </View>

      <View style={styles.tipCard}>
        <Text maxFontSizeMultiplier={1.3} style={styles.tipLabel}>
          ORDER TIP
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.tipText}>
          {guide.orderTip}
        </Text>
      </View>

      <View style={styles.reminderCard}>
        <Text maxFontSizeMultiplier={1.3} style={styles.reminderText}>
          One restaurant meal does not break the system. Enjoy your evening.
          Return to rhythm at the next meal.
        </Text>
      </View>
    </View>
  );
}

// ─── Guide Section Helper ─────────────────────────────────

function GuideSection({
  number,
  label,
  detail,
}: {
  number: string;
  label: string;
  detail: string;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.guideSection}>
      <View style={styles.guideNumber}>
        <Text maxFontSizeMultiplier={1.3} style={styles.guideNumberText}>
          {number}
        </Text>
      </View>
      <View style={styles.guideContent}>
        <Text maxFontSizeMultiplier={1.3} style={styles.guideLabel}>
          {label}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.guideDetail}>
          {detail}
        </Text>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  headerGradient: {
    paddingBottom: spacing.sm,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.heading.sizes.h2,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },

  // Tab bar
  tabBar: {
    flexDirection: 'row',
    marginTop: spacing.base,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: borderRadius.md - 2,
  },
  tabActive: {
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  tabText: {
    ...typography.body.sizes.sm,
    fontWeight: '600',
    color: colors.textTertiary,
  },
  tabTextActive: {
    color: colors.brand,
  },

  scroll: {
    padding: spacing.xl,
    paddingBottom: spacing['5xl'],
  },

  instruction: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.base,
  },

  // Quick rules
  quickRules: {
    backgroundColor: colors.brandLight,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },
  quickRulesTitle: {
    ...typography.heading.sizes.h3,
    color: colors.brand,
    marginBottom: spacing.sm,
  },
  quickRulesText: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    lineHeight: 26,
  },

  sectionLabel: {
    ...typography.body.sizes.sm,
    color: colors.textTertiary,
    fontWeight: '600',
    marginBottom: spacing.md,
  },

  // Chain grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chainCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.base,
    paddingHorizontal: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: '45%',
    flexGrow: 1,
    alignItems: 'center',
  },
  chainName: {
    ...typography.body.sizes.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  chainItemCount: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    marginTop: spacing.xs,
  },

  // Chain detail
  chainDetailTitle: {
    ...typography.heading.sizes.h2,
    color: colors.textPrimary,
    marginBottom: spacing.base,
  },

  // Menu sections
  menuSection: {
    marginTop: spacing.xl,
  },
  menuSectionTitle: {
    ...typography.body.sizes.sm,
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },

  // Menu item card
  menuItem: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  menuItemRecommended: {
    borderColor: colors.brandSubtle,
    backgroundColor: colors.brandLight,
  },
  menuItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  menuItemName: {
    ...typography.body.sizes.md,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.md,
  },
  menuItemStats: {
    alignItems: 'flex-end',
  },
  menuItemPoints: {
    ...typography.body.sizes.sm,
    fontWeight: '700',
    color: colors.brand,
  },
  menuItemProtein: {
    ...typography.body.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  menuItemNotes: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    lineHeight: 20,
  },

  // Cuisine grid
  cuisineCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.base,
    paddingHorizontal: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: '45%',
    flexGrow: 1,
    alignItems: 'center',
  },
  cuisineName: {
    ...typography.body.sizes.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  // Back
  backRow: {
    marginBottom: spacing.base,
  },
  backText: {
    ...typography.body.sizes.md,
    color: colors.brand,
    fontWeight: '500',
  },

  cuisineTitle: {
    ...typography.heading.sizes.h2,
    color: colors.textPrimary,
    marginBottom: spacing.xl,
  },

  // Guide
  guideCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xl,
  },
  guideSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  guideNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    marginTop: 2,
  },
  guideNumberText: {
    ...typography.body.sizes.sm,
    color: colors.textInverse,
    fontWeight: '700',
  },
  guideContent: {
    flex: 1,
  },
  guideLabel: {
    ...typography.body.sizes.md,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  guideDetail: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },

  // Watch out
  watchOutCard: {
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginTop: spacing.base,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  watchOutLabel: {
    ...typography.body.sizes.xs,
    color: colors.accent,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  watchOutText: {
    ...typography.body.sizes.sm,
    color: colors.textPrimary,
    lineHeight: 20,
  },

  // Tip
  tipCard: {
    backgroundColor: colors.brandLight,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginTop: spacing.sm,
  },
  tipLabel: {
    ...typography.body.sizes.xs,
    color: colors.brand,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  tipText: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    fontWeight: '500',
    lineHeight: 24,
  },

  // Reminder
  reminderCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginTop: spacing.base,
  },
  reminderText: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
