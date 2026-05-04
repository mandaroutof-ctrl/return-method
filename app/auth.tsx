import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { authenticate } from '../src/services/auth';
import { Icon } from '../src/components/ui/Icon';

export default function AuthScreen() {
  const [error, setError] = useState(false);
  const [attempting, setAttempting] = useState(false);

  useEffect(() => {
    attemptAuth();
  }, []);

  async function attemptAuth() {
    if (attempting) return;
    setAttempting(true);
    setError(false);

    const success = await authenticate();
    if (success) {
      router.replace('/(tabs)');
    } else {
      setError(true);
    }
    setAttempting(false);
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0B3D33', '#1A6B5A', '#2A8F76']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.content}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.center}>
          <View style={styles.iconContainer}>
            <Icon name="lock" size={48} color="rgba(255,255,255,0.9)" />
          </View>

          <Text style={styles.title}>ReturnMethod</Text>
          <Text style={styles.subtitle}>Verify your identity to continue</Text>

          {error && (
            <Animated.View entering={FadeIn.duration(300)}>
              <Pressable
                onPress={attemptAuth}
                style={({ pressed }) => [
                  styles.retryButton,
                  pressed && styles.retryButtonPressed,
                ]}
              >
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </Animated.View>
          )}
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 32,
  },
  retryButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  retryButtonPressed: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  retryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
