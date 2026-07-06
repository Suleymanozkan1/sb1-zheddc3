import { BALANCE } from '../balance/constants';
import { clamp } from '../balance/progression';
import { INGREDIENT_MAP, INGREDIENTS } from '../data/ingredients';
import type { RecipeDef } from '../data/recipes';
import { fx } from '../engine/emitter';
import type { GameState } from '../state/types';
import { chargeExpense, spend } from './economy';

export function hasIngredients(s: GameState, recipe: RecipeDef): boolean {
  return recipe.ingredients.every((ing) => (s.inventory[ing.id]?.qty ?? 0) >= ing.qty);
}

/** Weighted average freshness of a recipe's required ingredients (0..1). */
export function recipeFreshness(s: GameState, recipe: RecipeDef): number {
  let total = 0;
  let count = 0;
  for (const ing of recipe.ingredients) {
    const item = s.inventory[ing.id];
    total += (item?.freshness ?? 0) * ing.qty;
    count += ing.qty;
  }
  return count ? total / count : 0;
}

/** Consumes a recipe's ingredients. Returns the freshness snapshot used for quality. */
export function consumeIngredients(s: GameState, recipe: RecipeDef): number {
  const fresh = recipeFreshness(s, recipe);
  for (const ing of recipe.ingredients) {
    const item = s.inventory[ing.id];
    if (item) item.qty = Math.max(0, item.qty - ing.qty);
  }
  return fresh;
}

function fridgeSpoilageMul(s: GameState): number {
  const lvl = s.upgrades['fridge'] ?? 0;
  return Math.max(0.25, 1 - lvl * 0.15);
}

/** Applies overnight spoilage to all stock. */
export function applySpoilage(s: GameState, days = 1): void {
  const mul = fridgeSpoilageMul(s);
  for (const id of Object.keys(s.inventory)) {
    const item = s.inventory[id];
    if (item.qty <= 0) { item.freshness = 1; continue; }
    item.freshness = clamp(item.freshness - BALANCE.spoilagePerDay * mul * days);
  }
}

/** Nudges market prices around each ingredient's base price (called at day rollover). */
export function fluctuateMarket(s: GameState): void {
  for (const def of INGREDIENTS) {
    const item = s.inventory[def.id];
    const swing = (Math.random() - 0.5) * 2 * BALANCE.marketVolatility;
    item.marketPrice = Math.max(0.2, def.basePrice * (1 + swing));
  }
}

export function bulkDiscount(qty: number): number {
  return Math.min(0.3, BALANCE.bulkDiscountStep * Math.floor(qty / 10));
}

export function restockCost(s: GameState, id: string, qty: number): number {
  const item = s.inventory[id];
  const unit = item.marketPrice * (1 - bulkDiscount(qty));
  return Math.round(unit * qty);
}

/** Buys `qty` of an ingredient, respecting storage cap; blends freshness back to fresh. */
export function restock(s: GameState, id: string, qty: number): boolean {
  const def = INGREDIENT_MAP[id];
  const item = s.inventory[id];
  const room = def.storageMax - item.qty;
  const buy = Math.min(qty, room);
  if (buy <= 0) {
    fx.toast('Storage full!', 'bad', '📦');
    fx.sfx('error');
    return false;
  }
  const cost = restockCost(s, id, buy);
  if (!spend(s, cost)) return false;
  chargeExpense(s, cost);
  // blend freshness toward 1 for the incoming units
  const existing = item.qty * item.freshness;
  item.qty += buy;
  item.freshness = clamp((existing + buy * BALANCE.restockFreshness) / item.qty);
  fx.sfx('purchase');
  fx.float(`+${buy} ${def.emoji}`, 'cash');
  return true;
}
