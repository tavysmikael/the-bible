import type { ReadingPoint } from './repository';
import { createReadingTracker, type Scheduler } from './tracker';
const point = {
  bookId: 43,
  bookName: 'João',
  bookSlug: 'joao',
  chapter: 3,
  verseCount: 36,
  lastVerse: 16,
};
const scheduler: Scheduler = {
  now: () => Date.now(),
  set: (callback, ms) => setTimeout(callback, ms),
  clear: (timer) => clearTimeout(timer),
};
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());
it('salva abertura e apenas a última posição após 800 ms, com visita única', () => {
  const save = jest.fn<void, [ReadingPoint, boolean, number, boolean]>();
  const tracker = createReadingTracker(save, 2000, scheduler);
  tracker.open(point);
  expect(save).toHaveBeenLastCalledWith(point, true, 0, false);
  tracker.visible({ ...point, lastVerse: 17 }, false);
  jest.advanceTimersByTime(400);
  tracker.visible({ ...point, lastVerse: 18 }, false);
  jest.advanceTimersByTime(799);
  expect(save).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(1);
  expect(save).toHaveBeenLastCalledWith({ ...point, lastVerse: 18 }, false, 1.2, false);
  tracker.suspend();
  const calls = save.mock.calls.length;
  jest.advanceTimersByTime(5000);
  expect(save).toHaveBeenCalledTimes(calls);
});
it('conclusão exige permanência contínua do último versículo', () => {
  const save = jest.fn<void, [ReadingPoint, boolean, number, boolean]>();
  const tracker = createReadingTracker(save, 2000, scheduler);
  tracker.open(point);
  tracker.visible({ ...point, lastVerse: 35 }, true);
  jest.advanceTimersByTime(1000);
  tracker.visible({ ...point, lastVerse: 34 }, false);
  jest.advanceTimersByTime(3000);
  expect(save.mock.calls.some((call) => call[3] === true)).toBe(false);
  tracker.visible({ ...point, lastVerse: 35 }, true);
  jest.advanceTimersByTime(2000);
  expect(save).toHaveBeenLastCalledWith({ ...point, lastVerse: 35 }, false, 1.2, true);
});
it('pausa cancela debounce e conclusão sem gravar leituras seguintes', () => {
  const save = jest.fn<void, [ReadingPoint, boolean, number, boolean]>();
  const tracker = createReadingTracker(save, 1000, scheduler);
  tracker.open(point);
  tracker.visible({ ...point, lastVerse: 36 }, true);
  tracker.pause(true);
  const calls = save.mock.calls.length;
  jest.advanceTimersByTime(5000);
  tracker.open(point);
  tracker.visible(point, true);
  tracker.flush();
  tracker.suspend();
  expect(save).toHaveBeenCalledTimes(calls);
  tracker.pause(false);
  tracker.open(point);
  expect(save).toHaveBeenCalledTimes(calls + 1);
});
it('salva posição e tempo antes de trocar de capítulo ou sair', () => {
  const save = jest.fn<void, [ReadingPoint, boolean, number, boolean]>();
  const tracker = createReadingTracker(save, 2000, scheduler);
  tracker.open(point);
  jest.advanceTimersByTime(300);
  tracker.visible({ ...point, lastVerse: 22 }, false);
  tracker.visible({ ...point, chapter: 4, lastVerse: 1 }, false);
  expect(save).toHaveBeenCalledWith({ ...point, lastVerse: 22 }, false, 0.3, false);
  expect(save).toHaveBeenLastCalledWith({ ...point, chapter: 4, lastVerse: 1 }, true, 0, false);
  tracker.suspend();
  const count = save.mock.calls.length;
  tracker.resume(point);
  expect(save).toHaveBeenCalledTimes(count);
  tracker.visible(point, false);
  jest.advanceTimersByTime(800);
  expect(save).toHaveBeenLastCalledWith(point, false, 0.8, false);
});
