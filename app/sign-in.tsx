/**
 * Sign In / Sign Up Screen
 *
 * Entry point for per-user authentication.
 * - Email + password (sign in or sign up toggled)
 * - Apple Sign-In (iOS only, required by App Store)
 * - Empathy-centred copy — no pressure, no urgency
 */

import { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Polygon, Circle as SvgCircle } from 'react-native-svg';
import { spacing, typography } from '../src/theme/tokens';
import type { AppColors } from '../src/theme/tokens';
import { useTheme } from '../src/theme/ThemeContext';
import { signInWithEmail, signUpWithEmail, signInWithApple } from '../src/services/user-auth';
import { isSupabaseConfigured } from '../src/services/supabase';

type Mode = 'signin' | 'signup';

export default function SignInScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  async function handleEmailAuth() {
    setError('');
    setInfo('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    const result =
      mode === 'signin'
        ? await signInWithEmail(email.trim(), password)
        : await signUpWithEmail(email.trim(), password);
    setLoading(false);

    if (!result.success) {
      setError(result.error ?? 'Something went wrong.');
      return;
    }

    if (mode === 'signup' && result.session === null) {
      // Supabase email confirmation required
      setInfo('Check your email — we sent you a confirmation link.');
      return;
    }

    navigateAfterAuth();
  }

  async function handleApple() {
    setError('');
    setAppleLoading(true);
    const result = await signInWithApple();
    setAppleLoading(false);

    if (!result.success) {
      if (result.error) setError(result.error); // empty string = user cancelled, stay silent
      return;
    }
    navigateAfterAuth();
  }

  function navigateAfterAuth() {
    // Splash will re-evaluate onboarding state on next visit.
    // Route directly to onboarding or tabs based on what's stored.
    router.replace('/');
  }

  const isSignIn = mode === 'signin';

  if (!isSupabaseConfigured()) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.errorText}>⚙️ Supabase not configured</Text>
        <Text style={[styles.caption, { textAlign: 'center', marginTop: 8 }]}>
          Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={['#0B3D33', '#1A6B5A']}
              style={styles.logoBackground}
            >
              <Svg width={48} height={48} viewBox="0 0 200 200">
                <Path
                  d="M 100 25 A 75 75 0 1 1 25 100"
                  fill="none"
                  stroke="white"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                <Polygon points="25,78 25,122 46,100" fill="white" />
                <SvgCircle cx="100" cy="25" r="10" fill="#E08A52" />
              </Svg>
            </LinearGradient>
            <Text style={styles.brandName}>ReturnMethod</Text>
          </View>

          {/* Heading */}
          <View style={styles.headingContainer}>
            <Text style={styles.heading}>
              {isSignIn ? 'Welcome back' : 'Start your return'}
            </Text>
            <Text style={styles.subheading}>
              {isSignIn
                ? 'Sign in to continue where you left off.'
                : 'Create an account to save your progress.'}
            </Text>
          </View>

          {/* Error / Info banners */}
          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
          {info ? (
            <View style={styles.infoBanner}>
              <Text style={styles.infoText}>{info}</Text>
            </View>
          ) : null}

          {/* Email field */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={colors.textTertiary}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              autoComplete="email"
              returnKeyType="next"
            />
          </View>

          {/* Password field */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder={isSignIn ? 'Your password' : 'At least 6 characters'}
              placeholderTextColor={colors.textTertiary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              textContentType={isSignIn ? 'password' : 'newPassword'}
              autoComplete={isSignIn ? 'password' : 'new-password'}
              returnKeyType="done"
              onSubmitEditing={handleEmailAuth}
            />
          </View>

          {/* Primary CTA */}
          <Pressable
            style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
            onPress={handleEmailAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>
                {isSignIn ? 'Sign in' : 'Create account'}
              </Text>
            )}
          </Pressable>

          {/* Divider */}
          {Platform.OS === 'ios' && (
            <>
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Apple Sign-In */}
              <Pressable
                style={({ pressed }) => [styles.appleButton, pressed && styles.buttonPressed]}
                onPress={handleApple}
                disabled={appleLoading}
              >
                {appleLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.appleButtonText}> Continue with Apple</Text>
                )}
              </Pressable>
            </>
          )}

          {/* Mode toggle */}
          <View style={styles.toggleRow}>
            <Text style={styles.toggleText}>
              {isSignIn ? "Don't have an account?" : 'Already have an account?'}
            </Text>
            <Pressable onPress={() => { setMode(isSignIn ? 'signup' : 'signin'); setError(''); setInfo(''); }}>
              <Text style={styles.toggleLink}>
                {isSignIn ? 'Sign up' : 'Sign in'}
              </Text>
            </Pressable>
          </View>

          {/* Legal note */}
          <Text style={styles.legal}>
            By continuing you agree to our{' '}
            <Text
              style={styles.legalLink}
              onPress={() => router.push('/privacy-policy')}
            >
              Privacy Policy
            </Text>
            .
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scroll: {
      flexGrow: 1,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xl,
      paddingBottom: spacing['2xl'],
    },
    logoContainer: {
      alignItems: 'center',
      marginBottom: spacing.xl,
    },
    logoBackground: {
      width: 72,
      height: 72,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.sm,
    },
    brandName: {
      ...typography.heading.sizes.h2,
      color: colors.textPrimary,
      fontWeight: '700',
    },
    headingContainer: {
      marginBottom: spacing.xl,
    },
    heading: {
      ...typography.heading.sizes.h1,
      color: colors.textPrimary,
      marginBottom: spacing.xs,
    },
    subheading: {
      ...typography.body.sizes.md,
      color: colors.textSecondary,
    },
    fieldGroup: {
      marginBottom: spacing.md,
    },
    fieldLabel: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
      marginBottom: spacing.xs,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      fontWeight: '600',
    },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.surfaceMuted,
      borderRadius: 12,
      paddingHorizontal: spacing.md,
      paddingVertical: 14,
      ...typography.body.sizes.md,
      color: colors.textPrimary,
    },
    primaryButton: {
      backgroundColor: colors.brand,
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: 'center',
      marginTop: spacing.sm,
      marginBottom: spacing.md,
    },
    primaryButtonText: {
      ...typography.body.sizes.md,
      color: '#FFFFFF',
      fontWeight: '600',
    },
    buttonPressed: {
      opacity: 0.85,
    },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: spacing.md,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.surfaceMuted,
    },
    dividerText: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
      marginHorizontal: spacing.sm,
    },
    appleButton: {
      backgroundColor: '#000000',
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    appleButtonText: {
      ...typography.body.sizes.md,
      color: '#FFFFFF',
      fontWeight: '600',
    },
    toggleRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.xs,
      marginTop: spacing.sm,
      marginBottom: spacing.lg,
    },
    toggleText: {
      ...typography.body.sizes.md,
      color: colors.textSecondary,
    },
    toggleLink: {
      ...typography.body.sizes.md,
      color: colors.brand,
      fontWeight: '600',
    },
    errorBanner: {
      backgroundColor: '#FEF2F2',
      borderRadius: 10,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    errorText: {
      ...typography.body.sizes.sm,
      color: colors.error,
    },
    infoBanner: {
      backgroundColor: colors.brandLight,
      borderRadius: 10,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    infoText: {
      ...typography.body.sizes.sm,
      color: colors.brand,
    },
    legal: {
      ...typography.body.sizes.sm,
      color: colors.textTertiary,
      textAlign: 'center',
    },
    legalLink: {
      color: colors.brand,
    },
    caption: {
      ...typography.body.sizes.sm,
      color: colors.textSecondary,
    },
  });
