import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from 'react';
import type { StudyRepository } from './repository';
import { createStudyStore, type StudyStore } from './store';
const Context = createContext<StudyStore | null>(null);
export function StudyProvider({
  repository,
  children,
}: PropsWithChildren<{ repository: StudyRepository }>) {
  const [store] = useState(() => createStudyStore(repository));
  return <Context value={store}>{children}</Context>;
}
const empty = { entries: [], error: false };
const noop = () => () => undefined;
const snapshot = () => empty;
export function useStudy() {
  const store = useContext(Context);
  const value = useSyncExternalStore(store?.subscribe ?? noop, store?.getSnapshot ?? snapshot);
  return { ...value, store };
}
