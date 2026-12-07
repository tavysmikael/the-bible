import '../i18n';
import { useNetInfo, NetInfoStateType } from '@react-native-community/netinfo';
import { render, screen } from '@testing-library/react-native';
import { ConnectivityProvider, OfflineBanner, isOffline, onlineStatus } from './connectivity';

jest.mock('@react-native-community/netinfo', () => ({
  NetInfoStateType: { none: 'none', unknown: 'unknown' },
  useNetInfo: jest.fn(),
}));
it('não confunde conectividade desconhecida com offline', () => {
  expect(isOffline({ isConnected: null, isInternetReachable: null })).toBe(false);
  expect(onlineStatus({ isConnected: null, isInternetReachable: null })).toBeUndefined();
  expect(onlineStatus({ isConnected: null, isInternetReachable: false })).toBe(false);
  expect(onlineStatus({ isConnected: null, isInternetReachable: true })).toBe(true);
  expect(isOffline({ isConnected: true, isInternetReachable: null })).toBe(false);
  expect(isOffline({ isConnected: false, isInternetReachable: null })).toBe(true);
  expect(isOffline({ isConnected: true, isInternetReachable: false })).toBe(true);
});
it('mostra aviso traduzido e o remove ao reconectar', async () => {
  jest.mocked(useNetInfo).mockReturnValue({
    type: NetInfoStateType.none,
    isConnected: false,
    isInternetReachable: false,
    details: null,
  });
  const view = await render(
    <ConnectivityProvider>
      <OfflineBanner />
    </ConnectivityProvider>,
  );
  expect(screen.getByText('Você está offline. Seus ajustes continuam disponíveis.')).toBeTruthy();
  jest.mocked(useNetInfo).mockReturnValue({
    type: NetInfoStateType.unknown,
    isConnected: null,
    isInternetReachable: null,
    details: null,
  });
  await view.rerender(
    <ConnectivityProvider>
      <OfflineBanner />
    </ConnectivityProvider>,
  );
  expect(screen.queryByText('Você está offline. Seus ajustes continuam disponíveis.')).toBeNull();
});
