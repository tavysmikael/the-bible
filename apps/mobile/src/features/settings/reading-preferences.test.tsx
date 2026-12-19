import '../../i18n';
import { useStore } from 'zustand';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { PreferencesProvider } from '../../providers/preferences-context';
import { ThemeProvider } from '../../design-system/theme-provider';
import { createPreferencesStore, type PreferencesStore } from '../../stores/preferences-store';
import { ReadingPreferences } from './reading-preferences';

function Preview({ store }: { store: PreferencesStore }) {
  const { preferences } = useStore(store);
  return (
    <PreferencesProvider store={store}>
      <ThemeProvider preferences={preferences}>
        <ReadingPreferences />
      </ThemeProvider>
    </PreferencesProvider>
  );
}
it('ajustes acessíveis mudam tema e tipografia na prévia e persistem', async () => {
  const setItem = jest.fn(() => Promise.resolve());
  const store = createPreferencesStore({ getItem: () => Promise.resolve(null), setItem });
  await store.getState().hydrate();
  await render(<Preview store={store} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Pergaminho' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Lora' }));
  await fireEvent.press(screen.getByLabelText('Aumentar tamanho da fonte'));
  await fireEvent.press(screen.getByLabelText('Aumentar entrelinha'));
  await waitFor(() =>
    expect(store.getState().preferences).toEqual({
      historyPaused: false,
      completionMs: 2000,
      margin: 24,
      theme: 'parchment',
      font: 'lora',
      fontSize: 21,
      lineHeight: 1.7,
    }),
  );
  expect(screen.getByText('Sua leitura, no seu ritmo')).toHaveStyle({
    fontFamily: 'Lora_600SemiBold',
    color: '#382a1b',
  });
  expect(screen.getByText('21 pontos')).toBeTruthy();
  expect(setItem).toHaveBeenCalled();
});
it('desabilita o controle no limite sem cortar a escala do sistema', async () => {
  const store = createPreferencesStore({
    getItem: () => Promise.resolve(null),
    setItem: () => Promise.resolve(),
  });
  await store.getState().hydrate();
  store.getState().update({ fontSize: 30 });
  await render(<Preview store={store} />);
  expect(screen.getByLabelText('Aumentar tamanho da fonte')).toBeDisabled();
  expect(screen.getByText('Sua leitura, no seu ritmo').props.allowFontScaling).toBe(true);
});
