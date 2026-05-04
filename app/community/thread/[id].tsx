/**
 * Community — Thread view
 *
 * Shows the thread title, root posts with one level of nested replies,
 * and a reply input bar at the bottom.
 */

import { useState, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { spacing, typography, borderRadius } from '../../../src/theme/tokens';
import type { AppColors } from '../../../src/theme/tokens';
import { useTheme } from '../../../src/theme/ThemeContext';
import { Icon } from '../../../src/components/ui/Icon';
import { CrisisResourceCard } from '../../../src/components/ui/CrisisResourceCard';
import { useAuth } from '../../../src/context/AuthContext';
import { getThread, getPosts, createPost, reportPost, deletePost } from '../../../src/services/community';
import type { CommunityThread, CommunityPost } from '../../../src/types';

type FlatPost = CommunityPost & { isReply: boolean };

function flattenPosts(posts: CommunityPost[]): FlatPost[] {
  const flat: FlatPost[] = [];
  for (const p of posts) {
    flat.push({ ...p, isReply: false });
    if (p.replies) {
      for (const r of p.replies) {
        flat.push({ ...r, isReply: true });
      }
    }
  }
  return flat;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function PostBubble({
  post,
  isReply,
  currentUserId,
  onDeletePost,
  onReportPost,
  showCrisis,
  onDismissCrisis,
}: {
  post: CommunityPost;
  isReply: boolean;
  currentUserId: string | null;
  onDeletePost: (id: string) => void;
  onReportPost: (id: string) => void;
  showCrisis: boolean;
  onDismissCrisis: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const isOwn = post.authorId === currentUserId;

  function handleLongPress() {
    if (isOwn) {
      Alert.alert('Post', undefined, [
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDeletePost(post.id),
        },
        { text: 'Cancel', style: 'cancel' },
      ]);
    } else {
      Alert.alert('Report post', 'Why are you reporting this?', [
        { text: 'Crisis language', onPress: () => onReportPost(post.id) },
        { text: 'Spam', onPress: () => onReportPost(post.id) },
        { text: 'Harmful content', onPress: () => onReportPost(post.id) },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  }

  return (
    <View>
      <Pressable
        onLongPress={handleLongPress}
        style={[styles.postBubble, isReply && styles.replyBubble]}
        accessibilityRole="text"
        accessibilityLabel={`Post by ${post.authorDisplayName ?? 'Anonymous'}: ${post.content}`}
        accessibilityHint="Long press for options"
      >
        <View style={styles.postMeta}>
          <Text maxFontSizeMultiplier={1.3} style={styles.postAuthor}>
            {post.authorDisplayName ?? 'Anonymous'}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.postTime}>
            {timeAgo(post.createdAt)}
          </Text>
        </View>
        <Text maxFontSizeMultiplier={1.3} style={styles.postContent}>
          {post.content}
        </Text>
      </Pressable>
      {showCrisis && <CrisisResourceCard onDismiss={onDismissCrisis} />}
    </View>
  );
}

export default function ThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const inputRef = useRef<TextInput>(null);

  const [thread, setThread] = useState<CommunityThread | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [replyTo, setReplyTo] = useState<string | undefined>(undefined);
  const [crisisPostId, setCrisisPostId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      setLoading(true);
      Promise.all([getThread(id), getPosts(id)])
        .then(([t, p]) => {
          setThread(t);
          setPosts(p);
        })
        .catch((e) => console.error('Thread load error:', e))
        .finally(() => setLoading(false));
    }, [id])
  );

  async function handleSend() {
    if (!input.trim() || sending || !id) return;
    setSending(true);
    try {
      const result = await createPost(id, input.trim(), replyTo);
      if (result.crisisDetected) {
        setCrisisPostId(result.post.id);
      }
      setInput('');
      setReplyTo(undefined);
      // Refresh posts
      const updated = await getPosts(id);
      setPosts(updated);
    } catch (e) {
      Alert.alert('Could not send post', 'Check your connection and try again.');
    } finally {
      setSending(false);
    }
  }

  async function handleDeletePost(postId: string) {
    try {
      await deletePost(postId);
      const updated = await getPosts(id!);
      setPosts(updated);
    } catch {
      Alert.alert('Could not delete post');
    }
  }

  async function handleReportPost(postId: string) {
    try {
      await reportPost(postId, 'Reported by user');
      Alert.alert('Reported', 'Thank you. Our team will review this post.');
    } catch {
      Alert.alert('Could not submit report');
    }
  }

  const flat = flattenPosts(posts);

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={[colors.brandLight, colors.background]} style={styles.headerGradient}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerRow}>
            <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back">
              <Icon name="chevronLeft" size={20} color={colors.textPrimary} />
            </Pressable>
            <Text maxFontSizeMultiplier={1.3} style={styles.headerTitle} numberOfLines={1}>
              {thread?.title ?? ''}
            </Text>
            <View style={{ width: 28 }} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          <FlatList
            data={flat}
            keyExtractor={(p) => p.id}
            contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 72 }]}
            renderItem={({ item }) => (
              <PostBubble
                post={item}
                isReply={item.isReply}
                currentUserId={user?.id ?? null}
                onDeletePost={handleDeletePost}
                onReportPost={handleReportPost}
                showCrisis={crisisPostId === item.id}
                onDismissCrisis={() => setCrisisPostId(null)}
              />
            )}
          />

          {/* Reply input bar */}
          <View style={[styles.inputBar, { paddingBottom: insets.bottom + spacing.xs }]}>
            {replyTo && (
              <View style={styles.replyingBar}>
                <Text maxFontSizeMultiplier={1.3} style={styles.replyingText}>Replying...</Text>
                <Pressable onPress={() => setReplyTo(undefined)} hitSlop={8}>
                  <Icon name="close" size={14} color={colors.textTertiary} />
                </Pressable>
              </View>
            )}
            <View style={styles.inputRow}>
              <TextInput
                ref={inputRef}
                style={styles.input}
                placeholder="Share what you've noticed..."
                placeholderTextColor={colors.textTertiary}
                value={input}
                onChangeText={setInput}
                multiline
                maxLength={2000}
                returnKeyType="default"
                accessibilityLabel="Reply input"
              />
              <Pressable
                onPress={handleSend}
                disabled={!input.trim() || sending}
                style={[styles.sendButton, (!input.trim() || sending) && styles.sendButtonDisabled]}
                accessibilityRole="button"
                accessibilityLabel="Send reply"
              >
                {sending ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Icon name="send" size={16} color="#FFF" />
                )}
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

function createStyles(colors: AppColors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    headerGradient: { paddingBottom: spacing.sm },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm,
      paddingBottom: spacing.sm,
    },
    headerTitle: {
      ...typography.heading.sizes.h3,
      color: colors.textPrimary,
      flex: 1,
      textAlign: 'center',
      marginHorizontal: spacing.sm,
    },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    list: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.sm },
    postBubble: {
      backgroundColor: colors.surface,
      borderRadius: borderRadius.md,
      padding: spacing.md,
      gap: spacing.xs,
    },
    replyBubble: {
      marginLeft: spacing.xl,
      backgroundColor: colors.surfaceElevated,
      borderLeftWidth: 2,
      borderLeftColor: colors.border,
    },
    postMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    postAuthor: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
      fontWeight: '600',
    },
    postTime: { ...typography.body.sizes.sm, color: colors.textTertiary },
    postContent: { ...typography.body.sizes.md, color: colors.textPrimary, lineHeight: 22 },
    inputBar: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.surface,
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm,
    },
    replyingBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: spacing.xs,
    },
    replyingText: { ...typography.body.sizes.sm, color: colors.textTertiary },
    inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
    input: {
      flex: 1,
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      backgroundColor: colors.surfaceElevated,
      borderRadius: borderRadius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      maxHeight: 120,
    },
    sendButton: {
      backgroundColor: colors.brand,
      borderRadius: 20,
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendButtonDisabled: { opacity: 0.4 },
  });
}
