jest.mock('expo-router/drawer', () => ({ useDrawerStatus: () => 'closed' }));
import { type EffectCallback } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';
import { useReadingTracker } from './use-reading-tracker';
const mockStore = { record: jest.fn(), setPaused: jest.fn() };
let mockBlur: (() => void) | undefined;
jest.mock('./context', () => ({ useHistory: () => ({ store: mockStore }) }));
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: EffectCallback) => {
    const React = jest.requireActual<typeof import('react')>('react');
    React.useEffect(() => {
      const cleanup = effect();
      mockBlur = typeof cleanup === 'function' ? cleanup : undefined;
      return cleanup;
    }, [effect]);
  },
}));
it('salva ao sair e não retoma uma aba desfocada quando o app volta ao primeiro plano', async () => {
  let change: ((state: AppStateStatus) => void) | undefined;
  const spy = jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    change = listener;
    return { remove: jest.fn() };
  });
  try {
    const { result } = await renderHook(() => useReadingTracker());
    const point = {
      bookId: 43,
      bookName: 'João',
      bookSlug: 'joao',
      chapter: 3,
      verseCount: 36,
      lastVerse: 16,
    };
    await act(() => result.current.open(point));
    expect(mockStore.record).toHaveBeenCalledWith(point, true, 0, false);
    await act(() => mockBlur?.());
    const count = mockStore.record.mock.calls.length;
    await act(() => change?.('background'));
    await act(() => change?.('active'));
    expect(mockStore.record).toHaveBeenCalledTimes(count);
  } finally {
    spy.mockRestore();
  }
});
