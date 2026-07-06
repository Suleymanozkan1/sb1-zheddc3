/** Data-driven recipe/menu catalog. */

export type RecipeTier = 'basic' | 'signature' | 'premium' | 'secret';

export interface RecipeDef {
  id: string;
  name: string;
  emoji: string;
  tier: RecipeTier;
  price: number; // base sell price
  prepMul: number; // multiplies base prep time
  bakeMul: number; // multiplies base bake time
  ingredients: { id: string; qty: number }[];
  unlockLevel: number;
  unlockStars?: number;
  description: string;
}

export const RECIPES: RecipeDef[] = [
  {
    id: 'margherita',
    name: 'Margherita',
    emoji: '🍕',
    tier: 'basic',
    price: 8,
    prepMul: 1,
    bakeMul: 1,
    ingredients: [{ id: 'dough', qty: 1 }, { id: 'sauce', qty: 1 }, { id: 'mozzarella', qty: 1 }, { id: 'basil', qty: 1 }],
    unlockLevel: 1,
    description: 'The timeless classic. Tomato, mozzarella, basil.',
  },
  {
    id: 'pepperoni',
    name: 'Pepperoni',
    emoji: '🍕',
    tier: 'basic',
    price: 11,
    prepMul: 1,
    bakeMul: 1.05,
    ingredients: [{ id: 'dough', qty: 1 }, { id: 'sauce', qty: 1 }, { id: 'mozzarella', qty: 1 }, { id: 'pepperoni', qty: 2 }],
    unlockLevel: 1,
    description: 'A crowd favorite loaded with spicy pepperoni.',
  },
  {
    id: 'veggie',
    name: 'Garden Veggie',
    emoji: '🥗',
    tier: 'basic',
    price: 12,
    prepMul: 1.15,
    bakeMul: 1,
    ingredients: [{ id: 'dough', qty: 1 }, { id: 'sauce', qty: 1 }, { id: 'mozzarella', qty: 1 }, { id: 'mushroom', qty: 1 }, { id: 'pepper', qty: 1 }, { id: 'onion', qty: 1 }, { id: 'olive', qty: 1 }],
    unlockLevel: 2,
    description: 'A colorful garden on a crust.',
  },
  {
    id: 'hawaiian',
    name: 'Hawaiian',
    emoji: '🍍',
    tier: 'signature',
    price: 14,
    prepMul: 1.1,
    bakeMul: 1.05,
    ingredients: [{ id: 'dough', qty: 1 }, { id: 'sauce', qty: 1 }, { id: 'mozzarella', qty: 1 }, { id: 'ham', qty: 1 }, { id: 'pineapple', qty: 1 }],
    unlockLevel: 3,
    description: 'The debate-starter. Sweet meets savory.',
  },
  {
    id: 'bbq_chicken',
    name: 'BBQ Chicken',
    emoji: '🍗',
    tier: 'signature',
    price: 16,
    prepMul: 1.2,
    bakeMul: 1.1,
    ingredients: [{ id: 'dough', qty: 1 }, { id: 'bbq', qty: 1 }, { id: 'mozzarella', qty: 1 }, { id: 'chicken', qty: 2 }, { id: 'onion', qty: 1 }],
    unlockLevel: 4,
    unlockStars: 2,
    description: 'Smoky BBQ base with grilled chicken.',
  },
  {
    id: 'quattro',
    name: 'Quattro Formaggi',
    emoji: '🧀',
    tier: 'premium',
    price: 20,
    prepMul: 1.15,
    bakeMul: 1.15,
    ingredients: [{ id: 'dough', qty: 1 }, { id: 'mozzarella', qty: 3 }, { id: 'basil', qty: 1 }],
    unlockLevel: 6,
    unlockStars: 3,
    description: 'Four cheeses, molten and glorious.',
  },
  {
    id: 'prosciutto_arugula',
    name: 'Prosciutto & Arugula',
    emoji: '🍖',
    tier: 'premium',
    price: 26,
    prepMul: 1.25,
    bakeMul: 1.1,
    ingredients: [{ id: 'dough', qty: 1 }, { id: 'sauce', qty: 1 }, { id: 'mozzarella', qty: 1 }, { id: 'prosciutto', qty: 2 }, { id: 'arugula', qty: 1 }],
    unlockLevel: 8,
    unlockStars: 3,
    description: 'Cured ham crowned with peppery arugula.',
  },
  {
    id: 'truffle_royale',
    name: 'Truffle Royale',
    emoji: '🍄',
    tier: 'secret',
    price: 42,
    prepMul: 1.3,
    bakeMul: 1.2,
    ingredients: [{ id: 'dough', qty: 1 }, { id: 'mozzarella', qty: 2 }, { id: 'truffle', qty: 1 }, { id: 'arugula', qty: 1 }],
    unlockLevel: 11,
    unlockStars: 4,
    description: 'Decadent black truffle. A connoisseur’s dream.',
  },
  {
    id: 'golden_empire',
    name: 'Golden Empire',
    emoji: '👑',
    tier: 'secret',
    price: 75,
    prepMul: 1.4,
    bakeMul: 1.25,
    ingredients: [{ id: 'dough', qty: 1 }, { id: 'mozzarella', qty: 2 }, { id: 'truffle', qty: 1 }, { id: 'prosciutto', qty: 1 }, { id: 'gold', qty: 1 }],
    unlockLevel: 15,
    unlockStars: 5,
    description: 'Draped in edible gold. The empire’s crown jewel.',
  },
];

export const RECIPE_MAP: Record<string, RecipeDef> = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

export function recipe(id: string): RecipeDef {
  return RECIPE_MAP[id];
}

export const TIER_COLOR: Record<RecipeTier, string> = {
  basic: 'text-slate-200',
  signature: 'text-sky-300',
  premium: 'text-fuchsia-300',
  secret: 'text-amber-300',
};
