import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from 'react';
import type { HistoryRepository } from './repository';
import { createHistoryStore, type HistoryStore } from './store';
const Context = createContext<HistoryStore | null>(null);
export function HistoryProvider({
  repository,
  children,
}: PropsWithChildren<{ repository: HistoryRepository }>) {
  const [store] = useState(() => createHistoryStore(repository));
  return <Context value={store}>{children}</Context>;
}
const empty = { entries: [], ribbons: [], error: false };
const subscribe = () => () => undefined;
const emptySnapshot = () => empty;
export function useHistory() {
  const store = useContext(Context);
  const snapshot = useSyncExternalStore(
    store?.subscribe ?? subscribe,
    store?.getSnapshot ?? emptySnapshot,
  );
  return { ...snapshot, store };
}
