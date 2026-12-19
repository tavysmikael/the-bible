import { useDrawerStatus } from 'expo-router/drawer';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import type { ReadingPoint } from './repository';
import { useHistory } from './context';
import { useTheme } from '../../design-system/theme-provider';
import { createReadingTracker } from './tracker';
export function useReadingTracker() {
  const { store } = useHistory();
  const { preferences } = useTheme();
  const point = useRef<ReadingPoint | null>(null);
  const drawerOpen = useDrawerStatus() === 'open';
  const previousDrawer = useRef(drawerOpen);
  const drawer = useRef(drawerOpen),
    blocked = useRef(false);
  drawer.current = drawerOpen;
  const focused = useRef(true);
  const foreground = useRef(
    AppState.currentState !== 'background' && AppState.currentState !== 'inactive',
  );
  const wasPaused = useRef(preferences.historyPaused);
  const tracker = useMemo(
    () => createReadingTracker((...args) => store?.record(...args), preferences.completionMs),
    [store, preferences.completionMs],
  );
  const paused = preferences.historyPaused;
  useEffect(() => {
    store?.setPaused(paused);
    tracker.pause(paused);
    if (
      wasPaused.current &&
      !paused &&
      focused.current &&
      foreground.current &&
      !drawer.current &&
      !blocked.current &&
      point.current
    )
      tracker.resume(point.current);
    wasPaused.current = paused;
  }, [tracker, store, paused]);
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      if (point.current && foreground.current && !drawer.current && !blocked.current)
        tracker.resume(point.current);
      return () => {
        focused.current = false;
        tracker.suspend();
      };
    }, [tracker]),
  );
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      foreground.current = state === 'active';
      if (!foreground.current) tracker.suspend();
      else if (focused.current && !drawer.current && !blocked.current && point.current)
        tracker.resume(point.current);
    });
    return () => {
      subscription.remove();
      tracker.suspend();
    };
  }, [tracker]);
  useEffect(() => {
    if (drawerOpen) tracker.suspend();
    else if (
      previousDrawer.current &&
      focused.current &&
      foreground.current &&
      !blocked.current &&
      point.current
    )
      tracker.resume(point.current);
    previousDrawer.current = drawerOpen;
  }, [drawerOpen, tracker]);
  return {
    block(value: boolean) {
      if (blocked.current === value) return;
      blocked.current = value;
      if (value) tracker.suspend();
      else if (focused.current && foreground.current && !drawer.current && point.current)
        tracker.resume(point.current);
    },
    open(next: ReadingPoint) {
      point.current = next;
      if (focused.current && foreground.current && !drawer.current && !blocked.current)
        tracker.open(next);
    },
    visible(next: ReadingPoint, lastVisible: boolean) {
      point.current = next;
      if (focused.current && foreground.current && !drawer.current && !blocked.current)
        tracker.visible(next, lastVisible);
    },
    suspend() {
      point.current = null;
      tracker.suspend();
    },
  };
}
