import { Tabs } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { useTheme } from '../../src/theme/ThemeContext';
import { useSessionTimeout } from '../../src/hooks/useSessionTimeout';
import { ExpandableTabBar } from '../../src/components/ui/ExpandableTabs';

export default function TabLayout() {
  useSessionTimeout();
  const reduced = useReducedMotion();
  const { colors } = useTheme();

  return (
    <Tabs
      tabBar={(props) => <ExpandableTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: reduced ? 'none' : 'fade',
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.textTertiary,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Home' }}
      />
      <Tabs.Screen
        name="learn"
        options={{ title: 'Learn' }}
      />
      <Tabs.Screen
        name="eat"
        options={{ title: 'Eat' }}
      />
      <Tabs.Screen
        name="coach"
        options={{ title: 'Coach' }}
      />
      <Tabs.Screen
        name="progress"
        options={{ title: 'Progress' }}
      />
    </Tabs>
  );
}
