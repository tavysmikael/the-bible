import { Tabs } from 'expo-router';
import { AppTabBar } from '../../components/navigation/tab-bar';
import { useTheme } from '../../design-system/theme-provider';
export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="bible" />
      <Tabs.Screen name="cici" />
      <Tabs.Screen name="study" />
    </Tabs>
  );
}
