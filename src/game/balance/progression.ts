/** Progression curves: XP required per level, upgrade cost scaling, etc. */

/** Total XP needed to advance FROM `level` to the next. Smooth, gently exponential. */
export function xpForLevel(level: number): number {
  return Math.round(50 * Math.pow(level, 1.45) + 40 * level);
}

/** Cost of the Nth level of an upgrade given its base cost and growth. */
export function upgradeCost(base: number, level: number, growth = 1.6): number {
  return Math.round(base * Math.pow(growth, level));
}

/** Diminishing-returns curve mapping a raw 0..∞ score into 0..1. */
export function saturate(value: number, halfway: number): number {
  return value / (value + halfway);
}

export function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t);
}
