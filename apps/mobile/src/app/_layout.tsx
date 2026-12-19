import { ReaderChromeProvider, useReaderChrome } from '../features/bible/chrome';
import '../i18n';
import { useEffect } from 'react';
import { Drawer } from 'expo-router/drawer';
import type { ErrorBoundaryProps } from 'expo-router';
import { ThemeProvider as NavigationThemeProvider } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme, useTypography } from '../design-system/theme-provider';
import { AppProviders } from '../providers/app-providers';
import { PanelsProvider } from '../components/navigation/panels';
import { AppHeader } from '../components/navigation/app-header';
import { AppDrawerContent } from '../components/navigation/drawer-content';
import { ErrorScreen } from '../components/ui/error-screen';

export const unstable_settings = { initialRouteName: '(tabs)' };

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaProvider>
      <ErrorScreen
        retry={() => {
          void retry();
        }}
      />
    </SafeAreaProvider>
  );
}
function Navigation() {
  const { t } = useTranslation();
  const { immersive } = useReaderChrome();
  const { colors, name } = useTheme();
  const typography = useTypography();
  const regular = { fontFamily: typography.regular ?? 'System', fontWeight: '400' as const };
  const bold = { fontFamily: typography.semibold ?? 'System', fontWeight: '400' as const };
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.bg).catch(() => undefined);
  }, [colors.bg]);
  return (
    <NavigationThemeProvider
      value={{
        dark: name === 'dark',
        colors: {
          primary: colors.accent,
          background: colors.bg,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          notification: colors.warning,
        },
        fonts: { regular, medium: bold, bold, heavy: bold },
      }}
    >
      <StatusBar hidden={immersive} style={name === 'dark' ? 'light' : 'dark'} />
      <PanelsProvider>
        <Drawer
          drawerContent={(props) => <AppDrawerContent {...props} />}
          screenOptions={{
            headerShown: !immersive,
            header: (props) => <AppHeader {...props} />,
            drawerStyle: { backgroundColor: colors.bg, width: '88%' },
            sceneStyle: { backgroundColor: colors.bg },
            drawerType: 'front',
            overlayColor: '#00000080',
          }}
        >
          <Drawer.Screen name="(tabs)" options={{ title: t('appName') }} />
          <Drawer.Screen name="settings" options={{ title: t('settings') }} />
          <Drawer.Screen name="credits" options={{ title: t('creditsTitle') }} />
          <Drawer.Screen name="support" options={{ title: t('support') }} />
          <Drawer.Screen name="login" options={{ title: t('login') }} />
          <Drawer.Screen name="history" options={{ title: t('history') }} />
          <Drawer.Screen name="progress" options={{ title: t('progress') }} />
        </Drawer>
      </PanelsProvider>
    </NavigationThemeProvider>
  );
}
export default function RootLayout() {
  return (
    <AppProviders>
      <ReaderChromeProvider>
        <Navigation />
      </ReaderChromeProvider>
    </AppProviders>
  );
}
