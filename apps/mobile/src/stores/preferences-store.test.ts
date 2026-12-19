import {
  createPreferencesStore,
  decodePreferences,
  defaultPreferences,
  type PreferencesStorage,
} from './preferences-store';

function memory(initial: string | null = null) {
  let value = initial;
  return {
    getItem: jest.fn(() => Promise.resolve(value)),
    setItem: jest.fn((_key: string, next: string) => {
      value = next;
      return Promise.resolve();
    }),
  } satisfies PreferencesStorage;
}
it('hidrata antes de aceitar ajustes e restaura preferências após recriar a store', async () => {
  const storage = memory();
  const first = createPreferencesStore(storage);
  first.getState().update({ theme: 'dark' });
  expect(first.getState().preferences.theme).toBe('system');
  await first.getState().hydrate();
  first
    .getState()
    .update({ margin: 24, theme: 'parchment', font: 'crimson', fontSize: 26, lineHeight: 1.8 });
  await first.getState().retrySave();
  const next = createPreferencesStore(storage);
  await next.getState().hydrate();
  expect(next.getState().preferences).toEqual({
    historyPaused: false,
    completionMs: 2000,
    margin: 24,
    theme: 'parchment',
    font: 'crimson',
    fontSize: 26,
    lineHeight: 1.8,
  });
});
it.each([
  'invalid json',
  JSON.stringify({ version: 1, preferences: { ...defaultPreferences, fontSize: 99 } }),
  JSON.stringify({ version: 8, preferences: defaultPreferences }),
])('preserva dados inválidos no disco e oferece recuperação: %s', async (raw) => {
  const storage = memory(raw);
  const store = createPreferencesStore(storage);
  await store.getState().hydrate();
  expect(store.getState().preferences).toEqual(defaultPreferences);
  expect(store.getState().hydrated).toBe(true);
  expect(store.getState().storageError).toBe(true);
  expect(storage.setItem).not.toHaveBeenCalled();
});
it('migra envelope anterior com novos campos padrão', () => {
  expect(decodePreferences(JSON.stringify({ version: 0, preferences: { theme: 'dark' } }))).toEqual(
    { ...defaultPreferences, theme: 'dark' },
  );
});
it('recupera falha de gravação e recusa valores fora dos limites', async () => {
  const storage = memory();
  storage.setItem.mockRejectedValueOnce(new Error('disk unavailable'));
  const store = createPreferencesStore(storage);
  await store.getState().hydrate();
  store.getState().update({ fontSize: 31 });
  expect(store.getState().preferences.fontSize).toBe(20);
  await store.getState().retrySave();
  expect(store.getState().storageError).toBe(true);
  await store.getState().retrySave();
  expect(store.getState().storageError).toBe(false);
});
it('serializa gravações para impedir que a escrita antiga sobrescreva a nova', async () => {
  let release: (() => void) | undefined;
  const values: string[] = [];
  let first = true;
  const storage: PreferencesStorage = {
    getItem: () => Promise.resolve(null),
    async setItem(_key, value) {
      if (first) {
        first = false;
        await new Promise<void>((resolve) => {
          release = resolve;
        });
      }
      values.push(value);
    },
  };
  const store = createPreferencesStore(storage);
  await store.getState().hydrate();
  store.getState().update({ fontSize: 21 });
  store.getState().update({ fontSize: 22 });
  const done = store.getState().retrySave();
  await Promise.resolve();
  expect(values).toHaveLength(0);
  release?.();
  await done;
  expect(decodePreferences(values[values.length - 1] ?? null).fontSize).toBe(22);
});
