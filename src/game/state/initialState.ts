import { BALANCE } from '../balance/constants';
import { xpForLevel } from '../balance/progression';
import { ACHIEVEMENTS } from '../data/achievements';
import { type Difficulty, difficultyMod } from '../data/difficulty';
import { INGREDIENTS } from '../data/ingredients';
import { QUESTS } from '../data/quests';
import { RECIPES } from '../data/recipes';
import { makeApplicantPool } from '../factory';
import type { GameState, InventoryItem, Oven, Table } from './types';

const STARTING_STOCK: Record<string, number> = {
  dough: 30, sauce: 30, mozzarella: 25, basil: 14, pepperoni: 20,
  mushroom: 10, pepper: 10, onion: 12, olive: 10,
};

export function createInitialState(difficulty: Difficulty = 'normal'): GameState {
  const now = Date.now();
  const mod = difficultyMod(difficulty);

  const inventory: Record<string, InventoryItem> = {};
  for (const ing of INGREDIENTS) {
    inventory[ing.id] = {
      qty: STARTING_STOCK[ing.id] ?? 0,
      freshness: 1,
      marketPrice: ing.basePrice,
    };
  }

  const tables: Table[] = Array.from({ length: mod.startTables }, (_, i) => ({
    id: i, status: 'free', customerId: null,
  }));
  const ovens: Oven[] = Array.from({ length: mod.startOvens }, (_, i) => ({
    id: i, status: 'idle', orderId: null, bakeProgress: 0,
  }));

  const startRecipes = RECIPES.filter((r) => r.unlockLevel <= 1).map((r) => r.id);

  return {
    version: 1,
    meta: { createdAt: now, lastSaved: now, lastRealTime: now },
    settings: { muted: false, reducedMotion: false, largeTap: false, speed: 1, paused: false, difficulty },
    time: { day: 1, dayTime: 0, phase: 'breakfast', isOpen: true, gameSeconds: 0 },
    wallet: { cash: mod.startCash, gems: BALANCE.startingGems, xp: 0, level: 1, xpToNext: xpForLevel(1) },
    stats: {
      lifetimeRevenue: 0, customersServed: 0, pizzasMade: 0, perfectPizzas: 0,
      goldenPizzas: 0, walkouts: 0, daysOperated: 0,
    },
    reputation: {
      stars: 0, rolling: 0, samples: 0,
      sub: { food: 0.6, service: 0.6, speed: 0.6, cleanliness: 0.7 },
      trending: 0, reviews: [],
    },
    restaurant: {
      name: "Tony's Pizzeria",
      districtId: 'oldtown',
      tables,
      ovens,
      prepSlots: mod.startPrep,
      decorTheme: 'italian',
    },
    queue: [],
    customers: [],
    orders: [],
    inventory,
    menu: [...startRecipes],
    unlockedRecipes: [...startRecipes],
    unlockedDistricts: ['oldtown'],
    ownedDistricts: ['oldtown'],
    upgrades: {},
    employees: [],
    applicants: makeApplicantPool(),
    quests: QUESTS.map((q) => ({ id: q.id, progress: 0, target: q.target, done: false, claimed: false })),
    achievements: Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, { progress: 0, unlocked: false }])),
    events: { active: [], nextRandomAt: 90, pending: null, seenTutorial: false },
    finance: { todayRevenue: 0, todayExpenses: 0, history: [] },
    _spawnTimer: BALANCE.baseSpawnIntervalSec * 0.5,
  };
}
