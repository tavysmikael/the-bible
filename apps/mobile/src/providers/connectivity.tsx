import { createContext, useContext, type PropsWithChildren } from 'react';
import { useNetInfo } from '@react-native-community/netinfo';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../design-system/theme-provider';
import { Text } from '../components/ui/text';

const Context = createContext(false);
export function isOffline(state: {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
}) {
  return state.isConnected === false || state.isInternetReachable === false;
}
export function onlineStatus(state: {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
}): boolean | undefined {
  if (isOffline(state)) return false;
  if (state.isConnected === true || state.isInternetReachable === true) return true;
  return undefined;
}
export function ConnectivityProvider({ children }: PropsWithChildren) {
  const state = useNetInfo();
  return <Context value={isOffline(state)}>{children}</Context>;
}
export function OfflineBanner() {
  const offline = useContext(Context);
  const { t } = useTranslation();
  const { colors } = useTheme();
  if (!offline) return null;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ paddingHorizontal: 20, paddingVertical: 8, backgroundColor: colors.surface }}
    >
      <Text variant="caption" style={{ color: colors.warning }}>
        {t('offline')}
      </Text>
    </View>
  );
}
