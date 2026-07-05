import { emit, state } from '../game/state/store';
import type { GameState } from '../game/state/types';

/**
 * Runs a player action against the live state and notifies React immediately.
 * Keeps UI intent handlers to a single readable call: act(buyUpgrade, id).
 */
export function act<A extends unknown[], R>(fn: (s: GameState, ...args: A) => R, ...args: A): R {
  const result = fn(state(), ...args);
  emit();
  return result;
}
