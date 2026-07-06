import { useEffect, useReducer, useRef } from 'react';
import { getStore } from '../game/state/store';
import type { GameState } from '../game/state/types';

/**
 * Subscribe a component to a slice of game state. Re-renders only when the selected
 * value changes (per the equality fn), keeping the 60fps sim from thrashing React.
 */
export function useStore<S>(
  selector: (s: GameState) => S,
  equals: (a: S, b: S) => boolean = Object.is,
): S {
  const store = getStore();
  const [, force] = useReducer((c: number) => c + 1, 0);
  const selectorRef = useRef(selector);
  selectorRef.current = selector;

  const value = selector(store.getState());
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    return store.subscribe(() => {
      const next = selectorRef.current(store.getState());
      if (!equals(valueRef.current, next)) {
        valueRef.current = next;
        force();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store]);

  return value;
}

/**
 * Re-renders the calling component on every store emit (~15fps). Use for the live
 * restaurant floor where entities mutate in place and need continuous refresh.
 */
export function useTick(): number {
  return useStore((s) => s.time.gameSeconds);
}

/** Shallow array equality helper for selectors returning tuples/arrays. */
export function shallowArray<T>(a: readonly T[], b: readonly T[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
