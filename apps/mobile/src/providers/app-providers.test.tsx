import type { PropsWithChildren } from 'react';
jest.mock('../db/userdata/gate', () => ({
  UserdataGate: ({ children }: PropsWithChildren) => children,
}));
import '../i18n';
import { loadAsync } from 'expo-font';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { AppProviders } from './app-providers';
import { Text } from '../components/ui/text';

jest.mock('expo-font', () => ({ loadAsync: jest.fn() }));
jest.mock('../storage/preferences-storage', () => ({
  preferencesStorage: { getItem: () => Promise.resolve(null), setItem: () => Promise.resolve() },
}));
jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: { addEventListener: () => () => undefined },
  useNetInfo: () => ({ isConnected: true, isInternetReachable: true }),
}));
it('libera a interface após fontes locais e preferências prontas', async () => {
  jest.mocked(loadAsync).mockResolvedValue();
  await render(
    <AppProviders>
      <Text>Conteúdo de teste</Text>
    </AppProviders>,
  );
  expect(await screen.findByText('Conteúdo de teste')).toHaveStyle({
    fontFamily: 'EBGaramond_400Regular',
  });
});
it('oferece recuperação quando fontes falham e permite nova tentativa', async () => {
  jest.mocked(loadAsync).mockRejectedValueOnce(new Error('font failed')).mockResolvedValue();
  await render(
    <AppProviders>
      <Text>Conteúdo de teste</Text>
    </AppProviders>,
  );
  await fireEvent.press(await screen.findByRole('button', { name: 'Tentar novamente' }));
  expect(await screen.findByText('Conteúdo de teste')).toHaveStyle({
    fontFamily: 'EBGaramond_400Regular',
  });
});
it('permite continuar com fonte do sistema sem prender na splash', async () => {
  jest.mocked(loadAsync).mockRejectedValue(new Error('font failed'));
  await render(
    <AppProviders>
      <Text>Conteúdo de teste</Text>
    </AppProviders>,
  );
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Continuar com a fonte do sistema' }),
  );
  expect(await screen.findByText('Conteúdo de teste')).not.toHaveStyle({
    fontFamily: 'EBGaramond_400Regular',
  });
});
