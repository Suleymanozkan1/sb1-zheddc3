import { BALANCE } from '../balance/constants';
import { clamp } from '../balance/progression';
import { CUSTOMER_MAP } from '../data/customerTypes';
import { difficultyMod } from '../data/difficulty';
import { fx } from '../engine/emitter';
import { chance, uid } from '../factory';
import type { Customer, GameState } from '../state/types';

const GOOD_REVIEWS = [
  'Best pizza in town! 🍕', 'Crispy, cheesy perfection.', 'I’ll be back every week.',
  'The crust is unreal.', 'Fast service and delicious food.', 'A hidden gem!',
];
const MID_REVIEWS = [
  'Pretty good, bit of a wait.', 'Solid pizza, nothing fancy.', 'Decent spot for a quick bite.',
];
const BAD_REVIEWS = [
  'Waited forever and left. 😠', 'Pizza was overcooked.', 'Underwhelming, won’t return.',
  'Cold and slow. Do better.',
];

function pushReview(s: GameState, author: string, stars: number): void {
  const pool = stars >= 4 ? GOOD_REVIEWS : stars >= 3 ? MID_REVIEWS : BAD_REVIEWS;
  const text = pool[Math.floor(Math.random() * pool.length)];
  s.reputation.reviews.unshift({ id: uid('rev'), author, stars, text, day: s.time.day });
  if (s.reputation.reviews.length > 20) s.reputation.reviews.pop();
}

function sample(s: GameState, rating: number): void {
  const r = s.reputation;
  r.samples += 1;
  const w = 1 / Math.min(r.samples, 40); // rolling window ~40 samples
  r.rolling = r.rolling * (1 - w) + rating * w;
}

/** Records a successful service and returns the 1..5 rating for this visit. */
export function recordServed(s: GameState, c: Customer, quality: number): number {
  const def = CUSTOMER_MAP[c.typeId];
  const decorBonus = (s.upgrades['decor'] ?? 0) * 0.15;
  const speedScore = c.patience; // how much patience remained
  let rating = quality * 5 * 0.6 + speedScore * 5 * 0.25 + 0.75 + decorBonus;
  if (def.id === 'critic' || def.id === 'influencer') rating -= 0.4; // harsher graders
  rating = clamp(rating, 1, 5);

  sample(s, rating);
  // EMA sub-scores
  const sub = s.reputation.sub;
  sub.food = clamp(sub.food * 0.9 + quality * 0.1);
  sub.speed = clamp(sub.speed * 0.9 + speedScore * 0.1);
  sub.service = clamp(sub.service * 0.9 + 0.85 * 0.1 + 0.9);

  if (rating >= 4.5) s.reputation.trending += 0.4;
  if (chance(def.reviewTendency)) pushReview(s, def.label, Math.round(rating));
  return rating;
}

export function recordWalkout(s: GameState, c: Customer): void {
  const def = CUSTOMER_MAP[c.typeId];
  const repMul = difficultyMod(s.settings.difficulty).walkoutRepMul;
  s.stats.walkouts += 1;
  // Softer difficulties make a walkout count as a less catastrophic rating & leave fewer bad reviews.
  sample(s, clamp(1 + (1 - repMul) * 3, 1, 5));
  s.reputation.sub.speed = clamp(s.reputation.sub.speed - 0.05 * repMul);
  s.reputation.trending = Math.max(0, s.reputation.trending - 0.3 * repMul);
  if (chance((def.reviewTendency * 0.8 + 0.2) * repMul)) pushReview(s, def.label, chance(0.5) ? 1 : 2);
  fx.sfx('walkout');
  fx.float('😠', 'bad');
}

/** Smoothly moves the displayed star rating toward the rolling target. */
export function tickReputation(s: GameState, dt: number): void {
  const r = s.reputation;
  // cleanliness reflects how many tables are currently dirty
  const dirty = s.restaurant.tables.filter((t) => t.status === 'dirty').length;
  const cleanTarget = clamp(1 - dirty / Math.max(1, s.restaurant.tables.length));
  r.sub.cleanliness = clamp(r.sub.cleanliness * 0.98 + cleanTarget * 0.02);

  const target = r.samples === 0 ? 0 : r.rolling;
  r.stars = clamp(r.stars + (target - r.stars) * BALANCE.reputationInertia * dt, 0, 5);
  r.trending = Math.max(0, r.trending - BALANCE.trendingDecayPerDay * (dt / BALANCE.dayLengthSec));
}

/** Popularity drives customer arrival rate. Higher stars + trending = busier. */
export function popularityMultiplier(s: GameState): number {
  const starBoost = 1 + s.reputation.stars * BALANCE.reputationSpawnBoost;
  const trendBoost = 1 + Math.min(1, s.reputation.trending) * 0.4;
  return starBoost * trendBoost;
}
