/**
 * Return Protocol Screen — Welcome-back flow for users returning after 7+ days
 *
 * This is the MOST empathy-critical screen in the entire app.
 * - Zero shame, zero guilt, zero "where have you been"
 * - Warm, welcoming, celebratory that they returned
 * - "You're here. That's the method working."
 * - Not paywalled — core coping feature
 */

import { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { gradients, spacing, typography, borderRadius } from '../src/theme/tokens';
import type { AppColors } from '../src/theme/tokens';
import { useTheme } from '../src/theme/ThemeContext';
import { getProfile } from '../src/services/storage';
import { detectLapse } from '../src/services/lapse-detection';
import { getLogsForRange } from '../src/services/storage';
import { trackScreen, trackEvent } from '../src/services/analytics';
import { Card } from '../src/components/ui/Card';
import { Button } from '../src/components/ui/Button';
import { Icon } from '../src/components/ui/Icon';
import type { LapseInfo, UserProfile } from '../src/types';

const RE_RAMP_STEPS = [
  {
    day: 1,
    title: 'Just log one meal',
    description: "That's it. One meal. Whatever you eat. No judgement.",
  },
  {
    day: 2,
    title: 'Try to hit your protein target',
    description: 'Protein first at one meal. The structure will feel familiar.',
  },
  {
    day: 3,
    title: 'Back to your rhythm',
    description: 'Whenever it feels right. Your timing, your plate, your pace.',
  },
];

export default function ReturnProtocolScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [lapseInfo, setLapseInfo] = useState<LapseInfo | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [weightChanged, setWeightChanged] = useState(false);

  useEffect(() => {
    trackScreen('ReturnProtocol');
    loadData();
  }, []);

  async function loadData() {
    const p = await getProfile();
    setProfile(p);

    // Get logs from last 30 days to detect lapse
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);
    const fmt = (d: Date) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${dd}`;
    };
    const logs = await getLogsForRange(fmt(thirtyDaysAgo), fmt(now));
    const info = detectLapse(logs);
    setLapseInfo(info);

    // Check if weight has changed significantly
    if (info.lastWeight && p) {
      const diff = Math.abs(info.lastWeight - p.currentWeight);
      setWeightChanged(diff > 2);
    }
  }

  function handleSkip() {
    trackEvent('return_protocol_skipped');
    router.replace('/(tabs)');
  }

  function handleCoach() {
    trackEvent('return_protocol_coach_opened');
    router.replace('/(tabs)/coach');
  }

  function handleContinue() {
    trackEvent('return_protocol_completed');
    router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Skip button */}
        <View style={styles.skipRow}>
          <Pressable onPress={handleSkip} hitSlop={12}>
            <Text style={styles.skipText}>I'm good, take me to the app</Text>
          </Pressable>
        </View>

        {/* Welcome */}
        <LinearGradient colors={[...gradients.brandCard]} style={styles.welcomeCard}>
          <Icon name="return" size={40} color="#FFFFFF" />
          <Text style={styles.welcomeTitle}>Hey. You're here.</Text>
          <Text style={styles.welcomeSubtitle}>That's what matters.</Text>
          {lapseInfo && lapseInfo.daysWithoutLogging > 0 && (
            <Text style={styles.daysAway}>
              {lapseInfo.daysWithoutLogging} days since your last log
            </Text>
          )}
        </LinearGradient>

        {/* Core message */}
        <Card variant="outlined" style={styles.card}>
          <Text style={styles.coreMessage}>
            You don't need to explain anything. Gaps happen. The only thing that matters is this moment — and you're in it.
          </Text>
          <Text style={styles.coreHighlight}>
            "Return at the next meal" — that's the entire method.
          </Text>
        </Card>

        {/* Re-ramp steps */}
        <Card variant="outlined" style={styles.card}>
          <Text style={styles.sectionTitle}>A gentle way back</Text>
          <Text style={styles.sectionSubtitle}>
            These are suggestions, not requirements. Go at your own pace.
          </Text>
          {RE_RAMP_STEPS.map((step) => (
            <View key={step.day} style={styles.stepRow}>
              <View style={[styles.stepBadge, { backgroundColor: colors.brandLight }]}>
                <Text style={[styles.stepBadgeText, { color: colors.brand }]}>{step.day}</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDescription}>{step.description}</Text>
              </View>
            </View>
          ))}
        </Card>

        {/* Weight adjustment */}
        {weightChanged && (
          <Card variant="outlined" style={styles.card}>
            <Text style={styles.sectionTitle}>Your body may have shifted</Text>
            <Text style={styles.adjustText}>
              That's completely normal. If you'd like, we can recalculate your targets based on where you are now. No pressure.
            </Text>
          </Card>
        )}

        {/* Coach prompt */}
        <Card variant="outlined" style={styles.card}>
          <Text style={styles.coachPrompt}>Want to talk through what happened?</Text>
          <Pressable style={[styles.coachButton, { backgroundColor: colors.brand }]} onPress={handleCoach}>
            <Text style={styles.coachButtonText}>Open Coach</Text>
          </Pressable>
        </Card>

        {/* Continue */}
        <Button
          title="Let's go"
          onPress={handleContinue}
          variant="primary"
          style={styles.continueButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ─────────────────────────────────────────────

function createStyles(colors: AppColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      padding: spacing.lg,
      paddingBottom: spacing['2xl'],
    },
    skipRow: {
      alignItems: 'flex-end',
      marginBottom: spacing.md,
    },
    skipText: {
      fontSize: 14,
      color: colors.textSecondary,
      textDecorationLine: 'underline',
    },
    welcomeCard: {
      borderRadius: borderRadius.xl,
      padding: spacing.xl,
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    welcomeTitle: {
      fontSize: 28,
      fontWeight: '700',
      color: '#FFFFFF',
      marginTop: spacing.md,
      letterSpacing: -0.5,
    },
    welcomeSubtitle: {
      fontSize: 18,
      color: 'rgba(255,255,255,0.85)',
      marginTop: 4,
    },
    daysAway: {
      fontSize: 13,
      color: 'rgba(255,255,255,0.6)',
      marginTop: spacing.sm,
    },
    card: {
      marginBottom: spacing.md,
      padding: spacing.md,
    },
    coreMessage: {
      fontSize: 16,
      color: colors.textPrimary,
      lineHeight: 24,
      marginBottom: spacing.sm,
    },
    coreHighlight: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.brand,
      lineHeight: 24,
      fontStyle: 'italic',
    },
    sectionTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.textPrimary,
      marginBottom: 4,
      letterSpacing: -0.3,
    },
    sectionSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: spacing.md,
    },
    stepRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: spacing.md,
    },
    stepBadge: {
      width: 32,
      height: 32,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.sm,
      marginTop: 2,
    },
    stepBadgeText: {
      fontSize: 14,
      fontWeight: '700',
    },
    stepContent: {
      flex: 1,
    },
    stepTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.textPrimary,
      marginBottom: 2,
    },
    stepDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    adjustText: {
      fontSize: 15,
      color: colors.textSecondary,
      lineHeight: 22,
    },
    coachPrompt: {
      fontSize: 15,
      color: colors.textPrimary,
      marginBottom: spacing.sm,
    },
    coachButton: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: borderRadius.md,
      alignSelf: 'flex-start',
    },
    coachButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    continueButton: {
      marginTop: spacing.md,
    },
  });
}
