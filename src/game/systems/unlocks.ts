import { RECIPES } from '../data/recipes';
import { DISTRICTS } from '../data/districts';
import { fx } from '../engine/emitter';
import type { GameState } from '../state/types';

/** Unlock any recipes whose level/star requirements are now met; auto-add to the menu. */
export function checkRecipeUnlocks(s: GameState): void {
  for (const r of RECIPES) {
    if (s.unlockedRecipes.includes(r.id)) continue;
    if (r.unlockLevel > s.wallet.level) continue;
    if ((r.unlockStars ?? 0) > s.reputation.stars) continue;
    s.unlockedRecipes.push(r.id);
    if (s.menu.length < 8) s.menu.push(r.id);
    fx.sfx('unlock');
    fx.toast(`New recipe: ${r.name}!`, 'good', r.emoji);
  }
}

/** Flag districts as available (they still cost cash+gems to actually open). */
export function checkDistrictUnlocks(s: GameState): void {
  for (const d of DISTRICTS) {
    if (s.unlockedDistricts.includes(d.id)) continue;
    if (d.unlockLevel <= s.wallet.level && d.unlockStars <= s.reputation.stars) {
      s.unlockedDistricts.push(d.id);
      fx.toast(`New location available: ${d.name}`, 'info', d.emoji);
    }
  }
}
