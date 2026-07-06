import { BALANCE } from '../balance/constants';
import { recipe } from '../data/recipes';
import type { GameState } from '../state/types';
import { addCash } from './economy';
import { activeStaff } from './staff';

export interface OfflineResult {
  seconds: number;
  cash: number;
  capped: boolean;
}

/**
 * Idle income while the tab/app was closed. Requires a chef (automation) to earn.
 * Rewarding but bounded so it never trivialises active play.
 */
export function computeOffline(s: GameState, nowMs = Date.now()): OfflineResult | null {
  const elapsed = Math.max(0, (nowMs - s.meta.lastRealTime) / 1000);
  if (elapsed < 60) return null; // ignore short absences

  const capSeconds = BALANCE.offlineCapHours * 3600;
  const seconds = Math.min(elapsed, capSeconds);
  const capped = elapsed > capSeconds;

  const chefs = activeStaff(s, 'chef').length;
  if (chefs === 0) return null; // no automation => no offline income

  const avgPrice =
    s.menu.reduce((sum, id) => sum + recipe(id).price, 0) / Math.max(1, s.menu.length);
  const ovens = s.restaurant.ovens.filter((o) => o.status !== 'broken').length;
  const cycleSec = BALANCE.basePrepSec + BALANCE.baseBakeSec + 3;
  const waiters = activeStaff(s, 'waiter').length;
  const automation = Math.min(1, 0.5 + waiters * 0.15 + (activeStaff(s, 'manager').length ? 0.15 : 0));

  const perSec = (avgPrice * Math.min(ovens, chefs) * automation) / cycleSec * 0.25;
  let cash = perSec * seconds;
  const absCap = 500 + s.wallet.level * 250;
  cash = Math.min(cash, absCap);
  cash = Math.round(cash);
  if (cash <= 0) return null;

  addCash(s, cash);
  return { seconds, cash, capped };
}
