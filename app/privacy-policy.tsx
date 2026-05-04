import { useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { spacing, typography, borderRadius } from '../src/theme/tokens';
import type { AppColors } from '../src/theme/tokens';
import { useTheme } from '../src/theme/ThemeContext';
import { Icon } from '../src/components/ui/Icon';
import { trackScreen } from '../src/services/analytics';
import { PRIVACY_POLICY } from '../src/data/privacy-policy';

// Simple markdown-like renderer for the privacy policy
function PolicyText({ content }: { content: string }) {
  const { colors } = useTheme();
  const policyStyles = useMemo(() => createPolicyStyles(colors), [colors]);
  const lines = content.split('\n');

  return (
    <View style={policyStyles.container}>
      {lines.map((line, i) => {
        const trimmed = line.trim();

        // Skip empty lines
        if (!trimmed) return <View key={i} style={policyStyles.spacer} />;

        // H1
        if (trimmed.startsWith('# ')) {
          return (
            <Text key={i} maxFontSizeMultiplier={1.3} style={policyStyles.h1} accessibilityRole="header">
              {trimmed.slice(2)}
            </Text>
          );
        }

        // H2
        if (trimmed.startsWith('## ')) {
          return (
            <Text key={i} maxFontSizeMultiplier={1.3} style={policyStyles.h2} accessibilityRole="header">
              {trimmed.slice(3)}
            </Text>
          );
        }

        // H3
        if (trimmed.startsWith('### ')) {
          return (
            <Text key={i} maxFontSizeMultiplier={1.3} style={policyStyles.h3} accessibilityRole="header">
              {trimmed.slice(4)}
            </Text>
          );
        }

        // Horizontal rule
        if (trimmed === '---') {
          return <View key={i} style={policyStyles.hr} />;
        }

        // Bullet points
        if (trimmed.startsWith('- ')) {
          return (
            <View key={i} style={policyStyles.bulletRow}>
              <Text maxFontSizeMultiplier={1.3} style={policyStyles.bullet}>•</Text>
              <Text maxFontSizeMultiplier={1.3} style={policyStyles.bulletText}>
                {renderInlineFormatting(trimmed.slice(2))}
              </Text>
            </View>
          );
        }

        // Table rows (simple rendering)
        if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
          // Skip separator rows
          if (trimmed.includes('---')) return null;

          const cells = trimmed
            .split('|')
            .filter((c) => c.trim())
            .map((c) => c.trim());

          return (
            <View key={i} style={policyStyles.tableRow}>
              {cells.map((cell, ci) => (
                <Text
                  key={ci}
                  maxFontSizeMultiplier={1.3}
                  style={[
                    policyStyles.tableCell,
                    ci === 0 && policyStyles.tableCellFirst,
                  ]}
                  numberOfLines={3}
                >
                  {renderInlineFormatting(cell)}
                </Text>
              ))}
            </View>
          );
        }

        // Regular paragraph (with bold/italic support)
        return (
          <Text key={i} maxFontSizeMultiplier={1.3} style={policyStyles.body}>
            {renderInlineFormatting(trimmed)}
          </Text>
        );
      })}
    </View>
  );
}

// Render **bold** and *italic* inline
function renderInlineFormatting(text: string): React.ReactNode {
  // Split on **bold** markers
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <Text key={i} style={{ fontWeight: '700' }}>
          {part.slice(2, -2)}
        </Text>
      );
    }
    return part;
  });
}

export default function PrivacyPolicyScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  useEffect(() => {
    trackScreen('PrivacyPolicy');
  }, []);

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={styles.header}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Go back">
            <Icon name="chevronLeft" size={24} color={colors.textPrimary} />
          </Pressable>
          <Text maxFontSizeMultiplier={1.3} style={styles.headerTitle} accessibilityRole="header">Privacy Policy</Text>
          <View style={{ width: 24 }} />
        </View>
      </SafeAreaView>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <PolicyText content={PRIVACY_POLICY} />
      </ScrollView>
    </View>
  );
}

const createPolicyStyles = (colors: AppColors) => StyleSheet.create({
  container: { gap: 0 },
  spacer: { height: 4 },
  h1: {
    ...typography.heading.sizes.h1,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  h2: {
    ...typography.heading.sizes.h2,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    marginTop: spacing.xl,
  },
  h3: {
    ...typography.heading.sizes.h3,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    marginTop: spacing.lg,
  },
  hr: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  body: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: spacing.sm,
  },
  bulletRow: {
    flexDirection: 'row',
    paddingLeft: spacing.sm,
    marginBottom: spacing.xs,
  },
  bullet: {
    ...typography.body.sizes.md,
    color: colors.brand,
    marginRight: spacing.sm,
    lineHeight: 24,
  },
  bulletText: {
    ...typography.body.sizes.md,
    color: colors.textSecondary,
    lineHeight: 24,
    flex: 1,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceElevated,
    paddingVertical: spacing.sm,
  },
  tableCell: {
    ...typography.body.sizes.sm,
    color: colors.textSecondary,
    flex: 1,
    paddingRight: spacing.sm,
  },
  tableCellFirst: {
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 0.6,
  },
});

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  scroll: {
    padding: spacing.lg,
    paddingBottom: 60,
  },
});
