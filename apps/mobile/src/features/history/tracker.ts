import type { ReadingPoint } from './repository.ts';
type Sink = (point: ReadingPoint, visit: boolean, seconds: number, completed: boolean) => void;
export interface Scheduler {
  now: () => number;
  set: (callback: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clear: (timer: ReturnType<typeof setTimeout>) => void;
}
const system: Scheduler = { now: () => performance.now(), set: setTimeout, clear: clearTimeout };
export function createReadingTracker(
  save: Sink,
  completionMs = 2000,
  scheduler: Scheduler = system,
) {
  let current: ReadingPoint | null = null,
    entered = 0,
    last: number | null = null,
    paused = false,
    visit = false,
    completed = false;
  let debounce: ReturnType<typeof setTimeout> | undefined,
    completion: ReturnType<typeof setTimeout> | undefined;
  function cancel() {
    if (debounce !== undefined) scheduler.clear(debounce);
    if (completion !== undefined) scheduler.clear(completion);
    debounce = undefined;
    completion = undefined;
  }
  function flush() {
    if (!current || paused) return;
    const now = scheduler.now();
    const seconds = last === null ? 0 : Math.max(0, now - last) / 1000;
    save({ ...current }, visit, seconds, completed);
    visit = false;
    last = now;
  }
  function suspend() {
    cancel();
    flush();
    current = null;
    last = null;
  }
  function resume(point: ReadingPoint) {
    suspend();
    if (paused) return;
    current = { ...point };
    last = scheduler.now();
    visit = false;
    completed = false;
  }
  return {
    resume,
    open(point: ReadingPoint) {
      suspend();
      if (paused) return;
      current = { ...point };
      entered = scheduler.now();
      last = entered;
      visit = true;
      completed = false;
      flush();
    },
    visible(point: ReadingPoint, lastVerseVisible: boolean) {
      if (paused) return;
      if (!current || current.bookId !== point.bookId || current.chapter !== point.chapter) {
        suspend();
        current = { ...point };
        last = scheduler.now();
        visit = true;
        completed = false;
        flush();
      } else current = { ...point };
      if (debounce !== undefined) scheduler.clear(debounce);
      debounce = scheduler.set(flush, 800);
      if (!lastVerseVisible) {
        if (completion !== undefined) scheduler.clear(completion);
        completion = undefined;
      } else if (completion === undefined && !completed)
        completion = scheduler.set(() => {
          completed = true;
          completion = undefined;
          flush();
        }, completionMs);
    },
    flush,
    suspend,
    pause(value: boolean) {
      if (value === paused) return;
      if (value) {
        cancel();
        current = null;
        last = null;
      }
      paused = value;
    },
  };
}
