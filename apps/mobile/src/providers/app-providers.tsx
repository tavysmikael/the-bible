import { UserdataGate } from '../db/userdata/gate';
import '../i18n';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { View, Text as NativeText, Pressable, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider, onlineManager } from '@tanstack/react-query';
import NetInfo from '@react-native-community/netinfo';
import { loadAsync } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { EBGaramond_400Regular } from '@expo-google-fonts/eb-garamond/400Regular';
import { EBGaramond_600SemiBold } from '@expo-google-fonts/eb-garamond/600SemiBold';
import { Lora_400Regular } from '@expo-google-fonts/lora/400Regular';
import { Lora_600SemiBold } from '@expo-google-fonts/lora/600SemiBold';
import { CrimsonPro_400Regular } from '@expo-google-fonts/crimson-pro/400Regular';
import { CrimsonPro_600SemiBold } from '@expo-google-fonts/crimson-pro/600SemiBold';
import { useStore } from 'zustand';
import { useTranslation } from 'react-i18next';
import { createPreferencesStore } from '../stores/preferences-store';
import { preferencesStorage } from '../storage/preferences-storage';
import { ThemeProvider } from '../design-system/theme-provider';
import { PreferencesProvider } from './preferences-context';
import { ConnectivityProvider, onlineStatus } from './connectivity';
import { withDeadline } from './boot';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);
const fonts = {
  EBGaramond_400Regular,
  EBGaramond_600SemiBold,
  Lora_400Regular,
  Lora_600SemiBold,
  CrimsonPro_400Regular,
  CrimsonPro_600SemiBold,
};
export function AppProviders({ children }: PropsWithChildren) {
  const { t } = useTranslation();
  const [store] = useState(() => createPreferencesStore(preferencesStorage));
  const { preferences } = useStore(store);
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30000 } } }),
  );
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'fallback'>('loading');
  useEffect(() => {
    let active = true;
    void withDeadline(Promise.all([loadAsync(fonts), store.getState().hydrate()])).then(
      () => {
        if (active) setStatus('ready');
      },
      () => {
        if (active) setStatus('error');
      },
    );
    return () => {
      active = false;
    };
  }, [attempt, store]);
  useEffect(() => {
    if (status !== 'loading') void SplashScreen.hideAsync().catch(() => undefined);
  }, [status]);
  useEffect(() => {
    onlineManager.setEventListener((setOnline) =>
      NetInfo.addEventListener((state) => {
        const online = onlineStatus(state);
        if (online !== undefined) setOnline(online);
      }),
    );
    return () => onlineManager.setEventListener(() => () => undefined);
  }, []);
  const ready = status === 'ready' || status === 'fallback';
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {ready ? (
          <PreferencesProvider store={store}>
            <ThemeProvider preferences={preferences} fontsAvailable={status === 'ready'}>
              <QueryClientProvider client={client}>
                <UserdataGate>
                  <ConnectivityProvider>{children}</ConnectivityProvider>
                </UserdataGate>
              </QueryClientProvider>
            </ThemeProvider>
          </PreferencesProvider>
        ) : (
          <SafeAreaView style={styles.boot}>
            <View style={styles.message}>
              <NativeText allowFontScaling accessibilityRole="header" style={styles.title}>
                {t('appName')}
              </NativeText>
              <NativeText allowFontScaling style={styles.body} accessibilityLiveRegion="polite">
                {t(status === 'error' ? 'loadingError' : 'loading')}
              </NativeText>
              {status === 'error' && (
                <>
                  <Pressable
                    accessibilityRole="button"
                    style={styles.button}
                    onPress={() => {
                      setStatus('loading');
                      setAttempt((value) => value + 1);
                    }}
                  >
                    <NativeText style={styles.label}>{t('retry')}</NativeText>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    style={styles.button}
                    onPress={() => {
                      // A leitura das preferências também tem prazo; a recuperação não bloqueia a navegação.
                      void withDeadline(store.getState().hydrate())
                        .catch(() => undefined)
                        .finally(() => setStatus('fallback'));
                    }}
                  >
                    <NativeText style={styles.label}>{t('useSystemFont')}</NativeText>
                  </Pressable>
                </>
              )}
            </View>
          </SafeAreaView>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
const styles = StyleSheet.create({
  boot: { flex: 1, backgroundColor: '#faf8f3', justifyContent: 'center', padding: 28 },
  message: { gap: 20 },
  title: { fontSize: 28, color: '#2b2620' },
  body: { fontSize: 18, color: '#6d6257', lineHeight: 28 },
  button: {
    minHeight: 48,
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#425d49',
    borderRadius: 8,
  },
  label: { color: '#ffffff', fontSize: 18, textAlign: 'center' },
});
