import { QUEST_MAP, type QuestMetric } from '../data/quests';
import { fx } from '../engine/emitter';
import type { GameState } from '../state/types';
import { addCash, addGems, addXp } from './economy';

export function metricValue(s: GameState, metric: QuestMetric): number {
  switch (metric) {
    case 'customersServed': return s.stats.customersServed;
    case 'pizzasMade': return s.stats.pizzasMade;
    case 'perfectPizzas': return s.stats.perfectPizzas;
    case 'goldenPizzas': return s.stats.goldenPizzas;
    case 'cash': return s.wallet.cash;
    case 'level': return s.wallet.level;
    case 'stars': return s.reputation.stars;
    case 'employeesHired': return s.employees.length;
    case 'upgradesBought': return Object.values(s.upgrades).reduce((a, b) => a + b, 0);
    case 'recipesUnlocked': return s.unlockedRecipes.length;
    case 'daysOperated': return s.stats.daysOperated;
    default: return 0;
  }
}

export function tickQuests(s: GameState): void {
  for (const q of s.quests) {
    if (q.done) continue;
    const def = QUEST_MAP[q.id];
    q.progress = Math.min(q.target, metricValue(s, def.metric));
    if (q.progress >= q.target) {
      q.done = true;
      fx.sfx('unlock');
      fx.toast(`Quest complete: ${def.title}`, 'good', '✅');
    }
  }
}

export function claimQuest(s: GameState, id: string): boolean {
  const q = s.quests.find((x) => x.id === id);
  if (!q || !q.done || q.claimed) return false;
  const def = QUEST_MAP[id];
  if (def.reward.cash) addCash(s, def.reward.cash, false);
  if (def.reward.gems) addGems(s, def.reward.gems);
  if (def.reward.xp) addXp(s, def.reward.xp);
  q.claimed = true;
  fx.sfx('cash');
  fx.confetti(1);
  fx.toast(`Reward claimed!`, 'good', '🎁');
  return true;
}
