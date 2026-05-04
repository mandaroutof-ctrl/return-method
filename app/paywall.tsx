/**
 * Paywall Screen — ReturnMethod Premium
 *
 * Design rules:
 * - No countdown timers, no urgency language, no dark patterns
 * - Clean, honest, calm
 * - Annual highlighted as BEST VALUE (terracotta badge)
 * - Error shown inline, never in Alert
 */

import { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { gradients, spacing, typography, borderRadius, shadows } from '../src/theme/tokens';
import type { AppColors } from '../src/theme/tokens';
import { useTheme } from '../src/theme/ThemeContext';
import { useSubscription } from '../src/context/SubscriptionContext';
import { getOfferings, purchasePackage, restorePurchases } from '../src/services/purchases';
import { trackEvent } from '../src/services/analytics';
import { Icon } from '../src/components/ui/Icon';
import type { PurchasesOffering, PurchasesPackage } from 'react-native-purchases';

const BENEFITS = [
  'All 12 weeks of lessons',
  'Unlimited AI coaching',
  'Photo meal logging',
  'Health data sync',
];

export default function PaywallScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { source } = useLocalSearchParams<{ source?: string }>();
  const { refresh } = useSubscription();

  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [selectedPkg, setSelectedPkg] = useState<PurchasesPackage | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    trackEvent('paywall_viewed', { source: source ?? 'unknown' });
    getOfferings().then((o) => {
      if (o) {
        setOffering(o);
        // Default to annual if available
        const annual = o.annual ?? o.availablePackages[1] ?? o.availablePackages[0];
        if (annual) setSelectedPkg(annual);
      }
    });
  }, [source]);

  async function handleSubscribe() {
    if (!selectedPkg || purchasing) return;
    const plan = selectedPkg.packageType === 'ANNUAL' ? 'annual' : 'monthly';
    trackEvent('purchase_started', { plan });
    setPurchasing(true);
    setErrorText(null);

    const result = await purchasePackage(selectedPkg);

    if (result.success) {
      trackEvent('purchase_completed', { plan });
      await refresh();
      router.back();
    } else if (result.cancelled) {
      trackEvent('purchase_cancelled', { plan });
      setPurchasing(false);
    } else {
      trackEvent('purchase_failed', { plan, error_code: result.error ?? 'unknown' });
      setErrorText(result.error ?? 'Something went wrong. Please try again.');
      setPurchasing(false);
    }
  }

  async function handleRestore() {
    setRestoring(true);
    setErrorText(null);
    const status = await restorePurchases();
    trackEvent('purchase_restored', { restored: status.isPremium });
    if (status.isPremium) {
      await refresh();
      router.back();
    } else {
      setErrorText('No previous purchases found for this Apple ID.');
    }
    setRestoring(false);
  }

  function handleClose() {
    trackEvent('paywall_dismissed', { source: source ?? 'unknown' });
    router.back();
  }

  const monthlyPkg = offering?.monthly ?? offering?.availablePackages.find(
    (p) => p.packageType === 'MONTHLY'
  );
  const annualPkg = offering?.annual ?? offering?.availablePackages.find(
    (p) => p.packageType === 'ANNUAL'
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Close button */}
      <Pressable
        style={styles.closeButton}
        onPress={handleClose}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Close"
      >
        <Icon name="close" size={20} color={colors.textInverse} />
      </Pressable>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Header gradient */}
        <LinearGradient
          colors={gradients.brandDeep}
          style={styles.header}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.premiumLabel}>RETURNMETHOD</Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.headline}>Premium</Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.subheadline}>
            The full method. No compromises.
          </Text>
        </LinearGradient>

        {/* Benefits */}
        <View style={styles.benefitsSection}>
          {BENEFITS.map((benefit) => (
            <View key={benefit} style={styles.benefitRow}>
              <View style={styles.benefitCheck}>
                <Icon name="check" size={14} color={colors.brand} />
              </View>
              <Text maxFontSizeMultiplier={1.3} style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </View>

        {/* Pricing cards */}
        {(monthlyPkg || annualPkg) ? (
          <View style={styles.pricingSection}>
            {monthlyPkg && (
              <Pressable
                style={[
                  styles.pricingCard,
                  selectedPkg?.identifier === monthlyPkg.identifier && styles.pricingCardSelected,
                ]}
                onPress={() => {
                  setSelectedPkg(monthlyPkg);
                  trackEvent('paywall_plan_selected', { plan: 'monthly' });
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: selectedPkg?.identifier === monthlyPkg.identifier }}
                accessibilityLabel="Monthly plan"
              >
                <Text maxFontSizeMultiplier={1.2} style={styles.pricingLabel}>Monthly</Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.pricingPrice}>
                  {monthlyPkg.product.priceString}/month
                </Text>
              </Pressable>
            )}

            {annualPkg && (
              <Pressable
                style={[
                  styles.pricingCard,
                  styles.pricingCardAnnual,
                  selectedPkg?.identifier === annualPkg.identifier && styles.pricingCardSelected,
                ]}
                onPress={() => {
                  setSelectedPkg(annualPkg);
                  trackEvent('paywall_plan_selected', { plan: 'annual' });
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: selectedPkg?.identifier === annualPkg.identifier }}
                accessibilityLabel="Annual plan — best value"
              >
                <View style={styles.bestValueBadge}>
                  <Text maxFontSizeMultiplier={1.1} style={styles.bestValueText}>BEST VALUE</Text>
                </View>
                <Text maxFontSizeMultiplier={1.2} style={styles.pricingLabel}>Annual</Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.pricingPrice}>
                  {annualPkg.product.priceString}/year
                </Text>
              </Pressable>
            )}
          </View>
        ) : (
          // No offerings loaded — fallback static prices
          <View style={styles.pricingSection}>
            <View style={[styles.pricingCard, styles.pricingCardSelected]}>
              <Text maxFontSizeMultiplier={1.2} style={styles.pricingLabel}>Monthly</Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.pricingPrice}>£9.99/month</Text>
            </View>
            <View style={[styles.pricingCard, styles.pricingCardAnnual, styles.pricingCardSelected]}>
              <View style={styles.bestValueBadge}>
                <Text maxFontSizeMultiplier={1.1} style={styles.bestValueText}>BEST VALUE</Text>
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.pricingLabel}>Annual</Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.pricingPrice}>£59.99/year</Text>
            </View>
          </View>
        )}

        {/* Error text */}
        {errorText && (
          <Text maxFontSizeMultiplier={1.2} style={styles.errorText}>{errorText}</Text>
        )}

        {/* Subscribe button */}
        <Pressable
          style={[styles.subscribeButton, (purchasing || !selectedPkg) && styles.subscribeButtonDisabled]}
          onPress={handleSubscribe}
          disabled={purchasing || !selectedPkg}
          accessibilityRole="button"
          accessibilityLabel={purchasing ? 'Processing purchase' : 'Subscribe'}
        >
          {purchasing ? (
            <ActivityIndicator color={colors.textInverse} />
          ) : (
            <Text maxFontSizeMultiplier={1.2} style={styles.subscribeButtonText}>Subscribe</Text>
          )}
        </Pressable>

        {/* Restore */}
        <Pressable
          onPress={handleRestore}
          disabled={restoring}
          accessibilityRole="button"
          accessibilityLabel="Restore previous purchases"
          style={styles.restoreButton}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.restoreText}>
            {restoring ? 'Restoring...' : 'Restore purchases'}
          </Text>
        </Pressable>

        {/* Fine print */}
        <Text maxFontSizeMultiplier={1.1} style={styles.finePrint}>
          Cancel any time in App Store Settings. Prices in GBP.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  closeButton: {
    position: 'absolute',
    top: 56,
    right: spacing.lg,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: {
    paddingBottom: spacing['4xl'],
  },

  // Header
  header: {
    paddingTop: spacing['4xl'],
    paddingBottom: spacing['3xl'],
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  premiumLabel: {
    ...typography.label.sizes.sm,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 2,
    marginBottom: spacing.sm,
  },
  headline: {
    fontSize: 40,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -1,
    marginBottom: spacing.sm,
  },
  subheadline: {
    ...typography.body.sizes.md,
    color: 'rgba(255,255,255,0.75)',
  },

  // Benefits
  benefitsSection: {
    padding: spacing.xl,
    gap: spacing.base,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  benefitCheck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brandLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  benefitText: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    fontWeight: '500',
  },

  // Pricing
  pricingSection: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  pricingCard: {
    flex: 1,
    padding: spacing.base,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    ...shadows.sm,
  },
  pricingCardAnnual: {
    borderColor: colors.accent,
  },
  pricingCardSelected: {
    borderColor: colors.brand,
    backgroundColor: colors.brandLight,
  },
  pricingLabel: {
    ...typography.label.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  pricingPrice: {
    ...typography.heading.sizes.h3,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  bestValueBadge: {
    backgroundColor: colors.accent,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginBottom: spacing.xs,
  },
  bestValueText: {
    ...typography.label.sizes.sm,
    color: '#FFFFFF',
    fontSize: 9,
    letterSpacing: 0.8,
  },

  // Error
  errorText: {
    ...typography.body.sizes.sm,
    color: colors.error,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.sm,
  },

  // Subscribe
  subscribeButton: {
    marginHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.brand,
    alignItems: 'center',
    ...shadows.glow,
  },
  subscribeButtonDisabled: {
    opacity: 0.5,
  },
  subscribeButtonText: {
    ...typography.body.sizes.md,
    color: colors.textInverse,
    fontWeight: '700',
  },

  // Restore
  restoreButton: {
    alignItems: 'center',
    paddingVertical: spacing.base,
  },
  restoreText: {
    ...typography.body.sizes.sm,
    color: colors.textTertiary,
  },

  // Fine print
  finePrint: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
});
