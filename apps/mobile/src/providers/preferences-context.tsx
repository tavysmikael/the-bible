import { createContext, useContext, type PropsWithChildren } from 'react';
import { useStore } from 'zustand';
import type { PreferencesStore } from '../stores/preferences-store';

const Context = createContext<PreferencesStore | null>(null);
export function PreferencesProvider({
  store,
  children,
}: PropsWithChildren<{ store: PreferencesStore }>) {
  return <Context value={store}>{children}</Context>;
}
export function usePreferences() {
  const store = useContext(Context);
  if (!store) throw new Error('PREFERENCES_PROVIDER_REQUIRED');
  return useStore(store);
}
