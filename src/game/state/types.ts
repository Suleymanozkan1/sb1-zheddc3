/** Complete typed model of the game. The simulation mutates this in place. */

import type { Difficulty } from '../data/difficulty';

export type Speed = 0 | 1 | 2 | 3;
export type DayPhase = 'breakfast' | 'lunch' | 'dinner' | 'late' | 'closed';

export interface Settings {
  muted: boolean;
  reducedMotion: boolean;
  largeTap: boolean;
  speed: Speed;
  paused: boolean;
  difficulty: Difficulty;
}

export interface TimeState {
  day: number;
  dayTime: number; // 0..1 across the business day
  phase: DayPhase;
  isOpen: boolean;
  gameSeconds: number; // total elapsed game seconds (lifetime)
}

export interface Wallet {
  cash: number;
  gems: number;
  xp: number;
  level: number;
  xpToNext: number;
}

export interface Stats {
  lifetimeRevenue: number;
  customersServed: number;
  pizzasMade: number;
  perfectPizzas: number;
  goldenPizzas: number;
  walkouts: number;
  daysOperated: number;
}

export interface Review {
  id: string;
  author: string;
  stars: number;
  text: string;
  day: number;
}

export interface ReputationState {
  stars: number; // smoothed display value 0..5
  rolling: number; // rolling average target
  samples: number;
  sub: { food: number; service: number; speed: number; cleanliness: number };
  trending: number;
  reviews: Review[];
}

export type TableStatus = 'free' | 'seated' | 'dirty';
export interface Table {
  id: number;
  status: TableStatus;
  customerId: string | null;
}

export type OvenStatus = 'idle' | 'baking' | 'broken';
export interface Oven {
  id: number;
  status: OvenStatus;
  orderId: string | null;
  bakeProgress: number; // 0..1
}

export type CustomerStage =
  | 'queued'
  | 'seated'
  | 'ordered'
  | 'served'
  | 'eating'
  | 'paying'
  | 'leaving';

export interface Customer {
  id: string;
  typeId: string;
  name: string;
  emoji: string;
  stage: CustomerStage;
  tableId: number | null;
  recipeId: string | null; // what they ordered
  patience: number; // 0..1 remaining
  patienceMax: number; // seconds
  timer: number; // stage-local timer (seconds)
  budget: number;
  vip: boolean;
  servedQuality: number | null;
}

export type CookStage = 'pending' | 'prepping' | 'baking' | 'ready' | 'done';
export interface Order {
  id: string;
  customerId: string;
  recipeId: string;
  stage: CookStage;
  prepProgress: number; // 0..1
  ovenId: number | null;
  readyTimer: number; // seconds sat ready (temperature decay)
  quality: number; // final 0..1 once baked
  ingredientFreshness: number; // snapshot at prep
  chefSkill: number; // snapshot at prep
}

export interface InventoryItem {
  qty: number;
  freshness: number; // 0..1 aggregate
  marketPrice: number; // current fluctuating buy price
}

export type EmployeeRole =
  | 'cashier'
  | 'chef'
  | 'waiter'
  | 'cleaner'
  | 'manager';

export type Station = 'register' | 'kitchen' | 'floor' | 'cleaning' | 'office' | null;

export interface Employee {
  id: string;
  name: string;
  emoji: string;
  role: EmployeeRole;
  level: number;
  xp: number;
  salary: number;
  skill: number; // 0..1
  speed: number; // 0..1
  mood: number; // 0..1
  energy: number; // 0..1
  traits: string[];
  legendary: boolean;
  station: Station;
  hired: boolean;
}

export interface QuestState {
  id: string;
  progress: number;
  target: number;
  done: boolean;
  claimed: boolean;
}

export interface AchievementState {
  progress: number;
  unlocked: boolean;
}

export interface ActiveEvent {
  id: string;
  remaining: number; // game seconds left
  spawnMul: number;
  tipMul: number;
  qualityMul: number;
}

export interface DaySummary {
  day: number;
  revenue: number;
  expenses: number;
  customers: number;
  profit: number;
}

export interface FinanceState {
  todayRevenue: number;
  todayExpenses: number;
  history: DaySummary[];
}

export interface RestaurantState {
  name: string;
  districtId: string;
  tables: Table[];
  ovens: Oven[];
  prepSlots: number;
  decorTheme: string;
}

export interface GameState {
  version: number;
  meta: { createdAt: number; lastSaved: number; lastRealTime: number };
  settings: Settings;
  time: TimeState;
  wallet: Wallet;
  stats: Stats;
  reputation: ReputationState;
  restaurant: RestaurantState;
  queue: Customer[];
  customers: Customer[];
  orders: Order[];
  inventory: Record<string, InventoryItem>;
  menu: string[]; // recipeIds currently offered
  unlockedRecipes: string[];
  unlockedDistricts: string[];
  ownedDistricts: string[];
  upgrades: Record<string, number>; // upgradeId -> level
  employees: Employee[];
  applicants: Employee[];
  quests: QuestState[];
  achievements: Record<string, AchievementState>;
  events: { active: ActiveEvent[]; nextRandomAt: number; pending: string | null; seenTutorial: boolean };
  finance: FinanceState;
  // transient counters used by systems
  _spawnTimer: number;
}
