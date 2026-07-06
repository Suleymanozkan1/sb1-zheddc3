/** Milestone achievements checked against lifetime stats. */

import type { QuestMetric } from './quests';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  emoji: string;
  metric: QuestMetric;
  target: number;
  reward: { gems?: number };
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'a_serve10', title: 'First Ten', desc: 'Serve 10 customers.', emoji: '🍕', metric: 'customersServed', target: 10, reward: { gems: 2 } },
  { id: 'a_serve100', title: 'Century', desc: 'Serve 100 customers.', emoji: '💯', metric: 'customersServed', target: 100, reward: { gems: 5 } },
  { id: 'a_serve500', title: 'Pizza Machine', desc: 'Serve 500 customers.', emoji: '🏭', metric: 'customersServed', target: 500, reward: { gems: 15 } },
  { id: 'a_perfect10', title: 'Perfectionist', desc: '10 perfect pizzas.', emoji: '✨', metric: 'perfectPizzas', target: 10, reward: { gems: 4 } },
  { id: 'a_perfect50', title: 'Maestro', desc: '50 perfect pizzas.', emoji: '🎖️', metric: 'perfectPizzas', target: 50, reward: { gems: 12 } },
  { id: 'a_golden5', title: 'Midas Touch', desc: '5 golden pizzas.', emoji: '👑', metric: 'goldenPizzas', target: 5, reward: { gems: 20 } },
  { id: 'a_level10', title: 'Seasoned', desc: 'Reach level 10.', emoji: '⭐', metric: 'level', target: 10, reward: { gems: 8 } },
  { id: 'a_level20', title: 'Veteran', desc: 'Reach level 20.', emoji: '🌟', metric: 'level', target: 20, reward: { gems: 20 } },
  { id: 'a_stars5', title: 'Legendary Kitchen', desc: 'Reach 5★.', emoji: '🏆', metric: 'stars', target: 5, reward: { gems: 25 } },
  { id: 'a_days7', title: 'One Week In', desc: 'Operate for 7 days.', emoji: '📅', metric: 'daysOperated', target: 7, reward: { gems: 6 } },
];

export const ACHIEVEMENT_MAP: Record<string, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);
