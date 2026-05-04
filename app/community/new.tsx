/**
 * Community — New thread composer
 *
 * Calm, forgiving input. No character counter anxiety.
 * Community reminder shown inline — not a modal blocker.
 */

import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { spacing, typography, borderRadius } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { Icon } from '../../src/components/ui/Icon';
import { createThread } from '../../src/services/community';

export default function NewThreadScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [posting, setPosting] = useState(false);

  async function handlePost() {
    if (title.trim().length < 3) {
      Alert.alert('Title too short', 'Please add a bit more to your title.');
      return;
    }
    if (body.trim().length < 10) {
      Alert.alert('Share a little more', 'Add at least a few words to your post.');
      return;
    }

    setPosting(true);
    try {
      const thread = await createThread(title.trim(), body.trim());
      router.replace(`/community/thread/${thread.id}`);
    } catch {
      Alert.alert('Could not post', 'Check your connection and try again.');
    } finally {
      setPosting(false);
    }
  }

  return (
    <View style={styles.safe}>
      <LinearGradient colors={[colors.brandLight, colors.background]} style={styles.headerGradient}>
        <SafeAreaView edges={['top']}>
          {/* Header */}
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Cancel"
            >
              <Icon name="close" size={20} color={colors.textPrimary} />
            </Pressable>
            <Text maxFontSizeMultiplier={1.3} style={styles.headerTitle} accessibilityRole="header">
              New post
            </Text>
            <Pressable
              onPress={handlePost}
              disabled={posting || title.trim().length < 3 || body.trim().length < 10}
              style={[styles.postButton, (posting || title.trim().length < 3 || body.trim().length < 10) && styles.postButtonDisabled]}
              accessibilityRole="button"
              accessibilityLabel="Post"
            >
              {posting ? (
                <ActivityIndicator size="small" color={colors.textInverse} />
              ) : (
                <Text maxFontSizeMultiplier={1.3} style={styles.postButtonText}>Post</Text>
              )}
            </Pressable>
          </View>
        </SafeAreaView>
      </LinearGradient>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Community reminder — inline, not a blocker */}
          <View style={styles.reminderRow}>
            <Text maxFontSizeMultiplier={1.3} style={styles.reminderText}>
              Observations welcome. No advice. No food morality.
            </Text>
          </View>

          {/* Title input */}
          <TextInput
            style={styles.titleInput}
            placeholder="What's on your mind?"
            placeholderTextColor={colors.textTertiary}
            value={title}
            onChangeText={setTitle}
            maxLength={100}
            returnKeyType="next"
            autoFocus
            accessibilityLabel="Thread title"
          />

          {/* Body input */}
          <TextInput
            style={styles.bodyInput}
            placeholder="Share what you've noticed..."
            placeholderTextColor={colors.textTertiary}
            value={body}
            onChangeText={setBody}
            maxLength={2000}
            multiline
            textAlignVertical="top"
            returnKeyType="default"
            accessibilityLabel="Post body"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function createStyles(colors: AppColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    headerGradient: { paddingBottom: spacing.sm },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      paddingBottom: spacing.md,
    },
    headerTitle: {
      ...typography.heading.sizes.h3,
      color: colors.textPrimary,
    },
    postButton: {
      backgroundColor: colors.brand,
      borderRadius: borderRadius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      minWidth: 56,
      alignItems: 'center',
    },
    postButtonDisabled: { opacity: 0.4 },
    postButtonText: {
      ...typography.body.sizes.md,
      color: colors.textInverse,
      fontWeight: '600',
    },
    content: { padding: spacing.lg, gap: spacing.md },
    reminderRow: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: borderRadius.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    reminderText: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    titleInput: {
      ...typography.heading.sizes.h3,
      color: colors.textPrimary,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      paddingVertical: spacing.sm,
    },
    bodyInput: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      minHeight: 160,
      paddingTop: spacing.sm,
      lineHeight: 22,
    },
  });
}
