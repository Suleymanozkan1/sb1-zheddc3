/**
 * Data-driven difficulty tiers. Every knob is a plain number the simulation reads live via
 * `difficultyMod(settings.difficulty)`, so there are no logic forks — Easy/Normal/Hard is just
 * a different set of multipliers. `start*` fields only shape a NEW game; the multipliers apply
 * continuously (and so also ease an existing save the moment its difficulty is set).
 */

export type Difficulty = 'easy' | 'normal' | 'hard';

export interface DifficultyMod {
  id: Difficulty;
  label: string;
  blurb: string;
  // New-game starting structure
  startCash: number;
  startOvens: number;
  startTables: number;
  startPrep: number;
  // Live multipliers
  patienceMul: number; // >1 = guests wait longer
  spawnIntervalMul: number; // >1 = arrivals spaced out more (calmer)
  expenseMul: number; // <1 = cheaper rent/utilities/wages
  tipMul: number; // >1 = bigger tips
  walkoutRepMul: number; // <1 = walkouts hurt reputation less
  qualityBonus: number; // flat add to cooked pizza quality
  eventCostMul: number; // <1 = cheaper event choices
  serviceSpeedMul: number; // >1 = faster manual prep/bake/checkout
}

export const DIFFICULTIES: Record<Difficulty, DifficultyMod> = {
  easy: {
    id: 'easy', label: 'Easy', blurb: 'Relaxed — extra equipment, patient guests, gentle costs.',
    startCash: 500, startOvens: 2, startTables: 5, startPrep: 2,
    patienceMul: 1.6, spawnIntervalMul: 1.4, expenseMul: 0.6, tipMul: 1.3,
    walkoutRepMul: 0.4, qualityBonus: 0.06, eventCostMul: 0.5, serviceSpeedMul: 1.3,
  },
  normal: {
    id: 'normal', label: 'Normal', blurb: 'A balanced climb from tiny shop to empire.',
    startCash: 380, startOvens: 2, startTables: 4, startPrep: 1,
    patienceMul: 1.35, spawnIntervalMul: 1.2, expenseMul: 0.8, tipMul: 1.15,
    walkoutRepMul: 0.7, qualityBonus: 0.03, eventCostMul: 0.75, serviceSpeedMul: 1.15,
  },
  hard: {
    id: 'hard', label: 'Hard', blurb: 'Tight margins, impatient crowds. For veterans.',
    startCash: 260, startOvens: 1, startTables: 3, startPrep: 1,
    patienceMul: 1, spawnIntervalMul: 1, expenseMul: 1, tipMul: 1,
    walkoutRepMul: 1, qualityBonus: 0, eventCostMul: 1, serviceSpeedMul: 1,
  },
};

export function difficultyMod(id: Difficulty): DifficultyMod {
  return DIFFICULTIES[id] ?? DIFFICULTIES.normal;
}
