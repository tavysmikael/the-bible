import '../../i18n';
import type { PropsWithChildren } from 'react';
import { renderRouter, screen, fireEvent, testRouter, waitFor } from 'expo-router/testing-library';
import RootLayout from '../../app/_layout';
import TabsLayout from '../../app/(tabs)/_layout';
import Bible from '../../app/(tabs)/bible';
import Cici from '../../app/(tabs)/cici';
import Study from '../../app/(tabs)/study';
import Settings from '../../app/settings';
import Credits from '../../app/credits';
import Login from '../../app/login';
import History from '../../app/history';
import Progress from '../../app/progress';
import Support from '../../app/support';
import { ComingSoon } from '../../features/coming-soon';

jest.mock('../../db/bible-provider', () => {
  const repository = { getBooks: () => Promise.resolve([]) };
  return {
    BibleProvider: ({ children }: PropsWithChildren) => children,
    useBible: () => repository,
  };
});

// O teste mantém os navegadores reais; somente o bootstrap de módulos nativos é isolado.
jest.mock('../../providers/app-providers', () => ({
  AppProviders: ({ children }: PropsWithChildren) => {
    const React = jest.requireActual<typeof import('react')>('react');
    const { PreferencesProvider } = jest.requireActual<
      typeof import('../../providers/preferences-context')
    >('../../providers/preferences-context');
    const { createPreferencesStore } = jest.requireActual<
      typeof import('../../stores/preferences-store')
    >('../../stores/preferences-store');
    const [store] = React.useState(() =>
      createPreferencesStore({
        getItem: () => Promise.resolve(null),
        setItem: () => Promise.resolve(),
      }),
    );
    React.useEffect(() => {
      void store.getState().hydrate();
    }, [store]);
    return <PreferencesProvider store={store}>{children}</PreferencesProvider>;
  },
}));

it('abre as quatro abas e os destinos do Drawer sem rotas quebradas', async () => {
  const result = await renderRouter({
    _layout: RootLayout,
    '(tabs)/_layout': TabsLayout,
    '(tabs)/index': () => <ComingSoon titleKey="home" descriptionKey="description" />,
    '(tabs)/bible': Bible,
    '(tabs)/cici': Cici,
    '(tabs)/study': Study,
    settings: Settings,
    credits: Credits,
    login: Login,
    history: History,
    progress: Progress,
    support: Support,
  });
  await fireEvent.press(screen.getByRole('tab', { name: 'Bíblia' }));
  expect(await screen.findByText('Sua Bíblia, sempre por perto')).toBeTruthy();
  await fireEvent.press(screen.getByRole('tab', { name: 'Cici' }));
  expect(await screen.findByText('Estudar também é fazer perguntas')).toBeTruthy();
  await fireEvent.press(screen.getByRole('tab', { name: 'Estudo' }));
  expect(await screen.findByText('Guarde o que toca você')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Abrir menu de navegação'));
  await fireEvent.press(await screen.findByRole('button', { name: 'Créditos e licença' }));
  await waitFor(() => expect(result.getPathname()).toBe('/credits'));
  expect(await screen.findByText('Diego Santos, Mario Sérgio e Marco Teles')).toBeTruthy();
  for (const path of [
    '/settings',
    '/support',
    '/history',
    '/progress',
    '/login',
    '/bible',
    '/cici',
    '/study',
    '/',
  ]) {
    await testRouter.navigate(path);
    expect(result.getPathname()).toBe(path);
  }
  await fireEvent.press(screen.getByLabelText('Abrir menu de navegação'));
  await fireEvent.press(await screen.findByRole('button', { name: 'Tema' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Pergaminho' }));
  expect(screen.getByRole('button', { name: 'Pergaminho', selected: true })).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Fechar painel'));
  await fireEvent.press(screen.getByLabelText('Fechar menu de navegação'));
  await fireEvent.press(screen.getByLabelText('Abrir menu de perfil'));
  await fireEvent.press(await screen.findByRole('button', { name: 'Entrar' }));
  await waitFor(() => expect(result.getPathname()).toBe('/login'));
});
