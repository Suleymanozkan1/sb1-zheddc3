import { BALANCE } from '../balance/constants';
import { clamp } from '../balance/progression';
import { difficultyMod } from '../data/difficulty';
import { recipe } from '../data/recipes';
import { fx } from '../engine/emitter';
import { chance } from '../factory';
import type { GameState, Order } from '../state/types';
import { addXp } from './economy';
import { aggregateBuffs } from './events';
import { consumeIngredients, hasIngredients } from './inventory';
import { bestChefSkill, bestSpeed, hasStaff } from './staff';

function ovenQuality(s: GameState): number {
  return 0.5 + (s.upgrades['oven'] ?? 0) * 0.06;
}

function prepTime(s: GameState, order: Order, speed: number): number {
  const r = recipe(order.recipeId);
  const upg = 1 - (s.upgrades['prep'] ?? 0) * 0.08;
  return (BALANCE.basePrepSec * r.prepMul * upg) / Math.max(0.4, speed);
}

function bakeTime(order: Order): number {
  return BALANCE.baseBakeSec * recipe(order.recipeId).bakeMul;
}

/** Classifies a final quality value into a grade for feedback. */
export function qualityGrade(q: number): 'undercooked' | 'ok' | 'good' | 'perfect' | 'golden' {
  const t = BALANCE.quality;
  if (q >= t.golden) return 'golden';
  if (q >= t.perfect) return 'perfect';
  if (q >= t.good) return 'good';
  if (q >= t.ok) return 'ok';
  return 'undercooked';
}

/** Delivers a ready pizza to its customer (auto by chef, or via player tap). */
export function serveOrder(s: GameState, orderId: string): boolean {
  const order = s.orders.find((o) => o.id === orderId);
  if (!order || order.stage !== 'ready') return false;
  const customer = s.customers.find((c) => c.id === order.customerId && c.stage === 'ordered');

  // Temperature decay: quality falls once past the perfect-hold window.
  const over = Math.max(0, order.readyTimer - BALANCE.perfectHoldSec);
  const finalQ = clamp(order.quality - over * BALANCE.tempDecayPerSec);

  s.orders = s.orders.filter((o) => o.id !== orderId);
  s.stats.pizzasMade += 1;

  if (!customer) { // customer already left — wasted pizza
    fx.float('🗑️', 'bad');
    return true;
  }

  customer.servedQuality = finalQ;
  customer.stage = 'served';

  const grade = qualityGrade(finalQ);
  fx.sfx('cut', 0.5);
  fx.sfx('serve', 0.7);
  if (grade === 'golden') {
    s.stats.goldenPizzas += 1;
    addXp(s, BALANCE.xpGoldenBonus);
    fx.sfx('golden');
    fx.confetti(2);
    fx.float('GOLDEN! ✨', 'golden');
  } else if (grade === 'perfect') {
    s.stats.perfectPizzas += 1;
    fx.sfx('perfect');
    fx.float('PERFECT!', 'perfect');
  }
  return true;
}

export function tickKitchen(s: GameState, dt: number): void {
  const mod = difficultyMod(s.settings.difficulty);
  const chefSpeed = (hasStaff(s, 'chef') ? bestSpeed(s, 'chef', 1) : 0.7) * mod.serviceSpeedMul;
  const chefSkill = bestChefSkill(s);
  const autoServe = hasStaff(s, 'chef');
  const qMul = aggregateBuffs(s).qualityMul;

  // 1) Start prepping pending orders while prep slots are free & ingredients exist.
  const prepping = s.orders.filter((o) => o.stage === 'prepping').length;
  let freeSlots = s.restaurant.prepSlots - prepping;
  for (const order of s.orders) {
    if (freeSlots <= 0) break;
    if (order.stage !== 'pending') continue;
    const r = recipe(order.recipeId);
    if (!hasIngredients(s, r)) continue;
    order.ingredientFreshness = consumeIngredients(s, r);
    order.chefSkill = chefSkill;
    order.stage = 'prepping';
    order.prepProgress = 0;
    freeSlots -= 1;
    fx.sfx('prep', 0.4);
  }

  // 2) Advance prepping → move to a free oven when done.
  for (const order of s.orders) {
    if (order.stage !== 'prepping') continue;
    order.prepProgress += dt / prepTime(s, order, chefSpeed);
    if (order.prepProgress >= 1) {
      const oven = s.restaurant.ovens.find((o) => o.status === 'idle');
      if (oven) {
        oven.status = 'baking';
        oven.orderId = order.id;
        oven.bakeProgress = 0;
        order.stage = 'baking';
        order.ovenId = oven.id;
        fx.sfx('ovenIn', 0.5);
      }
    }
  }

  // 3) Advance baking ovens → ready + compute cook quality.
  for (const oven of s.restaurant.ovens) {
    if (oven.status !== 'baking' || oven.orderId == null) continue;
    const order = s.orders.find((o) => o.id === oven.orderId);
    if (!order) { oven.status = 'idle'; oven.orderId = null; continue; }
    oven.bakeProgress += dt / bakeTime(order);
    if (oven.bakeProgress >= 1) {
      const roll = (Math.random() - 0.5) * 0.12;
      const base =
        order.ingredientFreshness * 0.35 +
        order.chefSkill * 0.35 +
        ovenQuality(s) * 0.2 +
        0.1 +
        roll;
      let q = clamp(base * qMul + mod.qualityBonus);
      // rare golden upgrade on a high roll
      if (q >= BALANCE.quality.perfect && chance(0.12 + order.chefSkill * 0.1)) {
        q = Math.max(q, BALANCE.quality.golden);
      }
      order.quality = q;
      order.stage = 'ready';
      order.readyTimer = 0;
      oven.status = 'idle';
      oven.orderId = null;
      oven.bakeProgress = 0;
      fx.sfx('ding');
    }
  }

  // 4) Ready pizzas cool down; a chef auto-serves promptly.
  for (const order of [...s.orders]) {
    if (order.stage !== 'ready') continue;
    order.readyTimer += dt;
    if (autoServe && order.readyTimer >= BALANCE.perfectHoldSec * (1 - BALANCE.autoServeSkillFactor)) {
      serveOrder(s, order.id);
    }
  }
}
