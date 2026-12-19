import type { HistoryRepository, ReadingPoint, HistoryEntry, Ribbon } from './repository.ts';
type Snapshot = { entries: HistoryEntry[]; ribbons: Ribbon[]; error: boolean };
export function createHistoryStore(repository: HistoryRepository) {
  let snapshot: Snapshot = { entries: [], ribbons: [], error: false };
  let paused = false;
  const listeners = new Set<() => void>();
  const jobs: { read: boolean; run: () => void }[] = [];
  const notify = () => {
    for (const listener of listeners) listener();
  };
  function drain() {
    try {
      while (jobs.length) {
        const job = jobs[0];
        if (!job) break;
        job.run();
        jobs.shift();
      }
      snapshot = { entries: repository.list(), ribbons: repository.ribbons(), error: false };
    } catch {
      snapshot = { ...snapshot, error: true };
    }
    notify();
  }
  function enqueue(run: () => void, read = false) {
    if (read && paused) return;
    jobs.push({ run, read });
    if (!snapshot.error) drain();
  }
  drain();
  return {
    subscribe(this: void, listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => snapshot,
    exportData: () => {
      if (snapshot.error || jobs.length) throw Error('UNSAVED_HISTORY');
      return repository.exportAll();
    },
    retry: drain,
    setPaused(value: boolean) {
      paused = value;
      if (value) {
        for (let i = jobs.length - 1; i >= 0; i--) if (jobs[i]?.read) jobs.splice(i, 1);
      }
    },
    record(point: ReadingPoint, visit: boolean, seconds: number, completed: boolean) {
      enqueue(() => repository.record(point, visit, seconds, completed), true);
    },
    pin(id: string, pinned: boolean) {
      enqueue(() => repository.pin(id, pinned));
    },
    remove(ids: string[]) {
      let token: ReturnType<HistoryRepository['remove']> = null;
      enqueue(() => {
        token = repository.remove(ids);
      });
      return () => {
        enqueue(() => {
          if (token) repository.restore(token);
        });
      };
    },
    ribbon(point: Parameters<HistoryRepository['ribbon']>[0]) {
      enqueue(() => repository.ribbon(point));
    },
  };
}
export type HistoryStore = ReturnType<typeof createHistoryStore>;
