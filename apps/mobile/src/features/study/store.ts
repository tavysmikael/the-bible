import type { StudyRepository, StudyEntry, StudyPoint, Highlight } from './repository.ts';
export function createStudyStore(repository: StudyRepository) {
  let snapshot: { entries: StudyEntry[]; error: boolean } = { entries: [], error: false };
  const listeners = new Set<() => void>(),
    jobs: (() => void)[] = [];
  function drain() {
    try {
      while (jobs.length) {
        jobs[0]?.();
        jobs.shift();
      }
      snapshot = { entries: repository.list(), error: false };
    } catch {
      snapshot = { ...snapshot, error: true };
    }
    for (const listener of listeners) listener();
  }
  function enqueue(run: () => void) {
    jobs.push(run);
    if (!snapshot.error) drain();
  }
  drain();
  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => snapshot,
    retry: drain,
    toggleFavorite: (point: StudyPoint) => enqueue(() => repository.toggleFavorite(point)),
    highlight: (point: StudyPoint, color: Highlight | null) =>
      enqueue(() => repository.highlight(point, color)),
    note: (point: StudyPoint, text: string) => enqueue(() => repository.note(point, text)),
    exportEntries: () => {
      if (snapshot.error || jobs.length) throw Error('UNSAVED_STUDY');
      return repository.all();
    },
  };
}
export type StudyStore = ReturnType<typeof createStudyStore>;
