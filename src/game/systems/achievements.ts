import { ACHIEVEMENTS, ACHIEVEMENT_MAP } from '../data/achievements';
import { fx } from '../engine/emitter';
import type { GameState } from '../state/types';
import { addGems } from './economy';
import { metricValue } from './quests';

export function tickAchievements(s: GameState): void {
  for (const def of ACHIEVEMENTS) {
    const a = s.achievements[def.id];
    if (!a || a.unlocked) continue;
    a.progress = Math.min(def.target, metricValue(s, def.metric));
    if (a.progress >= def.target) {
      a.unlocked = true;
      if (def.reward.gems) addGems(s, def.reward.gems);
      fx.sfx('levelUp');
      fx.confetti(1.5);
      fx.toast(`Achievement: ${def.title}!`, 'good', def.emoji);
    }
  }
}

export { ACHIEVEMENT_MAP };
