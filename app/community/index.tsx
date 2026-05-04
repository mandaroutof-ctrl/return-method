/**
 * Community — Thread list
 *
 * Forum-style anonymous peer support.
 * No upvotes, no reply-count pressure, no real names.
 */
import { useState, useCallback, useMemo } from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { spacing, typography, borderRadius, gradients } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Icon } from '../../src/components/ui/Icon';
import { getThreads } from '../../src/services/community';
import type { CommunityThread } from '../../src/types';

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function WeeklyPromptCard({ thread, onPress }: { thread: CommunityThread; onPress: () => void }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={thread.title}>
      <LinearGradient
        colors={gradients.brandCard as [string, string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.weeklyCard}
      >
        <Badge label="WEEKLY PROMPT" variant="brand" size="sm" />
        <Text maxFontSizeMultiplier={1.3} style={styles.weeklyTitle} numberOfLines={2}>
          {thread.title}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.weeklyMeta}>
          {thread.authorDisplayName ?? 'Community'} · {timeAgo(thread.lastPostAt)}
        </Text>
      </LinearGradient>
    </Pressable>
  );
}

function WeeklyPromptPlaceholder() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.weeklyPlaceholder}>
      <Text maxFontSizeMultiplier={1.3} style={styles.weeklyPlaceholderText}>
        Weekly prompt coming soon
      </Text>
    </View>
  );
}

function ThreadCard({ thread, onPress }: { thread: CommunityThread; onPress: () => void }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Card variant="default" onPress={onPress} accessibilityLabel={thread.title}>
      <Text maxFontSizeMultiplier={1.3} style={styles.threadTitle} numberOfLines={2}>
        {thread.title}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.threadMeta}>
        {thread.authorDisplayName ?? 'Anonymous'} · {timeAgo(thread.lastPostAt)}
        {thread.postCount != null ? ` · ${thread.postCount} ${thread.postCount === 1 ? 'reply' : 'replies'}` : ''}
      </Text>
    </Card>
  );
}

export default function CommunityIndexScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const [threads, setThreads] = useState<CommunityThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      setError(false);
      getThreads()
        .then(setThreads)
        .catch(() => setError(true))
        .finally(() => setLoading(false));
    }, [])
  );

  const weeklyPrompt = threads.find((t) => t.isWeeklyPrompt && t.isPinned) ?? null;
  const regularThreads = threads.filter((t) => !(t.isWeeklyPrompt && t.isPinned));

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.brandLight, colors.background] as [string, string]}
        style={styles.headerGradient}
      >
        <SafeAreaView edges={['top']}>
          <View style={styles.headerRow}>
            <Text maxFontSizeMultiplier={1.3} style={styles.title} accessibilityRole="header">
              Community
            </Text>
            <View style={styles.headerActions}>
              <Pressable
                onPress={() => router.push('/community/guidelines')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Community guidelines"
              >
                <Text maxFontSizeMultiplier={1.3} style={styles.guidelinesLink}>Guidelines</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/community/new')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="New post"
                style={styles.newPostButton}
              >
                <Icon name="plus" size={18} color={colors.brand} />
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      )}

      {!loading && error && (
        <View style={styles.center}>
          <Text maxFontSizeMultiplier={1.3} style={styles.errorText}>
            Could not load threads. Try again.
          </Text>
        </View>
      )}

      {!loading && !error && (
        <FlatList
          data={regularThreads}
          keyExtractor={(t) => t.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            weeklyPrompt ? (
              <WeeklyPromptCard
                thread={weeklyPrompt}
                onPress={() => router.push(`/community/thread/${weeklyPrompt.id}`)}
              />
            ) : (
              <WeeklyPromptPlaceholder />
            )
          }
          renderItem={({ item }) => (
            <ThreadCard
              thread={item}
              onPress={() => router.push(`/community/thread/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text maxFontSizeMultiplier={1.3} style={styles.emptyText}>
                Be the first to start a conversation.
              </Text>
              <Pressable
                onPress={() => router.push('/community/new')}
                style={styles.emptyButton}
                accessibilityRole="button"
              >
                <Text maxFontSizeMultiplier={1.3} style={styles.emptyButtonText}>Start a thread</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </View>
  );
}

function createStyles(colors: AppColors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    headerGradient: { paddingBottom: spacing.md },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
    },
    title: { ...typography.heading.sizes.h1, color: colors.textPrimary },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    guidelinesLink: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
    },
    newPostButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.brandLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    list: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing['5xl'] + 84, gap: spacing.sm },
    weeklyCard: {
      borderRadius: borderRadius.lg,
      padding: spacing.md,
      gap: spacing.xs,
      marginBottom: spacing.sm,
    },
    weeklyTitle: {
      ...typography.heading.sizes.h3,
      color: '#FFFFFF',
      marginTop: spacing.xs,
    },
    weeklyMeta: {
      ...typography.body.sizes.sm,
      color: 'rgba(255,255,255,0.7)',
    },
    weeklyPlaceholder: {
      borderRadius: borderRadius.md,
      backgroundColor: colors.surfaceElevated,
      padding: spacing.md,
      marginBottom: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
    },
    weeklyPlaceholderText: {
      ...typography.body.sizes.md,
      color: colors.textTertiary,
      textAlign: 'center',
    },
    threadTitle: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      fontWeight: '500',
    },
    threadMeta: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
      marginTop: spacing.xs,
    },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    errorText: { ...typography.body.sizes.md, color: colors.textSecondary },
    emptyState: { alignItems: 'center', paddingVertical: spacing['2xl'], gap: spacing.md },
    emptyText: { ...typography.body.sizes.md, color: colors.textSecondary, textAlign: 'center' },
    emptyButton: {
      backgroundColor: colors.brand,
      borderRadius: borderRadius.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    emptyButtonText: {
      ...typography.body.sizes.md,
      color: colors.textInverse,
      fontWeight: '600',
    },
  });
}
