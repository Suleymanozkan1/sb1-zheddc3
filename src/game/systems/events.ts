import { difficultyMod } from '../data/difficulty';
import { EVENTS, EVENT_MAP, type EventChoice } from '../data/events';
import { fx } from '../engine/emitter';
import { pickWeighted, rand } from '../factory';
import type { GameState } from '../state/types';
import { addCash, addGems } from './economy';

/** A choice's cash cost after the current difficulty discount (rounded). */
export function effectiveEventCost(s: GameState, cost: number | undefined): number {
  if (!cost) return 0;
  return Math.round(cost * difficultyMod(s.settings.difficulty).eventCostMul);
}

export interface BuffTotals { spawnMul: number; tipMul: number; qualityMul: number }

/** Product of all active event buffs. */
export function aggregateBuffs(s: GameState): BuffTotals {
  const t: BuffTotals = { spawnMul: 1, tipMul: 1, qualityMul: 1 };
  for (const e of s.events.active) {
    t.spawnMul *= e.spawnMul;
    t.tipMul *= e.tipMul;
    t.qualityMul *= e.qualityMul;
  }
  return t;
}

/** Advances active buffs and schedules the next random event. */
export function tickEvents(s: GameState, dt: number): void {
  for (const e of s.events.active) e.remaining -= dt;
  s.events.active = s.events.active.filter((e) => e.remaining > 0);

  if (s.events.pending) return; // wait for the player to resolve the open one

  s.events.nextRandomAt -= dt;
  if (s.events.nextRandomAt <= 0) {
    s.events.nextRandomAt = rand(35, 70); // schedule the next one
    const eligible = EVENTS.filter((e) => (e.minStars ?? 0) <= s.reputation.stars);
    const chosen = pickWeighted(eligible);
    s.events.pending = chosen.id;
    fx.sfx('unlock');
  }
}

/** Applies a player's chosen response to the pending event. */
export function resolveEvent(s: GameState, eventId: string, choiceIndex: number): void {
  const def = EVENT_MAP[eventId];
  if (!def) { s.events.pending = null; return; }
  const choice: EventChoice = def.choices[choiceIndex];
  if (!choice) { s.events.pending = null; return; }

  const cost = effectiveEventCost(s, choice.cost);
  if (cost > 0) {
    if (s.wallet.cash < cost) {
      fx.toast('Not enough cash for that.', 'bad', '💸');
      return; // let them pick another option
    }
    s.wallet.cash -= cost;
    s.finance.todayExpenses += cost;
  }

  const eff = choice.effect;
  if (eff.cash) addCash(s, eff.cash, false);
  if (eff.gems) addGems(s, eff.gems);
  if (eff.rep) { s.reputation.rolling = Math.min(5, Math.max(0, s.reputation.rolling + eff.rep * 0.05)); s.reputation.trending += eff.rep * 0.2; }
  if (eff.repairOven) {
    const broken = s.restaurant.ovens.find((o) => o.status === 'broken');
    if (broken) broken.status = 'idle';
  }
  if (eff.buff) {
    s.events.active.push({
      id: eventId,
      remaining: eff.buff.durationSec,
      spawnMul: eff.buff.spawnMul ?? 1,
      tipMul: eff.buff.tipMul ?? 1,
      qualityMul: eff.buff.qualityMul ?? 1,
    });
  }

  fx.sfx(choice.tone === 'bad' ? 'error' : 'purchase');
  fx.toast(def.title + ' resolved', choice.tone === 'bad' ? 'bad' : 'good', def.emoji);
  s.events.pending = null;
}

/** Occasionally break an idle oven to create pressure (called at day rollover). */
export function maybeBreakOven(s: GameState): void {
  if (Math.random() < 0.12 && s.restaurant.ovens.length > 1) {
    const idle = s.restaurant.ovens.find((o) => o.status === 'idle');
    if (idle) {
      idle.status = 'broken';
      fx.toast('An oven broke down overnight!', 'bad', '🧯');
    }
  }
}
