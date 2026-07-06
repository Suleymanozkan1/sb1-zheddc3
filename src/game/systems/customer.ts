import { BALANCE } from '../balance/constants';
import { clamp } from '../balance/progression';
import { CUSTOMER_MAP } from '../data/customerTypes';
import { difficultyMod } from '../data/difficulty';
import { DISTRICT_MAP } from '../data/districts';
import { recipe, RECIPE_MAP } from '../data/recipes';
import { phaseTraffic } from '../engine/clock';
import { fx } from '../engine/emitter';
import { chance, makeCustomer, makeOrder, rollCustomerType } from '../factory';
import type { Customer, GameState } from '../state/types';
import { addCash, addXp } from './economy';
import { aggregateBuffs } from './events';
import { hasIngredients } from './inventory';
import { popularityMultiplier, recordServed, recordWalkout } from './reputation';
import { bestSpeed, hasStaff, managerBoost } from './staff';

/** Product of owned-district global bonuses. */
function districtBonus(s: GameState): { spawnMul: number; tipMul: number } {
  let spawnMul = 1;
  let tipMul = 1;
  for (const id of s.ownedDistricts) {
    const b = DISTRICT_MAP[id]?.bonus;
    if (b?.spawnMul) spawnMul *= b.spawnMul;
    if (b?.tipMul) tipMul *= b.tipMul;
  }
  return { spawnMul, tipMul };
}

/** Pick a recipe this customer wants: prefers favorite tiers among cookable menu items. */
function chooseRecipe(s: GameState, typeId: string): string | null {
  const def = CUSTOMER_MAP[typeId];
  const cookable = s.menu.filter((id) => hasIngredients(s, RECIPE_MAP[id]));
  const pool = cookable.length ? cookable : s.menu;
  if (pool.length === 0) return null;
  const favs = pool.filter((id) => def.favoriteTiers?.includes(RECIPE_MAP[id].tier));
  const chosen = (favs.length && chance(0.7) ? favs : pool);
  return chosen[Math.floor(Math.random() * chosen.length)];
}

export function spawnInterval(s: GameState): number {
  const buffs = aggregateBuffs(s);
  const dist = districtBonus(s);
  const mod = difficultyMod(s.settings.difficulty);
  const traffic = phaseTraffic(s.time.phase) * popularityMultiplier(s) * buffs.spawnMul * dist.spawnMul;
  const interval = (BALANCE.baseSpawnIntervalSec * mod.spawnIntervalMul) / Math.max(0.15, traffic);
  return clamp(interval, BALANCE.minSpawnIntervalSec, 30);
}

export function tickSpawns(s: GameState, dt: number): void {
  if (!s.time.isOpen) return;
  s._spawnTimer -= dt;
  if (s._spawnTimer > 0) return;
  s._spawnTimer = spawnInterval(s);

  if (s.queue.length >= BALANCE.queueMax) return;
  const type = rollCustomerType(s.reputation.stars);
  const recipeId = chooseRecipe(s, type.id);
  if (!recipeId) return;
  const price = recipe(recipeId).price;
  const c = makeCustomer(type.id, recipeId, price);
  c.patienceMax *= difficultyMod(s.settings.difficulty).patienceMul;
  s.queue.push(c);
  fx.sfx('seat', 0.4);
}

/** Player/waiter action: seat a queued customer at the first free table. */
export function seatCustomer(s: GameState, customerId: string): boolean {
  const idx = s.queue.findIndex((c) => c.id === customerId);
  if (idx < 0) return false;
  const table = s.restaurant.tables.find((t) => t.status === 'free');
  if (!table) { fx.toast('No free tables!', 'bad', '🪑'); return false; }
  const [c] = s.queue.splice(idx, 1);
  c.stage = 'seated';
  c.tableId = table.id;
  c.timer = 0;
  table.status = 'seated';
  table.customerId = c.id;
  s.customers.push(c);
  fx.sfx('seat');
  return true;
}

/** Player action: clean a dirty table. */
export function cleanTable(s: GameState, tableId: number): boolean {
  const t = s.restaurant.tables.find((t) => t.id === tableId);
  if (!t || t.status !== 'dirty') return false;
  t.status = 'free';
  t.customerId = null;
  fx.sfx('clean');
  fx.float('✨', 'cash');
  return true;
}

function removeCustomer(s: GameState, c: Customer): void {
  s.customers = s.customers.filter((x) => x.id !== c.id);
}

function completePayment(s: GameState, c: Customer): void {
  const r = recipe(c.recipeId!);
  const def = CUSTOMER_MAP[c.typeId];
  const quality = c.servedQuality ?? 0.7;
  const bill = r.price;
  const registerBonus = 1 + (s.upgrades['register'] ?? 0) * 0.1;
  const tipMul = aggregateBuffs(s).tipMul * districtBonus(s).tipMul * registerBonus * difficultyMod(s.settings.difficulty).tipMul;
  const tip = bill * BALANCE.tipMaxFrac * def.tipTendency * quality * tipMul * (c.vip ? 1.5 : 1);

  addCash(s, bill);
  addCash(s, tip);
  s.stats.customersServed += 1;
  addXp(s, BALANCE.xpPerCustomer + (quality >= BALANCE.quality.perfect ? BALANCE.xpPerfectBonus : 0));

  recordServed(s, c, quality);

  // Free the table (now dirty).
  const table = s.restaurant.tables.find((t) => t.id === c.tableId);
  if (table) { table.status = 'dirty'; table.customerId = null; }
  removeCustomer(s, c);

  fx.sfx('cash');
  fx.float(`+$${Math.round(bill + tip)}`, 'cash');
  if (tip > bill * 0.15) fx.sfx('tip', 0.5);
  if (chance(def.returnChance)) s.reputation.trending += 0.1;
}

export function tickCustomers(s: GameState, dt: number): void {
  const mod = difficultyMod(s.settings.difficulty);
  const waiterSpeed = (hasStaff(s, 'waiter') ? bestSpeed(s, 'waiter', 1) : 1) * mod.serviceSpeedMul;
  const paySpeed = (hasStaff(s, 'cashier') ? bestSpeed(s, 'cashier', 1) : 0.6) * managerBoost(s) * mod.serviceSpeedMul;

  // Auto-seat with a waiter on staff.
  if (hasStaff(s, 'waiter')) {
    let freeTables = s.restaurant.tables.filter((t) => t.status === 'free').length;
    while (freeTables > 0 && s.queue.length > 0) {
      if (seatCustomer(s, s.queue[0].id)) freeTables -= 1;
      else break;
    }
  }

  // Queue patience.
  for (const c of [...s.queue]) {
    c.patience -= dt / c.patienceMax;
    if (c.patience <= 0) {
      s.queue = s.queue.filter((x) => x.id !== c.id);
      recordWalkout(s, c);
    }
  }

  for (const c of [...s.customers]) {
    switch (c.stage) {
      case 'seated': {
        c.patience -= dt / c.patienceMax;
        c.timer += dt * waiterSpeed;
        if (c.timer >= BALANCE.seatDecisionSec) {
          c.stage = 'ordered';
          c.timer = 0;
          s.orders.push(makeOrder(c.id, c.recipeId!));
          fx.sfx('order', 0.6);
        } else if (c.patience <= 0) {
          walkoutSeated(s, c);
        }
        break;
      }
      case 'ordered': {
        c.patience -= dt / c.patienceMax;
        if (c.patience <= 0) walkoutSeated(s, c);
        break;
      }
      case 'served': {
        // just delivered — begin eating
        c.stage = 'eating';
        c.timer = 0;
        break;
      }
      case 'eating': {
        c.timer += dt;
        const eatTime = BALANCE.eatDurationSec * CUSTOMER_MAP[c.typeId].eatMul;
        if (c.timer >= eatTime) { c.stage = 'paying'; c.timer = 0; }
        break;
      }
      case 'paying': {
        c.timer += dt * paySpeed;
        if (c.timer >= 1.2) completePayment(s, c);
        break;
      }
    }
  }
}

function walkoutSeated(s: GameState, c: Customer): void {
  const table = s.restaurant.tables.find((t) => t.id === c.tableId);
  if (table) { table.status = 'dirty'; table.customerId = null; }
  // cancel any pending order
  s.orders = s.orders.filter((o) => o.customerId !== c.id || o.stage === 'baking' || o.stage === 'ready');
  s.customers = s.customers.filter((x) => x.id !== c.id);
  recordWalkout(s, c);
}
