import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  SlideInRight,
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { spacing, typography, borderRadius, shadows } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { getProfile, getDailyLog, getCoachHistory, saveCoachHistory, clearCoachHistory, saveDailyLog } from '../../src/services/storage';
import { streamCoachResponse, type ChatMessage } from '../../src/services/coach';
import { CrisisResourceCard } from '../../src/components/ui/CrisisResourceCard';
import { parseActionsFromResponse, getSuggestionChips } from '../../src/services/coach-actions';
import { trackScreen, trackCoachMessageSent } from '../../src/services/analytics';
import type { UserProfile, DailyLog, CoachAction, LogMealActionData, SuggestRecipeActionData, LookupFoodActionData, MealEntry, FoodItem } from '../../src/types';
import { Icon } from '../../src/components/ui/Icon';
import { Skeleton, SkeletonCard } from '../../src/components/ui/Skeleton';
import { ErrorCard } from '../../src/components/ui/ErrorCard';
import { FoodDetailSheet } from '../../src/components/ui/FoodDetailSheet';
import { SegmentedControl } from '../../src/components/ui/SegmentedControl';
import CommunityIndexScreen from '../community/index';
import { searchFoods } from '../../src/services/food-database';
import { useEntranceAnimation } from '../../src/hooks/useEntranceAnimation';
import { useFeatureGate } from '../../src/hooks/useFeatureGate';

const DAILY_MSG_CAP = 10;
function getDailyMsgKey(): string {
  return `coach_msg_count_${new Date().toISOString().split('T')[0]}`;
}

export const WELCOME_MESSAGE: ChatMessage = {
  role: 'assistant',
  content:
    'This is your space to think through what is happening — no judgement, no motivation talk, just calm guidance.\n\nI\'m an AI, not a human coach. I don\'t remember previous sessions. I can help with your rhythm, meals, cravings, and real-life situations within the ReturnMethod.\n\nWhat is on your mind?',
};

function getQuickPrompts(): string[] {
  const h = new Date().getHours();
  if (h < 10) {
    return [
      'Should I eat breakfast?',
      'I feel really hungry',
      'What should my first meal be?',
      'I want to give up',
    ];
  }
  if (h < 14) {
    return [
      'What should I have for lunch?',
      'I feel really hungry',
      'I slipped this morning',
      'How am I doing?',
    ];
  }
  if (h < 20) {
    return [
      'I slipped today',
      'I feel really hungry',
      'What should I have for dinner?',
      'How am I doing?',
    ];
  }
  return [
    'I ate too much tonight',
    'I want a late snack',
    'How do I get back on track?',
    'I want to give up',
  ];
}

function TypingDot({ delay }: { delay: number }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const opacity = useSharedValue(0.3);
  const { reduced } = useEntranceAnimation();

  useEffect(() => {
    if (reduced) {
      opacity.value = 0.6;
      return;
    }
    opacity.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration: 600 }), -1, true)
    );
  }, []);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[styles.typingDot, style]} />
  );
}

export default function CoachScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [activeTab, setActiveTab] = useState<'coach' | 'community'>('coach');
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [todayLog, setTodayLog] = useState<DailyLog | null>(null);
  const [executedActions, setExecutedActions] = useState<Set<string>>(new Set());
  const [detailFood, setDetailFood] = useState<FoodItem | null>(null);
  const [initLoading, setInitLoading] = useState(true);
  const [initError, setInitError] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const inputRef = useRef<TextInput>(null);
  const [showDictationHint, setShowDictationHint] = useState(false);
  const dictationHintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [dailyMsgCount, setDailyMsgCount] = useState(0);
  const [showUpgradeCard, setShowUpgradeCard] = useState(false);
  const { reduced, isWeb } = useEntranceAnimation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { allowed: isUnlimitedCoach, showPaywall: showCoachPaywall } = useFeatureGate('coach_unlimited');

  function handleMicPress() {
    // Pragmatic iOS fallback: focus the input (surfaces iOS keyboard with built-in dictation mic)
    inputRef.current?.focus();
    setShowDictationHint(true);
    if (dictationHintTimer.current) clearTimeout(dictationHintTimer.current);
    dictationHintTimer.current = setTimeout(() => setShowDictationHint(false), 3500);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  useEffect(() => {
    return () => {
      if (dictationHintTimer.current) clearTimeout(dictationHintTimer.current);
    };
  }, []);

  function loadCoachData() {
    setInitLoading(true);
    setInitError(false);
    const today = new Date().toISOString().split('T')[0];
    Promise.all([getProfile(), getDailyLog(today), getCoachHistory(), AsyncStorage.getItem(getDailyMsgKey())])
      .then(([p, log, saved, countStr]) => {
        if (p) setProfile(p);
        if (log) setTodayLog(log);
        if (saved.length > 0) {
          setMessages([WELCOME_MESSAGE, ...saved]);
        }
        const count = countStr ? parseInt(countStr, 10) : 0;
        setDailyMsgCount(count);
        setInitLoading(false);
      })
      .catch((e) => {
        console.error('Failed to load coach data:', e);
        setInitError(true);
        setInitLoading(false);
      });
  }

  useFocusEffect(
    useCallback(() => {
      trackScreen('Coach');
      loadCoachData();
    }, [])
  );

  const handleActionExecute = useCallback(
    async (action: CoachAction) => {
      const actionKey = `${action.type}-${action.label}`;
      if (executedActions.has(actionKey)) return;

      if (action.type === 'log_meal') {
        const data = action.data as LogMealActionData;
        const today = new Date().toISOString().split('T')[0];
        const newMeal: MealEntry = {
          id: `meal-${Date.now()}`,
          type: data.mealType,
          time: new Date().toTimeString().slice(0, 5),
          proteinSource: data.proteinSource,
          vegetables: data.vegetables,
          carbSource: data.carbSource,
          fatSource: data.fatSource,
          estimatedPoints: data.estimatedPoints,
          proteinPalms: data.proteinPalms,
        };

        const currentLog = todayLog ?? {
          date: today,
          pointsConsumed: 0,
          proteinPalms: 0,
          vegetableFists: 0,
          waterGlasses: 0,
          meals: [],
          returnedToStructure: false,
          ateOut: false,
          slipped: false,
        };

        const updatedLog: DailyLog = {
          ...currentLog,
          meals: [...currentLog.meals, newMeal],
          pointsConsumed: currentLog.pointsConsumed + data.estimatedPoints,
          proteinPalms: currentLog.proteinPalms + data.proteinPalms,
        };

        await saveDailyLog(updatedLog);
        setTodayLog(updatedLog);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (action.type === 'suggest_recipe') {
        const data = action.data as SuggestRecipeActionData;
        router.push(`/eat/recipe-detail?id=${data.recipeId}`);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else if (action.type === 'lookup_food') {
        const data = action.data as LookupFoodActionData;
        const results = searchFoods({ query: data.foodName, locale: 'GB', limit: 1 });
        if (results.length > 0) {
          setDetailFood(results[0]);
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      setExecutedActions((prev) => new Set(prev).add(actionKey));
    },
    [todayLog, executedActions, router]
  );

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || loading) return;

      // Hard-block at daily cap for free users — show paywall instead
      if (!isUnlimitedCoach && dailyMsgCount >= DAILY_MSG_CAP) {
        showCoachPaywall('coach_cap');
        return;
      }

      const userMessage: ChatMessage = { role: 'user', content: text.trim() };
      const updatedMessages = [...messages, userMessage];
      setMessages(updatedMessages);
      setInput('');
      setLoading(true);
      trackCoachMessageSent();

      // Increment daily message count
      const newCount = dailyMsgCount + 1;
      setDailyMsgCount(newCount);
      await AsyncStorage.setItem(getDailyMsgKey(), String(newCount));
      // Show soft upgrade card when cap is reached
      if (!isUnlimitedCoach && newCount === DAILY_MSG_CAP) {
        setShowUpgradeCard(true);
      }

      // Add empty assistant message that will be streamed into
      const streamingMessage: ChatMessage = { role: 'assistant', content: '' };
      setMessages((prev) => [...prev, streamingMessage]);

      try {
        const conversationMessages = updatedMessages.filter(
          (m) => m !== WELCOME_MESSAGE
        );

        const result = await streamCoachResponse(
          conversationMessages,
          profile,
          todayLog,
          (chunk) => {
            setMessages((prev) => {
              const updated = [...prev];
              const last = updated[updated.length - 1];
              if (last.role === 'assistant') {
                updated[updated.length - 1] = {
                  ...last,
                  content: last.content + chunk,
                };
              }
              return updated;
            });
          }
        );

        // Mark message as crisis type if detected
        if (result.isCrisis) {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last.role === 'assistant') {
              updated[updated.length - 1] = { ...last, type: 'crisis' };
            }
            return updated;
          });
        }
      } catch {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: 'assistant',
            content:
              'I could not connect right now. In the meantime: return at the next meal. That is always the right answer.',
          };
          return updated;
        });
      } finally {
        setLoading(false);
        // Persist conversation (exclude welcome message)
        setMessages((current) => {
          const toSave = current.filter((m) => m !== WELCOME_MESSAGE);
          if (toSave.length > 0) saveCoachHistory(toSave);
          return current;
        });
      }
    },
    [messages, loading, profile, todayLog, dailyMsgCount, isUnlimitedCoach, showCoachPaywall]
  );

  const isLastAssistantMessage = useCallback(
    (index: number) => {
      for (let i = messages.length - 1; i >= 0; i--) {
        if (messages[i].role === 'assistant' && messages[i].content !== '') {
          return i === index;
        }
      }
      return false;
    },
    [messages]
  );

  const suggestionChips = useMemo(
    () => (!loading ? getSuggestionChips(profile, todayLog) : []),
    [profile, todayLog, loading]
  );

  const showInitialPrompts = messages.length <= 1;
  const canSend = input.trim().length > 0 && !loading;

  const handleClearHistory = () => {
    Alert.alert('Clear conversation?', 'This will remove your chat history.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          setMessages([WELCOME_MESSAGE]);
          await clearCoachHistory();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Branded Header */}
        <LinearGradient
          colors={[colors.secondaryLight, colors.background]}
        >
          <SafeAreaView edges={['top']}>
            <View style={styles.header}>
              <View style={styles.headerRow}>
                <Text maxFontSizeMultiplier={1.3} style={styles.title} accessibilityRole="header">Coach</Text>
                <View style={styles.headerActions}>
                  {messages.length > 1 && (
                    <Pressable
                      onPress={() => { setShowHistory(true); setHistorySearch(''); }}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Search conversation history"
                    >
                      <Icon name="search" size={18} color={colors.textTertiary} />
                    </Pressable>
                  )}
                  {messages.length > 1 && (
                    <Pressable onPress={handleClearHistory} hitSlop={8} accessibilityRole="button" accessibilityLabel="Clear conversation">
                      <Icon name="trash" size={18} color={colors.textTertiary} />
                    </Pressable>
                  )}
                </View>
              </View>
              {activeTab === 'coach' && (
              <Text maxFontSizeMultiplier={1.3} style={styles.subtitle}>
                Calm guidance, not motivation.
              </Text>
            )}
            <SegmentedControl
              options={['coach', 'community'] as const}
              value={activeTab}
              onChange={setActiveTab}
              labels={{ coach: 'Coach', community: 'Community' }}
              style={styles.tabToggle}
              accessibilityLabel="Switch between Coach and Community"
            />
            </View>
          </SafeAreaView>
        </LinearGradient>

        {/* Community tab — rendered when community is selected */}
        {activeTab === 'community' && <CommunityIndexScreen />}

        {/* Coach tab content */}
        {activeTab === 'coach' && (
        <>

        {/* Init loading skeleton */}
        {initLoading && (
          <View style={{ flex: 1, padding: spacing.lg, gap: spacing.md }}>
            <SkeletonCard style={{ alignSelf: 'flex-start', width: '75%' }} />
            <SkeletonCard style={{ alignSelf: 'flex-end', width: '55%' }} />
            <SkeletonCard style={{ alignSelf: 'flex-start', width: '80%' }} />
          </View>
        )}

        {/* Init error */}
        {!initLoading && initError && (
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
            <ErrorCard
              message="Could not load your conversation. Check your connection and try again."
              onRetry={loadCoachData}
            />
          </View>
        )}

        {/* Messages */}
        {!initLoading && !initError && <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(_, i) => i.toString()}
          style={{ flex: 1 }}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          renderItem={({ item, index }) => {
            const entering = reduced
              ? undefined
              : isWeb
                ? FadeIn.duration(200)
                : item.role === 'user'
                  ? SlideInRight.springify().damping(18).stiffness(120)
                  : FadeIn.duration(300).withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] });

            // Parse action blocks from assistant messages
            const isAssistant = item.role === 'assistant';
            const parsed = isAssistant && item.content
              ? parseActionsFromResponse(item.content)
              : { cleanText: item.content, actions: [] };
            const showChips = !loading && isAssistant && isLastAssistantMessage(index) && suggestionChips.length > 0;

            // Crisis messages render as a resource card instead of a bubble
            if (item.type === 'crisis') {
              return (
                <CrisisResourceCard
                  onDismiss={() =>
                    setMessages((prev) => prev.filter((_, i) => i !== index))
                  }
                />
              );
            }

            return (
              <View>
                <Animated.View
                  entering={entering}
                  style={[
                    styles.bubble,
                    item.role === 'user' ? styles.bubbleUser : styles.bubbleAssistant,
                  ]}
                >
                  <Text
                    maxFontSizeMultiplier={1.3}
                    style={[
                      styles.bubbleText,
                      item.role === 'user'
                        ? styles.bubbleTextUser
                        : styles.bubbleTextAssistant,
                    ]}
                  >
                    {isAssistant ? parsed.cleanText : item.content}
                  </Text>
                </Animated.View>

                {/* Action cards */}
                {parsed.actions.length > 0 && (
                  <View style={styles.actionCardsContainer}>
                    {parsed.actions.map((action, actionIdx) => {
                      const actionKey = `${action.type}-${action.label}`;
                      const isExecuted = executedActions.has(actionKey);
                      return (
                        <Animated.View
                          key={actionIdx}
                          entering={reduced ? undefined : FadeIn.delay(actionIdx * 100).duration(200)}
                        >
                          <Pressable
                            style={[styles.actionCard, isExecuted && styles.actionCardExecuted]}
                            onPress={() => !isExecuted && handleActionExecute(action)}
                            disabled={isExecuted}
                            accessibilityRole="button"
                            accessibilityLabel={isExecuted ? `${action.label} — done` : action.label}
                          >
                            <View style={styles.actionCardIcon}>
                              <Icon
                                name={action.type === 'log_meal' ? 'plate' : action.type === 'suggest_recipe' ? 'book' : 'info'}
                                size={16}
                                color={isExecuted ? colors.textTertiary : colors.brand}
                              />
                            </View>
                            <Text
                              maxFontSizeMultiplier={1.3}
                              style={[styles.actionCardLabel, isExecuted && styles.actionCardLabelExecuted]}
                              numberOfLines={1}
                            >
                              {action.label}
                            </Text>
                            <Icon
                              name={isExecuted ? 'check' : 'chevronRight'}
                              size={14}
                              color={isExecuted ? colors.success : colors.textTertiary}
                            />
                          </Pressable>
                        </Animated.View>
                      );
                    })}
                  </View>
                )}

                {/* Suggestion chips after the last assistant message */}
                {showChips && (
                  <View style={styles.quickPrompts}>
                    {suggestionChips.map((chip) => (
                      <Pressable
                        key={chip.label}
                        style={styles.quickPromptButton}
                        onPress={() => sendMessage(chip.prompt)}
                        accessibilityRole="button"
                        accessibilityLabel={chip.label}
                      >
                        <Text maxFontSizeMultiplier={1.3} style={styles.quickPromptText}>{chip.label}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            );
          }}
          ListFooterComponent={
            <>
              {loading && messages[messages.length - 1]?.content === '' && (
                <Animated.View
                  entering={reduced ? undefined : FadeIn.duration(200)}
                  style={[styles.bubble, styles.bubbleAssistant]}
                >
                  <View style={styles.typingDotsRow}>
                    <TypingDot delay={0} />
                    <TypingDot delay={200} />
                    <TypingDot delay={400} />
                  </View>
                </Animated.View>
              )}
              {showInitialPrompts && (
                <>
                  <View style={styles.coachEmptyState}>
                    <Text maxFontSizeMultiplier={1.3} style={styles.coachEmptyText}>
                      Ask me anything about your method, meals, or how you're feeling.
                    </Text>
                  </View>
                  <View style={styles.quickPrompts}>
                    {getQuickPrompts().map((prompt) => (
                      <Pressable
                        key={prompt}
                        style={styles.quickPromptButton}
                        onPress={() => sendMessage(prompt)}
                        accessibilityRole="button"
                        accessibilityLabel={prompt}
                      >
                        <Text maxFontSizeMultiplier={1.3} style={styles.quickPromptText}>{prompt}</Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              )}
            </>
          }
        />}

        {/* Soft upgrade card — shown at daily message cap, non-blocking */}
        {showUpgradeCard && !isUnlimitedCoach && (
          <View style={styles.upgradeCard}>
            <Text maxFontSizeMultiplier={1.3} style={styles.upgradeTitle}>
              You've had a great conversation today.
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.upgradeBody}>
              Upgrade for unlimited coaching.
            </Text>
            <View style={styles.upgradeActions}>
              <Pressable
                style={styles.upgradeButton}
                onPress={() => { setShowUpgradeCard(false); showCoachPaywall('coach_cap'); }}
                accessibilityRole="button"
                accessibilityLabel="Upgrade to Premium"
              >
                <Text maxFontSizeMultiplier={1.3} style={styles.upgradeButtonText}>Upgrade</Text>
              </Pressable>
              <Pressable
                onPress={() => setShowUpgradeCard(false)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Maybe later"
              >
                <Text maxFontSizeMultiplier={1.3} style={styles.upgradeLaterText}>Maybe later</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Input Bar — positioned above floating tab bar */}
        <View style={[styles.inputBarContainer, { paddingBottom: insets.bottom + 64 }]}>
          {/* Dictation hint (iOS pragmatic fallback) */}
          {showDictationHint && Platform.OS === 'ios' && (
            <Animated.View entering={FadeIn.duration(200)} style={styles.dictationHint}>
              <Icon name="microphone" size={14} color={colors.brand} />
              <Text maxFontSizeMultiplier={1.2} style={styles.dictationHintText}>
                Tap the mic on your keyboard to dictate
              </Text>
            </Animated.View>
          )}
          <Text maxFontSizeMultiplier={1.1} style={styles.disclaimer} accessibilityRole="text">
            Not a substitute for professional medical advice.
          </Text>
          <View style={styles.inputBar}>
            <View style={styles.inputWrapper}>
              <TextInput
                ref={inputRef}
                style={styles.input}
                placeholder="Ask your coach..."
                placeholderTextColor={colors.textTertiary}
                value={input}
                onChangeText={setInput}
                multiline
                maxLength={500}
                returnKeyType="default"
                accessibilityLabel="Message to coach"
              />
            </View>
            {Platform.OS !== 'web' && (
              <Pressable
                onPress={handleMicPress}
                style={styles.micButton}
                accessibilityRole="button"
                accessibilityLabel="Voice input — tap keyboard mic to dictate"
                hitSlop={8}
              >
                <Icon name="microphone" size={18} color={showDictationHint ? colors.brand : colors.textTertiary} />
              </Pressable>
            )}
            <Pressable
              style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}
              onPress={() => sendMessage(input)}
              disabled={!canSend}
              accessibilityRole="button"
              accessibilityLabel="Send message"
            >
              <Icon name="send" size={18} color={colors.textInverse} />
            </Pressable>
          </View>
        </View>
        </>
        )}
      </KeyboardAvoidingView>

      {detailFood && (
        <FoodDetailSheet
          food={detailFood}
          onDismiss={() => setDetailFood(null)}
          onLogMeal={(food) => {
            setDetailFood(null);
            router.push({
              pathname: '/eat/meal-logger',
              params: {
                proteinSource: food.name,
                proteinPalms: '1',
                vegetables: '0',
                estimatedPoints: food.pointsPerServing.toString(),
              },
            });
          }}
          onSwapSelect={(swap) => setDetailFood(swap)}
        />
      )}

      {/* 6E.5 — History search overlay */}
      {showHistory && (
        <View style={styles.historyOverlay}>
          <SafeAreaView edges={['top']} style={{ flex: 1 }}>
            {/* History header */}
            <View style={styles.historyHeader}>
              <Text maxFontSizeMultiplier={1.3} style={styles.historyTitle}>Conversation</Text>
              <Pressable
                onPress={() => setShowHistory(false)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close history"
              >
                <Icon name="close" size={20} color={colors.textPrimary} />
              </Pressable>
            </View>
            {/* Search input */}
            <View style={styles.historySearchBar}>
              <Icon name="search" size={16} color={colors.textTertiary} />
              <TextInput
                style={styles.historySearchInput}
                placeholder="Search messages..."
                placeholderTextColor={colors.textTertiary}
                value={historySearch}
                onChangeText={setHistorySearch}
                autoFocus
                clearButtonMode="while-editing"
                accessibilityLabel="Search conversation"
              />
            </View>
            {/* Filtered messages */}
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={styles.historyList}
              keyboardShouldPersistTaps="handled"
            >
              {messages
                .filter((m) => m !== WELCOME_MESSAGE)
                .filter((m) =>
                  historySearch.trim() === '' ||
                  m.content.toLowerCase().includes(historySearch.toLowerCase())
                )
                .map((m, i) => (
                  <View
                    key={i}
                    style={[
                      styles.historyBubble,
                      m.role === 'user' ? styles.historyBubbleUser : styles.historyBubbleAssistant,
                    ]}
                  >
                    <Text
                      maxFontSizeMultiplier={1.3}
                      style={styles.historyRole}
                    >
                      {m.role === 'user' ? 'You' : 'Coach'}
                    </Text>
                    <Text
                      maxFontSizeMultiplier={1.3}
                      style={[styles.historyText, m.role === 'user' && styles.historyTextUser]}
                    >
                      {m.content}
                    </Text>
                  </View>
                ))}
              {messages.filter((m) => m !== WELCOME_MESSAGE).length === 0 && (
                <Text maxFontSizeMultiplier={1.3} style={styles.historyEmpty}>
                  No conversation yet.
                </Text>
              )}
              {historySearch.trim() !== '' &&
                messages
                  .filter((m) => m !== WELCOME_MESSAGE)
                  .filter((m) => m.content.toLowerCase().includes(historySearch.toLowerCase()))
                  .length === 0 && (
                  <Text maxFontSizeMultiplier={1.3} style={styles.historyEmpty}>
                    No messages match your search.
                  </Text>
                )}
            </ScrollView>
          </SafeAreaView>
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  // Header — now uses h1 for consistency with other screens
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { ...typography.heading.sizes.h1, color: colors.textPrimary },
  tabToggle: {
    marginTop: spacing.sm,
    alignSelf: 'center',
  },
  subtitle: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // Messages
  messageList: {
    padding: spacing.lg,
    paddingBottom: spacing.base,
    flexGrow: 1,
  },
  bubble: {
    maxWidth: '85%',
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.sm,
  },
  bubbleUser: {
    backgroundColor: colors.brand,
    alignSelf: 'flex-end',
    borderBottomRightRadius: borderRadius.sm,
  },
  bubbleAssistant: {
    backgroundColor: colors.surface,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubbleText: {
    ...typography.body.sizes.md,
    lineHeight: 22,
  },
  bubbleTextUser: { color: colors.textInverse },
  bubbleTextAssistant: { color: colors.textPrimary },
  typingDotsRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    height: 22,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.textTertiary,
  },

  // Action cards
  actionCardsContainer: {
    alignSelf: 'flex-start',
    maxWidth: '85%',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.brandLight,
    borderWidth: 1,
    borderColor: colors.brandSubtle,
  },
  actionCardExecuted: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    opacity: 0.7,
  },
  actionCardIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionCardLabel: {
    flex: 1,
    ...typography.body.sizes.sm,
    color: colors.brand,
    fontWeight: '600',
  },
  actionCardLabelExecuted: {
    color: colors.textTertiary,
    fontWeight: '400',
  },

  // Empty state (initial prompt)
  coachEmptyState: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginBottom: spacing.xs,
  },
  coachEmptyText: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },

  // Quick prompts
  quickPrompts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  quickPromptButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickPromptText: {
    ...typography.body.sizes.sm,
    color: colors.textPrimary,
  },

  // Input bar — outer container (includes hint + inner row)
  inputBarContainer: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  dictationHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
  },
  dictationHintText: {
    ...typography.body.sizes.xs,
    color: colors.brand,
  },
  disclaimer: {
    ...typography.body.sizes.xs,
    color: colors.textTertiary,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
  },
  // Input bar inner row
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    maxHeight: 100,
  },
  micButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.glow,
  },
  sendButtonDisabled: {
    opacity: 0.4,
    ...shadows.sm,
  },

  // Header actions row
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
  },

  // 6E.5 — History overlay
  historyOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background,
    zIndex: 100,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  historyTitle: { ...typography.heading.sizes.h2, color: colors.textPrimary },
  historySearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    margin: spacing.base,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historySearchInput: {
    flex: 1,
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    padding: 0,
  },
  historyList: {
    padding: spacing.base,
    gap: spacing.sm,
  },
  historyBubble: {
    padding: spacing.base,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
  },
  historyBubbleUser: {
    backgroundColor: colors.brandLight,
    borderWidth: 1,
    borderColor: colors.brandSubtle,
    alignSelf: 'flex-end',
    maxWidth: '88%',
  },
  historyBubbleAssistant: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignSelf: 'flex-start',
    maxWidth: '88%',
  },
  historyRole: {
    ...typography.label.sizes.sm,
    color: colors.textTertiary,
    marginBottom: 4,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
    fontSize: 10,
  },
  historyText: {
    ...typography.body.sizes.sm,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  historyTextUser: { color: colors.brand },
  historyEmpty: {
    ...typography.body.sizes.md,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: spacing['2xl'],
  },

  // Soft upgrade card
  upgradeCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.base,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.accentLight,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  upgradeTitle: {
    ...typography.body.sizes.md,
    color: colors.textPrimary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  upgradeBody: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
  },
  upgradeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    marginTop: spacing.md,
  },
  upgradeButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.accent,
  },
  upgradeButtonText: {
    ...typography.label.sizes.md,
    color: colors.textInverse,
  },
  upgradeLaterText: {
    ...typography.body.sizes.sm,
    color: colors.textTertiary,
  },
});
