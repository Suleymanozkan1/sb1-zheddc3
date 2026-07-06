/** Data-driven customer personalities. Weights are relative spawn probabilities. */

export interface CustomerTypeDef {
  id: string;
  label: string;
  emojis: string[]; // random avatar pool
  weight: number;
  patienceSec: [number, number]; // min,max
  budgetMul: [number, number]; // multiplies pizza price they'll happily pay
  eatMul: number; // eating-speed multiplier
  tipTendency: number; // 0..1, scales tips
  reviewTendency: number; // 0..1, chance to leave a review
  returnChance: number; // 0..1, becomes a regular
  vip?: boolean;
  favoriteTiers?: string[]; // prefers recipes of these tiers
  minStars?: number; // only shows up once you're this reputable
}

export const CUSTOMER_TYPES: CustomerTypeDef[] = [
  {
    id: 'student', label: 'Student', emojis: ['🧑‍🎓', '👩‍🎓', '🎒'], weight: 26,
    patienceSec: [18, 26], budgetMul: [0.8, 1.0], eatMul: 0.9, tipTendency: 0.25,
    reviewTendency: 0.3, returnChance: 0.4, favoriteTiers: ['basic'],
  },
  {
    id: 'family', label: 'Family', emojis: ['👨‍👩‍👧', '👨‍👩‍👦', '👪'], weight: 22,
    patienceSec: [22, 34], budgetMul: [1.0, 1.3], eatMul: 1.2, tipTendency: 0.4,
    reviewTendency: 0.35, returnChance: 0.5, favoriteTiers: ['basic', 'signature'],
  },
  {
    id: 'business', label: 'Business Person', emojis: ['🧑‍💼', '👔', '💼'], weight: 16,
    patienceSec: [14, 20], budgetMul: [1.2, 1.6], eatMul: 0.8, tipTendency: 0.6,
    reviewTendency: 0.4, returnChance: 0.35, favoriteTiers: ['signature', 'premium'],
  },
  {
    id: 'tourist', label: 'Tourist', emojis: ['🧳', '📸', '🗺️'], weight: 14,
    patienceSec: [20, 30], budgetMul: [1.1, 1.5], eatMul: 1.1, tipTendency: 0.5,
    reviewTendency: 0.6, returnChance: 0.15, favoriteTiers: ['signature', 'premium'],
  },
  {
    id: 'child', label: 'Kid', emojis: ['🧒', '👦', '👧'], weight: 10,
    patienceSec: [10, 16], budgetMul: [0.7, 0.9], eatMul: 1.3, tipTendency: 0.15,
    reviewTendency: 0.2, returnChance: 0.45, favoriteTiers: ['basic'],
  },
  {
    id: 'impatient', label: 'Impatient Customer', emojis: ['😤', '⏱️', '🙄'], weight: 9,
    patienceSec: [8, 12], budgetMul: [1.0, 1.3], eatMul: 0.7, tipTendency: 0.3,
    reviewTendency: 0.7, returnChance: 0.2,
  },
  {
    id: 'critic', label: 'Food Critic', emojis: ['🧐', '📝', '🍷'], weight: 5,
    patienceSec: [16, 22], budgetMul: [1.4, 1.9], eatMul: 1.0, tipTendency: 0.55,
    reviewTendency: 1.0, returnChance: 0.3, minStars: 2, favoriteTiers: ['premium', 'secret'],
  },
  {
    id: 'influencer', label: 'Influencer', emojis: ['🤳', '💫', '📱'], weight: 5,
    patienceSec: [15, 22], budgetMul: [1.3, 1.7], eatMul: 1.0, tipTendency: 0.5,
    reviewTendency: 0.95, returnChance: 0.25, minStars: 3, favoriteTiers: ['premium', 'secret'],
  },
  {
    id: 'vip', label: 'VIP Guest', emojis: ['🤵', '💎', '👑'], weight: 3,
    patienceSec: [20, 28], budgetMul: [1.8, 2.6], eatMul: 1.0, tipTendency: 0.85,
    reviewTendency: 0.8, returnChance: 0.5, vip: true, minStars: 4, favoriteTiers: ['secret'],
  },
  {
    id: 'celebrity', label: 'Celebrity', emojis: ['🌟', '🕶️', '🎬'], weight: 2,
    patienceSec: [18, 26], budgetMul: [2.2, 3.2], eatMul: 1.0, tipTendency: 1.0,
    reviewTendency: 1.0, returnChance: 0.4, vip: true, minStars: 5, favoriteTiers: ['secret'],
  },
];

export const CUSTOMER_MAP: Record<string, CustomerTypeDef> = Object.fromEntries(
  CUSTOMER_TYPES.map((c) => [c.id, c]),
);
