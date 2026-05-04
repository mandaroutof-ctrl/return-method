/**
 * Weekly Report Screen — "Your week in review"
 *
 * Design rules:
 * - Green = positive/achieved, Amber = attention/focus
 * - NEVER red = failure/shame
 * - Lead with wins, end with gentle focus
 * - No premium gate — available to all users
 */

import { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Share,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { router } from 'expo-router';
import { gradients, spacing, typography, borderRadius, shadows } from '../src/theme/tokens';
import type { AppColors } from '../src/theme/tokens';
import { useTheme } from '../src/theme/ThemeContext';
import { useEntranceAnimation } from '../src/hooks/useEntranceAnimation';
import {
  getProfile,
  getLogsForRange,
  getPatterns,
  getInsights,
} from '../src/services/storage';
import { generateWeeklyReport } from '../src/services/weekly-report';
import { detectPlateau } from '../src/services/plateau-detection';
import { trackScreen } from '../src/services/analytics';
import type { WeeklyReport } from '../src/types';
import { Card } from '../src/components/ui/Card';
import { Icon } from '../src/components/ui/Icon';

function getWeekRange(): { start: string; end: string } {
  const now = new Date();
  // Go back to last Monday
  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - diff - 7); // Previous week's Monday
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const fmt = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  };

  return { start: fmt(monday), end: fmt(sunday) };
}

function formatDateRange(start: string, end: string): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const s = new Date(start + 'T12:00:00');
  const e = new Date(end + 'T12:00:00');
  return `${s.getDate()} ${months[s.getMonth()]} – ${e.getDate()} ${months[e.getMonth()]}`;
}

function trendArrow(trend: WeeklyReport['weightTrend']): { symbol: string; color: string } {
  switch (trend) {
    case 'down': return { symbol: '↓', color: '#1A6B5A' };
    case 'up': return { symbol: '↑', color: '#E08A52' };
    case 'stable': return { symbol: '→', color: '#8A8A8E' };
    default: return { symbol: '—', color: '#8A8A8E' };
  }
}

export default function WeeklyReportScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { enter } = useEntranceAnimation();
  const [report, setReport] = useState<WeeklyReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    trackScreen('WeeklyReport');
    loadReport();
  }, []);

  async function loadReport() {
    try {
      const profile = await getProfile();
      if (!profile) { setLoading(false); return; }

      const { start, end } = getWeekRange();
      const logs = await getLogsForRange(start, end);
      const patterns = await getPatterns();
      const insights = await getInsights();

      // Gather weight entries from daily logs
      const weightEntries = logs
        .filter((l) => l.weight !== undefined)
        .map((l) => ({ date: l.date, weight: l.weight! }));

      // Check plateau
      const plateau = detectPlateau(weightEntries, logs, profile);

      const weeklyReport = generateWeeklyReport(
        start, end, logs, weightEntries, profile, patterns, insights, plateau.status
      );
      setReport(weeklyReport);
    } catch {
      // Fail gracefully
    } finally {
      setLoading(false);
    }
  }

  async function handleShare() {
    if (!report) return;
    const { symbol } = trendArrow(report.weightTrend);
    const lines = [
      `ReturnMethod — Week of ${formatDateRange(report.weekStartDate, report.weekEndDate)}`,
      '',
      `Weight: ${symbol} ${report.weightChange !== undefined ? `${report.weightChange > 0 ? '+' : ''}${report.weightChange}kg` : 'No data'}`,
      `Logged: ${report.loggingDays}/7 days`,
      `Protein: ${Math.round(report.proteinConsistency * 100)}%`,
      '',
      ...report.wins.map((w) => `✓ ${w}`),
    ];
    if (report.focus) lines.push('', `Focus: ${report.focus}`);

    await Share.share({ message: lines.join('\n') });
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[...gradients.brandCard]} style={styles.gradientHeader}>
          <SafeAreaView edges={['top']}>
            <View style={styles.headerRow}>
              <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Go back">
                <Icon name="chevronLeft" size={24} color="#FFFFFF" />
              </Pressable>
              <View style={{ width: 24 }} />
            </View>
          </SafeAreaView>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand} />
        </View>
      </View>
    );
  }

  if (!report) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[...gradients.brandCard]} style={styles.gradientHeader}>
          <SafeAreaView edges={['top']}>
            <View style={styles.headerRow}>
              <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Go back">
                <Icon name="chevronLeft" size={24} color="#FFFFFF" />
              </Pressable>
              <View style={{ width: 24 }} />
            </View>
          </SafeAreaView>
        </LinearGradient>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Not enough data for a weekly report yet. Keep logging and check back next week.</Text>
        </View>
      </View>
    );
  }

  const trend = trendArrow(report.weightTrend);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={[...gradients.brandCard]} style={styles.gradientHeader}>
          <SafeAreaView edges={['top']}>
            <Animated.View entering={enter(0)} style={styles.headerRow}>
              <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Go back">
                <Icon name="chevronLeft" size={24} color="#FFFFFF" />
              </Pressable>
              <Pressable onPress={handleShare} hitSlop={12} accessibilityRole="button" accessibilityLabel="Share weekly report">
                <Icon name="share" size={20} color="#FFFFFF" />
              </Pressable>
            </Animated.View>
          </SafeAreaView>
          <Animated.View entering={enter(80)}>
            <Text style={styles.headerTitle}>Your Week in Review</Text>
            <Text style={styles.headerSubtitle}>{formatDateRange(report.weekStartDate, report.weekEndDate)}</Text>

            {/* Weight Trend */}
            <View style={styles.weightRow}>
              <Text style={[styles.trendArrow, { color: trend.symbol === '↓' ? '#A8E6CF' : trend.symbol === '↑' ? '#FFD4A8' : '#FFFFFF' }]}>
                {trend.symbol}
              </Text>
              <Text style={styles.weightText}>
                {report.weightChange !== undefined
                  ? `${report.weightChange > 0 ? '+' : ''}${report.weightChange}kg`
                  : 'No weight data'}
              </Text>
            </View>
          </Animated.View>
        </LinearGradient>

        <Animated.View entering={enter(160)} style={styles.content}>
          {/* Adherence */}
          <Card variant="elevated" style={styles.card}>
            <Text style={styles.sectionTitle}>This Week</Text>

            <AdherenceRow
              label="Logged"
              value={`${report.loggingDays}/7 days`}
              ratio={report.loggingDays / 7}
              colors={colors}
            />
            <AdherenceRow
              label="Points"
              value={`${Math.round(report.pointsAdherence * 100)}% on target`}
              ratio={report.pointsAdherence}
              colors={colors}
            />
            <AdherenceRow
              label="Protein"
              value={`${Math.round(report.proteinConsistency * 100)}% consistency`}
              ratio={report.proteinConsistency}
              colors={colors}
            />

            <View style={styles.miniStats}>
              <MiniStat label="Veg servings" value={String(report.vegetableServings)} colors={colors} />
              <MiniStat label="Water glasses" value={String(report.waterGlasses)} colors={colors} />
            </View>
          </Card>

          {/* Stability */}
          {report.stabilityTrend && (
            <Card variant="elevated" style={styles.card}>
              <Text style={styles.sectionTitle}>Stability Scores</Text>
              <View style={styles.stabilityGrid}>
                <StabilityItem label="Weight" value={report.stabilityTrend.weight} colors={colors} />
                <StabilityItem label="Energy" value={report.stabilityTrend.energy} colors={colors} />
                <StabilityItem label="Appetite" value={report.stabilityTrend.appetite} colors={colors} />
                <StabilityItem label="Calm" value={report.stabilityTrend.emotionalCalm} colors={colors} />
              </View>
            </Card>
          )}

          {/* Wins */}
          {report.wins.length > 0 && (
            <Card variant="elevated" style={styles.card}>
              <Text style={styles.sectionTitle}>3 Wins</Text>
              {report.wins.map((win, i) => (
                <View key={i} style={styles.winRow}>
                  <View style={[styles.winDot, { backgroundColor: colors.brand }]} />
                  <Text style={styles.winText}>{win}</Text>
                </View>
              ))}
            </Card>
          )}

          {/* Focus */}
          {report.focus && (
            <Card variant="elevated" style={styles.focusCard}>
              <Text style={styles.sectionTitle}>Something to Notice</Text>
              <View style={styles.focusRow}>
                <View style={[styles.winDot, { backgroundColor: colors.accent }]} />
                <Text style={styles.focusText}>{report.focus}</Text>
              </View>
            </Card>
          )}

          {/* Plateau */}
          {report.plateauStatus === 'confirmed' && (
            <Card variant="elevated" style={styles.card}>
              <Text style={styles.sectionTitle}>Weight Plateau</Text>
              <Text style={styles.plateauText}>
                Your weight has been steady. This is normal and often temporary. Want to explore what might help?
              </Text>
              <Pressable
                style={[styles.coachButton, { backgroundColor: colors.brand }]}
                onPress={() => { router.back(); router.push('/(tabs)/coach'); }}
                accessibilityRole="button"
                accessibilityLabel="Talk to Coach about plateau"
              >
                <Text style={styles.coachButtonText}>Talk to Coach</Text>
              </Pressable>
            </Card>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ─── Sub-components ─────────────────────────────────────

function AdherenceRow({ label, value, ratio, colors }: { label: string; value: string; ratio: number; colors: AppColors }) {
  const barColor = ratio >= 0.7 ? colors.brand : colors.accent;
  return (
    <View style={{ marginBottom: spacing.sm }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
        <Text style={{ ...typography.body.sizes.sm, color: colors.textSecondary }}>{label}</Text>
        <Text style={{ ...typography.body.sizes.sm, fontWeight: '600', color: colors.textPrimary }}>{value}</Text>
      </View>
      <View style={{ height: 6, backgroundColor: colors.border, borderRadius: 3 }}>
        <View style={{ height: 6, width: `${Math.min(ratio * 100, 100)}%`, backgroundColor: barColor, borderRadius: 3 } as any} />
      </View>
    </View>
  );
}

function MiniStat({ label, value, colors }: { label: string; value: string; colors: AppColors }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={{ ...typography.heading.sizes.h3, fontWeight: '700', color: colors.textPrimary }}>{value}</Text>
      <Text style={{ ...typography.body.sizes.xs, color: colors.textSecondary, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

function StabilityItem({ label, value, colors }: { label: string; value: number; colors: AppColors }) {
  return (
    <View style={{ alignItems: 'center', width: '25%' }}>
      <Text style={{ ...typography.heading.sizes.h2, fontWeight: '700', color: colors.textPrimary }}>{value.toFixed(1)}</Text>
      <Text style={{ ...typography.body.sizes.xs, color: colors.textSecondary, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────

function createStyles(colors: AppColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
    },
    emptyText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
    },
    gradientHeader: {
      paddingBottom: spacing.xl,
      paddingHorizontal: spacing.lg,
      borderBottomLeftRadius: borderRadius.xl,
      borderBottomRightRadius: borderRadius.xl,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: spacing.sm,
      marginBottom: spacing.md,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: '#FFFFFF',
      letterSpacing: -0.5,
    },
    headerSubtitle: {
      fontSize: 15,
      color: 'rgba(255,255,255,0.8)',
      marginTop: 4,
    },
    weightRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing.md,
    },
    trendArrow: {
      fontSize: 32,
      fontWeight: '700',
      marginRight: spacing.sm,
    },
    weightText: {
      fontSize: 18,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    content: {
      padding: spacing.lg,
      paddingTop: spacing.md,
    },
    card: {
      marginBottom: spacing.md,
      padding: spacing.md,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.textPrimary,
      marginBottom: spacing.sm,
      letterSpacing: -0.3,
    },
    miniStats: {
      flexDirection: 'row',
      marginTop: spacing.md,
      paddingTop: spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    stabilityGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    winRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: spacing.xs,
    },
    winDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginTop: 6,
      marginRight: spacing.sm,
    },
    winText: {
      fontSize: 15,
      color: colors.textPrimary,
      flex: 1,
      lineHeight: 22,
    },
    focusCard: {
      marginBottom: spacing.md,
      padding: spacing.md,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    focusRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    focusText: {
      fontSize: 15,
      color: colors.textPrimary,
      flex: 1,
      lineHeight: 22,
      fontStyle: 'italic',
    },
    plateauText: {
      fontSize: 15,
      color: colors.textSecondary,
      lineHeight: 22,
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
  });
}
