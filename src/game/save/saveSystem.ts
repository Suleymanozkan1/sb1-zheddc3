import { createInitialState } from '../state/initialState';
import type { GameState } from '../state/types';

const SAVE_KEY = 'pizza-empire-tycoon:v1';
export const SAVE_VERSION = 1;

/** Fills in any keys missing from an older/partial save with fresh defaults. */
function mergeDefaults(loaded: Partial<GameState>): GameState {
  const base = createInitialState();
  const merged = { ...base, ...loaded } as GameState;
  // Guard nested structures that must exist for the sim not to crash.
  merged.settings = { ...base.settings, ...(loaded.settings ?? {}) };
  merged.time = { ...base.time, ...(loaded.time ?? {}) };
  merged.wallet = { ...base.wallet, ...(loaded.wallet ?? {}) };
  merged.stats = { ...base.stats, ...(loaded.stats ?? {}) };
  merged.reputation = { ...base.reputation, ...(loaded.reputation ?? {}) };
  merged.restaurant = { ...base.restaurant, ...(loaded.restaurant ?? {}) };
  merged.events = { ...base.events, ...(loaded.events ?? {}) };
  merged.finance = { ...base.finance, ...(loaded.finance ?? {}) };
  merged.inventory = { ...base.inventory, ...(loaded.inventory ?? {}) };
  return merged;
}

export function saveGame(s: GameState): void {
  try {
    s.meta.lastSaved = Date.now();
    s.meta.lastRealTime = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch {
    // storage full / unavailable — fail silently, game keeps running in-memory
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.wallet) return null;
    // (future migrations keyed on parsed.version would run here)
    const state = mergeDefaults(parsed);
    state.version = SAVE_VERSION;
    return state;
  } catch {
    return null; // corrupt save — start fresh rather than crash
  }
}

export function hasSave(): boolean {
  return !!localStorage.getItem(SAVE_KEY);
}

export function resetGame(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}
