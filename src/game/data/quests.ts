/** Quest definitions: tutorial + progression goals. Metric is checked against live stats. */

export type QuestMetric =
  | 'customersServed'
  | 'pizzasMade'
  | 'perfectPizzas'
  | 'goldenPizzas'
  | 'cash'
  | 'level'
  | 'stars'
  | 'employeesHired'
  | 'upgradesBought'
  | 'recipesUnlocked'
  | 'daysOperated';

export interface QuestDef {
  id: string;
  title: string;
  desc: string;
  metric: QuestMetric;
  target: number;
  reward: { cash?: number; gems?: number; xp?: number };
  order: number;
}

export const QUESTS: QuestDef[] = [
  { id: 'q_first_serve', title: 'Open for Business', desc: 'Serve your first customer.', metric: 'customersServed', target: 1, reward: { cash: 40, xp: 10 }, order: 1 },
  { id: 'q_five_pizzas', title: 'Warming Up', desc: 'Bake 5 pizzas.', metric: 'pizzasMade', target: 5, reward: { cash: 60, xp: 15 }, order: 2 },
  { id: 'q_first_hire', title: 'Not Alone', desc: 'Hire your first employee.', metric: 'employeesHired', target: 1, reward: { cash: 80, gems: 2 }, order: 3 },
  { id: 'q_first_upgrade', title: 'Level Up the Shop', desc: 'Buy any upgrade.', metric: 'upgradesBought', target: 1, reward: { cash: 70, xp: 20 }, order: 4 },
  { id: 'q_perfect3', title: 'Chef’s Touch', desc: 'Cook 3 perfect pizzas.', metric: 'perfectPizzas', target: 3, reward: { cash: 120, gems: 3 }, order: 5 },
  { id: 'q_serve25', title: 'Neighborhood Favorite', desc: 'Serve 25 customers.', metric: 'customersServed', target: 25, reward: { cash: 150, xp: 40 }, order: 6 },
  { id: 'q_stars3', title: 'Rising Star', desc: 'Reach a 3★ rating.', metric: 'stars', target: 3, reward: { cash: 200, gems: 5 }, order: 7 },
  { id: 'q_recipes5', title: 'Menu Master', desc: 'Unlock 5 recipes.', metric: 'recipesUnlocked', target: 5, reward: { cash: 180, xp: 50 }, order: 8 },
  { id: 'q_golden', title: 'The Golden Pizza', desc: 'Cook a golden pizza.', metric: 'goldenPizzas', target: 1, reward: { cash: 300, gems: 10 }, order: 9 },
  { id: 'q_empire', title: 'Empire Builder', desc: 'Serve 100 customers.', metric: 'customersServed', target: 100, reward: { cash: 500, gems: 15 }, order: 10 },
];

export const QUEST_MAP: Record<string, QuestDef> = Object.fromEntries(QUESTS.map((q) => [q.id, q]));
