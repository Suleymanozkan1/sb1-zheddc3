import { upgradeCost } from '../balance/progression';
import { type Difficulty, difficultyMod } from '../data/difficulty';
import { DISTRICT_MAP } from '../data/districts';
import { UPGRADE_MAP } from '../data/upgrades';
import { fx } from '../engine/emitter';
import type { GameState } from '../state/types';
import { spend } from './economy';

/**
 * Switch difficulty. Live multipliers take effect next tick; equipment is topped up to the new
 * tier's minimums (never removed) so choosing an easier mode immediately grants the extra
 * oven/table/prep. `upgrades` levels are left untouched — this only ensures a baseline.
 */
export function setDifficulty(s: GameState, id: Difficulty): boolean {
  if (s.settings.difficulty === id) return false;
  s.settings.difficulty = id;
  const mod = difficultyMod(id);
  while (s.restaurant.ovens.length < mod.startOvens) {
    s.restaurant.ovens.push({ id: s.restaurant.ovens.length, status: 'idle', orderId: null, bakeProgress: 0 });
  }
  while (s.restaurant.tables.length < mod.startTables) {
    s.restaurant.tables.push({ id: s.restaurant.tables.length, status: 'free', customerId: null });
  }
  if (s.restaurant.prepSlots < mod.startPrep) s.restaurant.prepSlots = mod.startPrep;
  fx.sfx('purchase');
  fx.toast(`Difficulty: ${mod.label}`, 'info', '🎚️');
  return true;
}

export function nextUpgradeCost(s: GameState, id: string): number {
  const def = UPGRADE_MAP[id];
  const level = s.upgrades[id] ?? 0;
  return upgradeCost(def.baseCost, level, def.costGrowth);
}

export function canBuyUpgrade(s: GameState, id: string): boolean {
  const def = UPGRADE_MAP[id];
  const level = s.upgrades[id] ?? 0;
  return def.unlockLevel <= s.wallet.level && level < def.maxLevel;
}

export function buyUpgrade(s: GameState, id: string): boolean {
  const def = UPGRADE_MAP[id];
  if (!canBuyUpgrade(s, id)) { fx.sfx('error'); return false; }
  const cost = nextUpgradeCost(s, id);
  if (!spend(s, cost)) return false;

  const level = (s.upgrades[id] ?? 0) + 1;
  s.upgrades[id] = level;

  // Structural effects.
  if (def.kind === 'oven') {
    s.restaurant.ovens.push({ id: s.restaurant.ovens.length, status: 'idle', orderId: null, bakeProgress: 0 });
  } else if (def.kind === 'tables') {
    s.restaurant.tables.push({ id: s.restaurant.tables.length, status: 'free', customerId: null });
  } else if (def.kind === 'prep') {
    s.restaurant.prepSlots += 1;
  }

  fx.sfx('purchase');
  fx.confetti(0.5);
  fx.toast(`${def.name} upgraded!`, 'good', def.emoji);
  return true;
}

export function toggleMenuRecipe(s: GameState, recipeId: string): boolean {
  if (!s.unlockedRecipes.includes(recipeId)) return false;
  if (s.menu.includes(recipeId)) {
    if (s.menu.length <= 1) { fx.toast('Keep at least one pizza on the menu!', 'bad'); return false; }
    s.menu = s.menu.filter((r) => r !== recipeId);
  } else {
    if (s.menu.length >= 8) { fx.toast('Menu is full (8 max).', 'bad'); return false; }
    s.menu.push(recipeId);
  }
  fx.sfx('click');
  return true;
}

export function canOpenDistrict(s: GameState, id: string): boolean {
  return s.unlockedDistricts.includes(id) && !s.ownedDistricts.includes(id);
}

export function openDistrict(s: GameState, id: string): boolean {
  if (!canOpenDistrict(s, id)) return false;
  const def = DISTRICT_MAP[id];
  if (s.wallet.gems < def.openCost.gems) { fx.toast('Not enough gems!', 'bad', '💎'); fx.sfx('error'); return false; }
  if (!spend(s, def.openCost.cash)) return false;
  s.wallet.gems -= def.openCost.gems;
  s.ownedDistricts.push(id);
  fx.sfx('levelUp');
  fx.confetti(2);
  fx.toast(`Opened ${def.name}! Empire expands 🌍`, 'good', def.emoji);
  return true;
}
