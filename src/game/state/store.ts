/**
 * Minimal typed pub/sub store — no external dependency. The simulation mutates the
 * single GameState in place; `emit()` notifies subscribers. React subscribes through
 * `useStore(selector)` which only re-renders when the selected slice changes.
 */

import type { GameState } from './types';

class Store {
  private state: GameState;
  private listeners = new Set<() => void>();

  constructor(initial: GameState) {
    this.state = initial;
  }

  getState(): GameState {
    return this.state;
  }

  /** Replace the whole state object (used on load/reset). */
  replace(next: GameState): void {
    this.state = next;
    this.emit();
  }

  emit(): void {
    this.listeners.forEach((l) => l());
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

// Instantiated in GameProvider so we can seed from a save. Exported as a singleton ref.
let _store: Store | null = null;

export function initStore(initial: GameState): Store {
  _store = new Store(initial);
  return _store;
}

export function getStore(): Store {
  if (!_store) throw new Error('Store not initialised');
  return _store;
}

/** Direct accessor used by systems/actions. */
export function state(): GameState {
  return getStore().getState();
}

export function emit(): void {
  getStore().emit();
}

export type { Store };
