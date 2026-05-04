import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
  useReducedMotion,
} from 'react-native-reanimated';
import Svg, {
  Path,
  Circle as SvgCircle,
  Polygon,
  Defs,
  LinearGradient as SvgGradient,
  Stop,
  Ellipse,
} from 'react-native-svg';
import { router } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { spacing, typography, borderRadius, shadows, gradients } from '../../src/theme/tokens';
import type { AppColors } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeContext';
import { calculatePlan } from '../../src/services/onboarding-algorithm';
import { saveProfile, markOnboardingComplete } from '../../src/services/storage';
import type { UserProfile, SafetyExclusion, YourWhyOption } from '../../src/types';
import { toKg, WEIGHT_VALIDATION } from '../../src/utils/weight';
import type { WeightUnit } from '../../src/utils/weight';
import { isBiometricAvailable, setAuthEnabled } from '../../src/services/auth';
import { createDeferredFields, YOUR_WHY_AFFIRMATIONS } from '../../src/services/progressive-profile';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const TOTAL_QUESTIONS = 9;

// ─── "Your Why" Options ──────────────────────────────────

const YOUR_WHY_OPTIONS: { value: YourWhyOption; label: string }[] = [
  { value: 'feel_better_in_body', label: 'I want to feel better in my body' },
  { value: 'more_energy', label: 'I want more energy' },
  { value: 'sustainable_habits', label: 'I want habits that actually last' },
  { value: 'health_concern', label: 'A health concern brought me here' },
  { value: 'feel_in_control', label: 'I want to feel in control again' },
];

// ─── Main Component ──────────────────────────────────────

export default function Onboarding() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<UserProfile> & { yourWhy?: YourWhyOption | string; customWhy?: string }>({
    country: 'GB',
    region: '',
    language: 'en',
    gender: 'female',
    // Deferred fields get sensible defaults
    activityLevel: 'light',
    dietaryPreference: 'omnivore',
    socialEatingFrequency: 'weekly',
    workSchedule: 'regular',
    wakeTime: '07:00',
    sleepTime: '23:00',
    exclusions: [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function update(fields: Partial<UserProfile> & { yourWhy?: YourWhyOption | string; customWhy?: string }) {
    setAnswers((prev) => ({ ...prev, ...fields }));
  }

  // Derive under_18 from age rather than relying on a checkbox
  function buildExclusions(selected: SafetyExclusion[], age?: number): SafetyExclusion[] {
    const base: SafetyExclusion[] = selected.filter((e) => e !== ('under_18' as SafetyExclusion));
    if (age !== undefined && age < 18) {
      return [...base, 'under_18'];
    }
    return base;
  }

  async function finishOnboarding() {
    const plan = calculatePlan(answers);
    const profile: UserProfile = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      country: answers.country || 'GB',
      region: answers.region || '',
      language: answers.language || 'en',
      firstName: answers.firstName || '',
      currentWeight: toKg(answers.currentWeight || 80, answers.weightUnit || 'kg'),
      targetWeight: toKg(answers.targetWeight || 70, answers.weightUnit || 'kg'),
      weightUnit: answers.weightUnit || 'kg',
      height: answers.height || 165,
      age: answers.age || 35,
      gender: answers.gender || 'female',
      activityLevel: answers.activityLevel || 'light',
      socialEatingFrequency: answers.socialEatingFrequency || 'weekly',
      workSchedule: answers.workSchedule || 'regular',
      dietaryPreference: answers.dietaryPreference || 'omnivore',
      wakeTime: answers.wakeTime || '07:00',
      sleepTime: answers.sleepTime || '23:00',
      exclusions: buildExclusions(answers.exclusions || [], answers.age),
      onboardingCompleted: true,
      yourWhy: answers.customWhy || answers.yourWhy,
      profileVersion: 2,
      deferredFields: createDeferredFields(),
      ...plan,
    };

    await saveProfile(profile);
    await markOnboardingComplete();
    const bioAvailable = await isBiometricAvailable();
    if (bioAvailable) {
      await setAuthEnabled(true);
    }
    router.replace('/(tabs)');
  }

  // ─── Validation ──────────────────────────────────────

  function validateBasics(): boolean {
    const newErrors: Record<string, string> = {};
    const age = answers.age;
    if (!age || age < 13 || age > 120) {
      newErrors.age = 'Please enter an age between 13 and 120.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function validateBody(): boolean {
    const newErrors: Record<string, string> = {};
    const height = answers.height;
    const currentWeight = answers.currentWeight;
    const targetWeight = answers.targetWeight;

    if (!height || height < 100 || height > 250) {
      newErrors.height = 'Please enter a height between 100 and 250 cm.';
    }
    const wu: WeightUnit = answers.weightUnit || 'kg';
    const { min, max } = WEIGHT_VALIDATION[wu];
    if (!currentWeight || currentWeight < min || currentWeight > max) {
      newErrors.currentWeight = `Please enter a weight between ${min} and ${max} ${wu}.`;
    }
    if (!targetWeight || targetWeight < min || targetWeight > max) {
      newErrors.targetWeight = `Please enter a target between ${min} and ${max} ${wu}.`;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // ─── Navigation ──────────────────────────────────────

  function next() {
    if (step === 4 && !validateBasics()) return;
    if (step === 5 && !validateBody()) return;
    setErrors({});
    if (step < TOTAL_QUESTIONS - 1) {
      setStep(step + 1);
    } else {
      finishOnboarding();
    }
  }

  function back() {
    if (step > 0) {
      setErrors({});
      // Skip affirmation screen (3) when going back
      setStep(step === 4 ? 2 : step - 1);
    }
  }

  // Auto-advance on affirmation screen (screen 3)
  useEffect(() => {
    if (step === 3) {
      const timer = setTimeout(() => setStep(4), 2000);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const isWelcome = step === 0;
  const isAffirmation = step === 3;
  const isRhythm = step === 7;
  const isReady = step === 8;
  const showBack = step > 0 && !isAffirmation;
  const showGradientBg = isWelcome || isAffirmation || isRhythm || isReady;

  const ctaLabel =
    isReady ? 'Start My Journey' :
    isRhythm ? 'I\u2019m ready' :
    isAffirmation ? '' :
    'Continue';

  // ─── Render ──────────────────────────────────────────

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={
          showGradientBg
            ? ['#0F4F42', '#1A6B5A', '#2A8F76', colors.background]
            : [colors.background, colors.background]
        }
        locations={showGradientBg ? [0, 0.3, 0.55, 1] : [0, 1]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
          {/* Thin progress bar */}
          {!isAffirmation && (
            <View style={styles.progressContainer}>
              <View style={styles.progressTrack}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    {
                      width: `${((step + 1) / TOTAL_QUESTIONS) * 100}%`,
                      backgroundColor: isWelcome || isRhythm || isReady
                        ? 'rgba(255,255,255,0.6)'
                        : colors.brand,
                    },
                  ]}
                />
              </View>
            </View>
          )}

          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <QuestionRenderer
              step={step}
              answers={answers}
              update={update}
              errors={errors}
              reduced={reduced}
            />
          </ScrollView>

          {/* Navigation */}
          {!isAffirmation && (
            <View style={styles.nav}>
              {showBack && (
                <Pressable onPress={back} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Go back">
                  <Text maxFontSizeMultiplier={1.3} style={[styles.backText, showGradientBg && { color: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.2)' }]}>
                    Back
                  </Text>
                </Pressable>
              )}
              <Pressable
                onPress={next}
                style={[styles.nextButton, showGradientBg && styles.nextButtonLight]}
                accessibilityRole="button"
                accessibilityLabel={ctaLabel}
              >
                <LinearGradient
                  colors={
                    showGradientBg
                      ? ['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']
                      : [...gradients.brandSoft]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.nextButtonGradient}
                >
                  <Text maxFontSizeMultiplier={1.3} style={styles.nextText}>{ctaLabel}</Text>
                </LinearGradient>
              </Pressable>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// ─── Question Router ────────────────────────────────────

function QuestionRenderer({
  step,
  answers,
  update,
  errors,
  reduced,
}: {
  step: number;
  answers: Partial<UserProfile> & { yourWhy?: YourWhyOption | string; customWhy?: string };
  update: (f: Partial<UserProfile> & { yourWhy?: YourWhyOption | string; customWhy?: string }) => void;
  errors: Record<string, string>;
  reduced: boolean;
}) {
  const entering = reduced ? FadeIn.duration(0) : SlideInRight.duration(300).springify().damping(20).stiffness(120);
  const exiting = reduced ? FadeOut.duration(0) : SlideOutLeft.duration(200);

  return (
    <Animated.View key={step} entering={entering} style={{ flex: 1 }}>
      {step === 0 && <ScreenWelcome />}
      {step === 1 && <QuestionName answers={answers} update={update} />}
      {step === 2 && <QuestionYourWhy answers={answers} update={update} />}
      {step === 3 && <ScreenAffirmation yourWhy={answers.yourWhy} />}
      {step === 4 && <QuestionBasics answers={answers} update={update} errors={errors} />}
      {step === 5 && <QuestionBody answers={answers} update={update} errors={errors} />}
      {step === 6 && <QuestionSafety answers={answers} update={update} gender={answers.gender} />}
      {step === 7 && <ScreenYourRhythm answers={answers} />}
      {step === 8 && <ScreenReady firstName={answers.firstName} />}
    </Animated.View>
  );
}

// ─── Screen 0: Welcome ──────────────────────────────────

function ScreenWelcome() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const reduced = useReducedMotion();
  return (
    <View style={styles.centeredStep}>
      <ReturnSymbol />
      <Text maxFontSizeMultiplier={1.3} style={styles.heroText} accessibilityRole="header">ReturnMethod</Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.tagline}>Structure, not willpower.</Text>
      <View style={styles.spacer} />
      <Text maxFontSizeMultiplier={1.3} style={styles.bodyLight}>
        A calm system designed to work even when your life is not perfect.
      </Text>
      <View style={styles.promiseBoxLight}>
        <Text maxFontSizeMultiplier={1.3} style={styles.promiseTextLight}>
          If your structure is stable, your results become stable.
        </Text>
      </View>
    </View>
  );
}

// ─── Screen 1: Name ─────────────────────────────────────

function QuestionName({
  answers,
  update,
}: {
  answers: Partial<UserProfile>;
  update: (f: Partial<UserProfile>) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.questionStep}>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionTitle} accessibilityRole="header">
        What should we call you?
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionSubtitle}>
        Just a first name is fine. Or skip this entirely.
      </Text>
      <View style={styles.inputSpacer} />
      <InputField
        label="First name (optional)"
        value={answers.firstName || ''}
        onChangeText={(v) => update({ firstName: v })}
        placeholder="Sarah"
        autoFocus
      />
    </View>
  );
}

// ─── Screen 2: Your Why ─────────────────────────────────

function QuestionYourWhy({
  answers,
  update,
}: {
  answers: Partial<UserProfile> & { yourWhy?: YourWhyOption | string; customWhy?: string };
  update: (f: { yourWhy?: YourWhyOption | string; customWhy?: string }) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [showCustom, setShowCustom] = useState(!!answers.customWhy);

  return (
    <View style={styles.questionStep}>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionTitle} accessibilityRole="header">
        What brings you here?
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionSubtitle}>
        There are no wrong answers.
      </Text>
      <View style={styles.inputSpacer} />
      <View style={styles.optionColumn}>
        {YOUR_WHY_OPTIONS.map((opt) => (
          <Pressable
            key={opt.value}
            style={[
              styles.whyOption,
              answers.yourWhy === opt.value && !showCustom && styles.whyOptionActive,
            ]}
            onPress={() => {
              update({ yourWhy: opt.value, customWhy: undefined });
              setShowCustom(false);
            }}
            accessibilityRole="button"
            accessibilityLabel={`${opt.label}${answers.yourWhy === opt.value ? ', selected' : ''}`}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                styles.whyOptionText,
                answers.yourWhy === opt.value && !showCustom && styles.whyOptionTextActive,
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        ))}
        <Pressable
          style={[styles.whyOption, showCustom && styles.whyOptionActive]}
          onPress={() => {
            setShowCustom(true);
            update({ yourWhy: undefined });
          }}
          accessibilityRole="button"
          accessibilityLabel={`Something else${showCustom ? ', selected' : ''}`}
        >
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.whyOptionText, showCustom && styles.whyOptionTextActive]}
          >
            Something else
          </Text>
        </Pressable>
      </View>
      {showCustom && (
        <View style={{ marginTop: spacing.md }}>
          <InputField
            label="Tell us in your words"
            value={answers.customWhy || ''}
            onChangeText={(v) => update({ customWhy: v.slice(0, 100) })}
            placeholder="What matters to you..."
            autoFocus
          />
        </View>
      )}
    </View>
  );
}

// ─── Screen 3: Affirmation ──────────────────────────────

function ScreenAffirmation({ yourWhy }: { yourWhy?: YourWhyOption | string }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const reduced = useReducedMotion();

  const affirmation = yourWhy && YOUR_WHY_AFFIRMATIONS[yourWhy as YourWhyOption]
    ? YOUR_WHY_AFFIRMATIONS[yourWhy as YourWhyOption]
    : 'You\u2019re taking the first step. That takes courage.';

  return (
    <View style={styles.centeredStep}>
      <View style={styles.spacerLarge} />
      <Animated.Text
        entering={reduced ? FadeIn.duration(0) : FadeIn.duration(600)}
        maxFontSizeMultiplier={1.3}
        style={styles.affirmationText}
        accessibilityRole="text"
      >
        {affirmation}
      </Animated.Text>
    </View>
  );
}

// ─── Screen 4: Basics (Age + Gender) ────────────────────

function QuestionBasics({
  answers,
  update,
  errors,
}: {
  answers: Partial<UserProfile>;
  update: (f: Partial<UserProfile>) => void;
  errors: Record<string, string>;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.questionStep}>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionTitle} accessibilityRole="header">
        A few quick details
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionSubtitle}>
        We use these to calculate your personal plan.
      </Text>
      <View style={styles.inputSpacer} />
      <InputField
        label="Age"
        value={answers.age?.toString()}
        onChangeText={(v) => update({ age: parseInt(v) || 0 })}
        keyboardType="numeric"
        placeholder="35"
        error={errors.age}
      />
      <Text maxFontSizeMultiplier={1.3} style={[styles.fieldLabel, { marginTop: spacing.xl }]}>
        Gender
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.fieldHint}>
        Used for metabolic calculations only.
      </Text>
      <View style={styles.optionRow}>
        {(['female', 'male', 'other'] as const).map((g) => (
          <Pressable
            key={g}
            style={[styles.option, answers.gender === g && styles.optionActive]}
            onPress={() => update({ gender: g })}
            accessibilityRole="button"
            accessibilityLabel={`Gender ${g.charAt(0).toUpperCase() + g.slice(1)}${answers.gender === g ? ', selected' : ''}`}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.optionText, answers.gender === g && styles.optionTextActive]}
            >
              {g.charAt(0).toUpperCase() + g.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ─── Screen 5: Body (Height, Weight, Target) ────────────

function QuestionBody({
  answers,
  update,
  errors,
}: {
  answers: Partial<UserProfile>;
  update: (f: Partial<UserProfile>) => void;
  errors: Record<string, string>;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.questionStep}>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionTitle} accessibilityRole="header">
        Your body
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionSubtitle}>
        These numbers stay private and encrypted.
      </Text>
      <View style={styles.inputSpacer} />
      <InputField
        label="Height (cm)"
        value={answers.height?.toString()}
        onChangeText={(v) => update({ height: parseInt(v) || 0 })}
        keyboardType="numeric"
        placeholder="165"
        error={errors.height}
      />
      <Text maxFontSizeMultiplier={1.3} style={[styles.fieldLabel, { marginTop: spacing.xl }]}>
        Weight unit
      </Text>
      <View style={styles.optionRow}>
        {(['kg', 'lbs'] as const).map((u) => (
          <Pressable
            key={u}
            style={[styles.option, (answers.weightUnit || 'kg') === u && styles.optionActive]}
            onPress={() => update({ weightUnit: u })}
            accessibilityRole="button"
            accessibilityLabel={`Weight unit ${u}${(answers.weightUnit || 'kg') === u ? ', selected' : ''}`}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.optionText, (answers.weightUnit || 'kg') === u && styles.optionTextActive]}
            >
              {u}
            </Text>
          </Pressable>
        ))}
      </View>
      <InputField
        label={`Current weight (${answers.weightUnit || 'kg'})`}
        value={answers.currentWeight?.toString()}
        onChangeText={(v) => update({ currentWeight: parseFloat(v) || 0 })}
        keyboardType="numeric"
        placeholder={answers.weightUnit === 'lbs' ? '176' : '80'}
        error={errors.currentWeight}
      />
      <InputField
        label={`Target weight (${answers.weightUnit || 'kg'})`}
        value={answers.targetWeight?.toString()}
        onChangeText={(v) => update({ targetWeight: parseFloat(v) || 0 })}
        keyboardType="numeric"
        placeholder={answers.weightUnit === 'lbs' ? '154' : '70'}
        error={errors.targetWeight}
      />
    </View>
  );
}

// ─── Screen 6: Timing ───────────────────────────────────

function QuestionTiming({
  answers,
  update,
}: {
  answers: Partial<UserProfile>;
  update: (f: Partial<UserProfile>) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.questionStep}>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionTitle} accessibilityRole="header">
        Your daily rhythm
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionSubtitle}>
        We use this to set your eating window.
      </Text>
      <View style={styles.inputSpacer} />
      <InputField
        label="Usual wake time"
        value={answers.wakeTime}
        onChangeText={(v) => update({ wakeTime: v })}
        placeholder="07:00"
      />
      <InputField
        label="Usual sleep time"
        value={answers.sleepTime}
        onChangeText={(v) => update({ sleepTime: v })}
        placeholder="23:00"
      />
    </View>
  );
}

// ─── Screen 7: Safety ───────────────────────────────────

function QuestionSafety({
  answers,
  update,
  gender,
}: {
  answers: Partial<UserProfile>;
  update: (f: Partial<UserProfile>) => void;
  gender?: string;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const exclusions = answers.exclusions || [];

  const toggleExclusion = (e: SafetyExclusion) => {
    const next = exclusions.includes(e)
      ? exclusions.filter((x) => x !== e)
      : [...exclusions, e];
    update({ exclusions: next });
  };

  // Pregnancy/breastfeeding only relevant for female/other — not shown to male users
  const showPregnancyItems = gender !== 'male';

  const allSafetyItems: { value: SafetyExclusion; label: string; conditional?: boolean }[] = [
    { value: 'pregnant', label: 'I am pregnant', conditional: !showPregnancyItems },
    { value: 'breastfeeding', label: 'I am breastfeeding', conditional: !showPregnancyItems },
    { value: 'type1_diabetes', label: 'I have Type 1 diabetes' },
    { value: 'insulin_dependent', label: 'I take insulin' },
    { value: 'eating_disorder_history', label: 'I have a history of eating disorders' },
    { value: 'doctor_advised_no_fasting', label: 'My doctor advised against fasting' },
    { value: 'dizzy_without_breakfast', label: 'I feel dizzy without breakfast' },
  ];

  const safetyItems = allSafetyItems.filter((item) => !item.conditional);

  return (
    <View style={styles.questionStep}>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionTitle} accessibilityRole="header">
        Safety first
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.questionSubtitle}>
        Select any that apply. This helps us choose the right approach for you.
      </Text>
      <View style={styles.inputSpacer} />
      <View style={styles.optionColumn}>
        {safetyItems.map((item) => (
          <Pressable
            key={item.value}
            style={[
              styles.checkboxRow,
              exclusions.includes(item.value) && styles.checkboxActive,
            ]}
            onPress={() => toggleExclusion(item.value)}
            accessibilityRole="button"
            accessibilityLabel={`${item.label}${exclusions.includes(item.value) ? ', selected' : ''}`}
          >
            <View
              style={[
                styles.checkbox,
                exclusions.includes(item.value) && styles.checkboxChecked,
              ]}
            >
              {exclusions.includes(item.value) && (
                <Text maxFontSizeMultiplier={1.3} style={styles.checkmark}>{'\u2713'}</Text>
              )}
            </View>
            <Text maxFontSizeMultiplier={1.3} style={styles.checkboxLabel}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.safetyNote}>
        <Text maxFontSizeMultiplier={1.3} style={styles.safetyNoteText}>
          If you ever feel unwell, eat. Safety always comes first.
        </Text>
      </View>
    </View>
  );
}

// ─── Screen 8: Your Rhythm (Plan Reveal) ────────────────

function ScreenYourRhythm({ answers }: { answers: Partial<UserProfile> }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const plan = calculatePlan(answers);
  const reduced = useReducedMotion();
  const firstName = answers.firstName;

  return (
    <View style={styles.centeredStep}>
      <Text maxFontSizeMultiplier={1.3} style={styles.rhythmTitle} accessibilityRole="header">
        {firstName ? `${firstName}, here\u2019s your rhythm` : 'Here\u2019s your rhythm'}
      </Text>

      <View style={styles.rhythmCard}>
        <RhythmRow label="Your track" value={plan.track === 'fasting' ? 'Morning fasting' : 'Non-fasting (3 meals)'} />
        <RhythmRow label="Daily points" value={`${plan.pointsBudget} points`} />
        <RhythmRow label="Protein target" value={`${plan.proteinTargetG}g / day`} />
        <View style={styles.rhythmDivider} />
        <RhythmRow label="First meal" value={plan.firstMealTime} highlight />
        <RhythmRow label="Dinner by" value={plan.dinnerCutoffTime} highlight />
      </View>

      <Animated.View
        entering={reduced ? FadeIn.duration(0) : FadeIn.duration(500).delay(400)}
        style={styles.rhythmExplainer}
      >
        <Text maxFontSizeMultiplier={1.3} style={styles.rhythmExplainerTitle}>How points work</Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.rhythmExplainerText}>
          1 calorie = 1 point. Your budget of {plan.pointsBudget} points is a gentle, sustainable pace.
          Non-starchy vegetables are always free.
        </Text>
      </Animated.View>

      <Text maxFontSizeMultiplier={1.3} style={styles.rhythmTimingNote}>
        We'll refine your meal times tomorrow.
      </Text>
    </View>
  );
}

function RhythmRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.rhythmRow}>
      <Text maxFontSizeMultiplier={1.3} style={styles.rhythmLabel}>{label}</Text>
      <Text maxFontSizeMultiplier={1.3} style={[styles.rhythmValue, highlight && styles.rhythmValueHighlight]}>
        {value}
      </Text>
    </View>
  );
}

// ─── Screen 9: Ready ────────────────────────────────────

function ScreenReady({ firstName }: { firstName?: string }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const reduced = useReducedMotion();
  return (
    <View style={styles.centeredStep}>
      <View style={styles.spacerLarge} />
      <Animated.Text
        entering={reduced ? FadeIn.duration(0) : FadeIn.duration(600)}
        maxFontSizeMultiplier={1.3}
        style={styles.readyTitle}
        accessibilityRole="header"
      >
        {firstName ? `${firstName}, you\u2019re ready.` : 'You\u2019re ready.'}
      </Animated.Text>
      <Animated.Text
        entering={reduced ? FadeIn.duration(0) : FadeIn.duration(600).delay(300)}
        maxFontSizeMultiplier={1.3}
        style={styles.readySubtitle}
      >
        If you slip, you return.{'\n'}That is the entire method.
      </Animated.Text>
      <Animated.Text
        entering={reduced ? FadeIn.duration(0) : FadeIn.duration(400).delay(700)}
        maxFontSizeMultiplier={1.2}
        style={styles.readyDisclaimer}
      >
        Not a substitute for professional medical advice.
      </Animated.Text>
    </View>
  );
}

// ─── SVG Symbol ─────────────────────────────────────────

function ReturnSymbol() {
  const reduced = useReducedMotion();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <Animated.View entering={reduced ? FadeIn.duration(0) : FadeIn.duration(800).delay(200)} style={styles.symbolContainer}>
      <Svg width={120} height={120} viewBox="0 0 200 200">
        <Defs>
          <SvgGradient id="welcomeArrow" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
            <Stop offset="1" stopColor="rgba(255,255,255,0.6)" stopOpacity="0.6" />
          </SvgGradient>
        </Defs>
        <Ellipse cx="100" cy="105" rx="85" ry="85" fill="rgba(255,255,255,0.06)" />
        <Path
          d="M 100 25 A 75 75 0 1 1 25 100"
          fill="none"
          stroke="url(#welcomeArrow)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <Polygon points="25,80 25,120 44,100" fill="rgba(255,255,255,0.9)" />
        <SvgCircle cx="100" cy="25" r="7" fill="#E08A52" />
      </Svg>
    </Animated.View>
  );
}

// ─── Shared Components ──────────────────────────────────

function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  error,
  autoFocus,
}: {
  label: string;
  value?: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: 'numeric' | 'default';
  error?: string;
  autoFocus?: boolean;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.inputContainer}>
      <Text maxFontSizeMultiplier={1.3} style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, error ? styles.inputError : undefined]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        keyboardType={keyboardType || 'default'}
        accessibilityLabel={label}
        autoFocus={autoFocus}
      />
      {error && <Text maxFontSizeMultiplier={1.3} style={styles.errorText}>{error}</Text>}
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1 },
    flex: { flex: 1 },
    scrollContent: { paddingHorizontal: spacing.xl, paddingBottom: spacing['3xl'] },

    // Progress — thin continuous bar
    progressContainer: {
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.base,
    },
    progressTrack: {
      height: 3,
      borderRadius: 1.5,
      backgroundColor: 'rgba(0,0,0,0.06)',
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 1.5,
    },

    // Navigation
    nav: {
      flexDirection: 'row',
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.base,
      paddingBottom: spacing.lg,
      gap: spacing.md,
    },
    backButton: {
      flex: 1,
      paddingVertical: spacing.base,
      alignItems: 'center',
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    backText: {
      ...typography.body.sizes.md,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    nextButton: {
      flex: 2,
      borderRadius: borderRadius.lg,
      overflow: 'hidden',
    },
    nextButtonLight: {
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.25)',
    },
    nextButtonGradient: {
      paddingVertical: spacing.base,
      alignItems: 'center',
    },
    nextText: {
      ...typography.body.sizes.md,
      color: colors.textInverse,
      fontWeight: '600',
    },

    // Question screens
    questionStep: { paddingTop: spacing['2xl'] },
    questionTitle: {
      ...typography.heading.sizes.h1,
      color: colors.textPrimary,
    },
    questionSubtitle: {
      ...typography.body.sizes.md,
      color: colors.textSecondary,
      marginTop: spacing.sm,
    },
    inputSpacer: { height: spacing.xl },

    // Centered screens (welcome, affirmation, rhythm, ready)
    centeredStep: {
      paddingTop: spacing.lg,
      alignItems: 'center',
    },
    spacer: { height: spacing['2xl'] },
    spacerLarge: { height: spacing['5xl'] },

    // Welcome
    symbolContainer: {
      alignItems: 'center',
      marginBottom: spacing.lg,
      marginTop: spacing.xl,
    },
    heroText: {
      fontSize: 36,
      fontWeight: '700',
      color: '#FFFFFF',
      textAlign: 'center',
      letterSpacing: -0.5,
    },
    tagline: {
      ...typography.body.sizes.lg,
      color: 'rgba(255, 255, 255, 0.7)',
      textAlign: 'center',
      marginTop: spacing.sm,
    },
    bodyLight: {
      ...typography.body.sizes.lg,
      color: 'rgba(255, 255, 255, 0.85)',
      lineHeight: 28,
      textAlign: 'center',
    },
    promiseBoxLight: {
      marginTop: spacing['2xl'],
      padding: spacing.xl,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderRadius: borderRadius.lg,
      borderLeftWidth: 3,
      borderLeftColor: '#E08A52',
      alignSelf: 'stretch',
    },
    promiseTextLight: {
      ...typography.body.sizes.md,
      color: 'rgba(255, 255, 255, 0.85)',
      fontStyle: 'italic',
      lineHeight: 24,
    },

    // Affirmation
    affirmationText: {
      ...typography.heading.sizes.h2,
      color: 'rgba(255, 255, 255, 0.9)',
      textAlign: 'center',
      lineHeight: 34,
      paddingHorizontal: spacing.xl,
    },

    // Your Why options
    whyOption: {
      padding: spacing.base,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    whyOptionActive: {
      borderColor: colors.brand,
      backgroundColor: colors.brandLight,
    },
    whyOptionText: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
    },
    whyOptionTextActive: {
      color: colors.brand,
      fontWeight: '600',
    },

    // Rhythm reveal
    rhythmTitle: {
      ...typography.heading.sizes.h1,
      color: '#FFFFFF',
      textAlign: 'center',
      marginBottom: spacing.xl,
      marginTop: spacing.xl,
    },
    rhythmCard: {
      backgroundColor: 'rgba(255,255,255,0.12)',
      borderRadius: borderRadius.lg,
      padding: spacing.xl,
      gap: spacing.base,
      alignSelf: 'stretch',
    },
    rhythmRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    rhythmLabel: {
      ...typography.body.sizes.md,
      color: 'rgba(255,255,255,0.7)',
    },
    rhythmValue: {
      ...typography.body.sizes.md,
      color: '#FFFFFF',
      fontWeight: '600',
    },
    rhythmValueHighlight: {
      fontSize: 18,
      fontWeight: '700',
    },
    rhythmDivider: {
      height: 1,
      backgroundColor: 'rgba(255,255,255,0.15)',
    },
    rhythmExplainer: {
      marginTop: spacing.xl,
      padding: spacing.base,
      backgroundColor: 'rgba(255,255,255,0.08)',
      borderRadius: borderRadius.md,
      alignSelf: 'stretch',
    },
    rhythmExplainerTitle: {
      ...typography.label.sizes.md,
      color: 'rgba(255,255,255,0.6)',
      marginBottom: spacing.xs,
    },
    rhythmExplainerText: {
      ...typography.body.sizes.sm,
      color: 'rgba(255,255,255,0.75)',
      lineHeight: 20,
    },
    rhythmTimingNote: {
      ...typography.body.sizes.xs,
      color: 'rgba(255,255,255,0.45)',
      textAlign: 'center',
      marginTop: spacing.sm,
    },

    // Ready
    readyTitle: {
      fontSize: 32,
      fontWeight: '700',
      color: '#FFFFFF',
      textAlign: 'center',
    },
    readySubtitle: {
      ...typography.body.sizes.lg,
      color: 'rgba(255,255,255,0.7)',
      textAlign: 'center',
      marginTop: spacing.lg,
      lineHeight: 28,
    },
    readyDisclaimer: {
      ...typography.body.sizes.xs,
      color: 'rgba(255,255,255,0.4)',
      textAlign: 'center',
      marginTop: spacing.xl,
    },

    // Shared — inputs
    inputContainer: { marginTop: spacing.base },
    fieldLabel: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
      fontWeight: '500',
      marginBottom: spacing.xs,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    fieldHint: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
      marginBottom: spacing.sm,
    },
    input: {
      ...typography.body.sizes.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: borderRadius.md,
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.md,
      backgroundColor: colors.surface,
      color: colors.textPrimary,
    },
    inputError: {
      borderColor: colors.accent,
    },
    errorText: {
      ...typography.body.sizes.sm,
      color: colors.accent,
      marginTop: spacing.xs,
    },

    // Shared — options
    optionRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    option: {
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.md,
      borderRadius: borderRadius.full,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    optionActive: {
      borderColor: colors.brand,
      backgroundColor: colors.brandLight,
    },
    optionText: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
    },
    optionTextActive: {
      color: colors.brand,
      fontWeight: '600',
    },
    optionColumn: { gap: spacing.sm },

    // Safety checkboxes
    checkboxRow: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: spacing.md,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    checkboxActive: {
      borderColor: colors.brand,
      backgroundColor: colors.brandLight,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: colors.border,
      marginRight: spacing.md,
      justifyContent: 'center',
      alignItems: 'center',
    },
    checkboxChecked: {
      backgroundColor: colors.brand,
      borderColor: colors.brand,
    },
    checkmark: {
      color: colors.textInverse,
      fontSize: 14,
      fontWeight: '700',
    },
    checkboxLabel: {
      ...typography.body.sizes.md,
      color: colors.textPrimary,
      flex: 1,
    },
    safetyNote: {
      marginTop: spacing.xl,
      padding: spacing.base,
      backgroundColor: colors.surfaceElevated,
      borderRadius: borderRadius.md,
    },
    safetyNoteText: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
      lineHeight: 20,
    },
  });
