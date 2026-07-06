import { BALANCE } from '../balance/constants';
import { xpForLevel } from '../balance/progression';
import { difficultyMod } from '../data/difficulty';
import { fx } from '../engine/emitter';
import { makeApplicantPool } from '../factory';
import type { GameState } from '../state/types';
import { checkDistrictUnlocks, checkRecipeUnlocks } from './unlocks';

export function addCash(s: GameState, amount: number, revenue = true): void {
  s.wallet.cash += amount;
  if (revenue && amount > 0) {
    s.stats.lifetimeRevenue += amount;
    s.finance.todayRevenue += amount;
  }
}

export function addGems(s: GameState, amount: number): void {
  s.wallet.gems += amount;
}

export function spend(s: GameState, amount: number): boolean {
  if (s.wallet.cash < amount) {
    fx.sfx('error');
    fx.toast('Not enough cash!', 'bad', '💸');
    return false;
  }
  s.wallet.cash -= amount;
  return true;
}

export function chargeExpense(s: GameState, amount: number): void {
  s.wallet.cash -= amount;
  s.finance.todayExpenses += amount;
}

export function addXp(s: GameState, amount: number): void {
  s.wallet.xp += amount;
  while (s.wallet.xp >= s.wallet.xpToNext) {
    s.wallet.xp -= s.wallet.xpToNext;
    s.wallet.level += 1;
    s.wallet.xpToNext = xpForLevel(s.wallet.level);
    addGems(s, BALANCE.gemsPerLevel);
    fx.levelUp(s.wallet.level);
    fx.sfx('levelUp');
    fx.confetti(1);
    fx.toast(`Level ${s.wallet.level}! +${BALANCE.gemsPerLevel} gems`, 'good', '⭐');
    checkRecipeUnlocks(s);
    checkDistrictUnlocks(s);
  }
}

/** End-of-day settlement: rent, utilities, wages, spoilage, applicant refresh, summary. */
export function endDay(s: GameState): void {
  s.stats.daysOperated += 1;

  // Fixed daily expenses.
  const rent = BALANCE.baseRentPerDay + s.ownedDistricts.length * 20;
  const utilities = BALANCE.utilitiesPerDay + s.restaurant.ovens.length * 3;
  const wages = s.employees.reduce((sum, e) => sum + e.salary, 0);
  const total = (rent + utilities + wages) * difficultyMod(s.settings.difficulty).expenseMul;
  chargeExpense(s, total);

  const profit = s.finance.todayRevenue - s.finance.todayExpenses;
  s.finance.history.push({
    day: s.time.day - 1,
    revenue: Math.round(s.finance.todayRevenue),
    expenses: Math.round(s.finance.todayExpenses),
    customers: 0, // populated per-day in stats already; kept simple here
    profit: Math.round(profit),
  });
  if (s.finance.history.length > 30) s.finance.history.shift();

  // Reset daily counters & refresh hiring pool.
  s.finance.todayRevenue = 0;
  s.finance.todayExpenses = 0;
  s.applicants = makeApplicantPool(BALANCE.applicantPoolSize, Math.max(1, Math.floor(s.wallet.level / 3) + 1));

  // Trending cools off overnight.
  s.reputation.trending = Math.max(0, s.reputation.trending - BALANCE.trendingDecayPerDay);

  fx.toast(`Day ${s.time.day - 1}: ${profit >= 0 ? '+' : ''}$${Math.round(profit)} profit`, profit >= 0 ? 'good' : 'bad', '🌙');
}
