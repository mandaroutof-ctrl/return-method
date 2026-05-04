import { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { router, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import Svg, { Path, Polygon, Circle as SvgCircle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { isOnboardingComplete, getLogsForRange } from '../src/services/storage';
import { initSecureStorage } from '../src/services/secure-storage';
import { initAuditChain } from '../src/services/audit-log';
import { shouldRequireAuth } from '../src/services/auth';
import { isSupabaseConfigured } from '../src/services/supabase';
import { shouldTriggerReturnProtocol } from '../src/services/lapse-detection';
import { gradients, typography } from '../src/theme/tokens';
import type { AppColors } from '../src/theme/tokens';
import { useTheme } from '../src/theme/ThemeContext';
import { useAuth } from '../src/context/AuthContext';

const { width, height } = Dimensions.get('window');

const AnimatedSvg = Animated.createAnimatedComponent(Svg);

export default function SplashEntry() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { session, loading: authLoading } = useAuth();

  const [destination, setDestination] = useState<string | null>(null);
  const [initDone, setInitDone] = useState(false);

  // Animation values
  const logoScale = useSharedValue(0.6);
  const logoOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(12);
  const taglineOpacity = useSharedValue(0);
  const taglineTranslateY = useSharedValue(8);
  const screenOpacity = useSharedValue(1);

  useEffect(() => {
    // Phase 1 — init encrypted storage only (no routing decisions yet)
    initSecureStorage()
      .then(() => initAuditChain())
      .then(() => { setInitDone(true); })
      .catch(() => { setInitDone(true); }); // always unblock on error

    // Hard splash fallback — if no destination has been chosen within 8s
    // (corrupt AsyncStorage, hung Supabase, anything), default to sign-in.
    // Prevents permanent splash wedge regardless of root cause.
    const splashFallback = setTimeout(() => {
      setDestination((current) => current ?? '/sign-in');
    }, 8000);
    return () => clearTimeout(splashFallback);
  }, []);

  // Phase 2 — route once BOTH init AND AuthContext have resolved
  // This prevents the sign-in flash when a valid Supabase session exists
  useEffect(() => {
    if (!initDone || authLoading) return; // wait for both

    async function determineDestination() {
      // If Supabase is configured but no session → sign in
      if (isSupabaseConfigured() && !session) {
        setDestination('/sign-in');
        return;
      }
      const completed = await isOnboardingComplete();
      if (!completed) {
        setDestination('/onboarding');
        return;
      }
      const needsAuth = await shouldRequireAuth();
      if (needsAuth) {
        setDestination('/auth');
        return;
      }
      // Check for 7+ day lapse — route through Return Protocol before home
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const today = new Date().toISOString().split('T')[0];
      const recentLogs = await getLogsForRange(thirtyDaysAgo, today);
      if (shouldTriggerReturnProtocol(recentLogs)) {
        setDestination('/return-protocol');
        return;
      }
      setDestination('/(tabs)');
    }

    determineDestination();
  }, [initDone, authLoading, session]);

  useEffect(() => {
    // Animation sequence
    // 1. Logo fades in + scales up
    logoOpacity.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
    logoScale.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.back(1.2)) });

    // 2. Title fades in
    titleOpacity.value = withDelay(400, withTiming(1, { duration: 500 }));
    titleTranslateY.value = withDelay(400, withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) }));

    // 3. Tagline fades in
    taglineOpacity.value = withDelay(700, withTiming(1, { duration: 500 }));
    taglineTranslateY.value = withDelay(700, withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) }));
  }, []);

  // Navigate once both animation has settled and destination is known
  useEffect(() => {
    if (destination) {
      const timer = setTimeout(() => {
        screenOpacity.value = withTiming(0, { duration: 300 }, () => {
          runOnJS(navigate)(destination);
        });
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [destination]);

  function navigate(dest: string) {
    router.replace(dest as Href);
  }

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const taglineAnimatedStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineTranslateY.value }],
  }));

  const screenAnimatedStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
  }));

  return (
    <Animated.View style={[styles.container, screenAnimatedStyle]}>
      <LinearGradient
        colors={['#0B3D33', '#1A6B5A', '#2A8F76']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Subtle radial glow effect */}
      <View style={styles.glowOrb} />

      {/* Logo */}
      <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
        <Svg width={120} height={120} viewBox="0 0 200 200">
          <Defs>
            <SvgGradient id="arrowGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
              <Stop offset="1" stopColor="rgba(255,255,255,0.8)" stopOpacity="0.8" />
            </SvgGradient>
          </Defs>
          {/* Return arrow circle */}
          <Path
            d="M 100 25 A 75 75 0 1 1 25 100"
            fill="none"
            stroke="url(#arrowGrad)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Arrow head */}
          <Polygon points="25,78 25,122 46,100" fill="white" />
          {/* Return point dot — terracotta accent */}
          <SvgCircle cx="100" cy="25" r="8" fill="#E08A52" />
        </Svg>
      </Animated.View>

      {/* Brand Name */}
      <Animated.View style={[styles.textContainer, titleAnimatedStyle]}>
        <Text style={styles.brandName}>ReturnMethod</Text>
      </Animated.View>

      {/* Tagline */}
      <Animated.View style={[styles.textContainer, taglineAnimatedStyle]}>
        <Text style={styles.tagline}>Structure, not willpower.</Text>
      </Animated.View>
    </Animated.View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0B3D33', // Brand deep — prevents white flash before gradient renders
  },
  glowOrb: {
    position: 'absolute',
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: width * 0.6,
    backgroundColor: 'rgba(61, 139, 122, 0.15)',
    top: height * 0.15,
    alignSelf: 'center',
  },
  logoContainer: {
    marginBottom: 32,
  },
  textContainer: {
    alignItems: 'center',
  },
  brandName: {
    fontSize: 34,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.7)',
    letterSpacing: 0.3,
  },
});
