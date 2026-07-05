/** Data-driven ingredient catalog (the "ScriptableObject" of pantry items). */

export type SupplierTier = 'local' | 'premium' | 'import';

export interface IngredientDef {
  id: string;
  name: string;
  emoji: string;
  basePrice: number; // per unit
  storageMax: number; // max units you can hold
  supplier: SupplierTier;
  qualityBonus: number; // 0..1 contribution to pizza quality when fresh
  luxury?: boolean;
}

export const INGREDIENTS: IngredientDef[] = [
  { id: 'dough', name: 'Pizza Dough', emoji: '🫓', basePrice: 1.2, storageMax: 120, supplier: 'local', qualityBonus: 0.05 },
  { id: 'sauce', name: 'Tomato Sauce', emoji: '🥫', basePrice: 1.0, storageMax: 120, supplier: 'local', qualityBonus: 0.06 },
  { id: 'mozzarella', name: 'Mozzarella', emoji: '🧀', basePrice: 2.1, storageMax: 100, supplier: 'local', qualityBonus: 0.08 },
  { id: 'pepperoni', name: 'Pepperoni', emoji: '🍕', basePrice: 2.6, storageMax: 90, supplier: 'local', qualityBonus: 0.08 },
  { id: 'mushroom', name: 'Mushrooms', emoji: '🍄', basePrice: 1.8, storageMax: 90, supplier: 'local', qualityBonus: 0.06 },
  { id: 'basil', name: 'Fresh Basil', emoji: '🌿', basePrice: 1.5, storageMax: 60, supplier: 'local', qualityBonus: 0.07 },
  { id: 'olive', name: 'Olives', emoji: '🫒', basePrice: 1.9, storageMax: 80, supplier: 'local', qualityBonus: 0.06 },
  { id: 'pepper', name: 'Bell Peppers', emoji: '🫑', basePrice: 1.7, storageMax: 80, supplier: 'local', qualityBonus: 0.06 },
  { id: 'onion', name: 'Red Onion', emoji: '🧅', basePrice: 1.3, storageMax: 90, supplier: 'local', qualityBonus: 0.05 },
  { id: 'ham', name: 'Smoked Ham', emoji: '🥓', basePrice: 2.8, storageMax: 70, supplier: 'premium', qualityBonus: 0.09 },
  { id: 'pineapple', name: 'Pineapple', emoji: '🍍', basePrice: 2.2, storageMax: 60, supplier: 'import', qualityBonus: 0.07 },
  { id: 'chicken', name: 'Grilled Chicken', emoji: '🍗', basePrice: 3.0, storageMax: 70, supplier: 'premium', qualityBonus: 0.09 },
  { id: 'bbq', name: 'BBQ Sauce', emoji: '🍯', basePrice: 1.6, storageMax: 80, supplier: 'local', qualityBonus: 0.06 },
  { id: 'arugula', name: 'Arugula', emoji: '🥬', basePrice: 2.0, storageMax: 50, supplier: 'premium', qualityBonus: 0.08 },
  { id: 'prosciutto', name: 'Prosciutto', emoji: '🍖', basePrice: 4.5, storageMax: 45, supplier: 'import', qualityBonus: 0.12, luxury: true },
  { id: 'truffle', name: 'Black Truffle', emoji: '🍫', basePrice: 9.0, storageMax: 25, supplier: 'import', qualityBonus: 0.18, luxury: true },
  { id: 'gold', name: 'Edible Gold', emoji: '✨', basePrice: 18.0, storageMax: 15, supplier: 'import', qualityBonus: 0.25, luxury: true },
];

export const INGREDIENT_MAP: Record<string, IngredientDef> = Object.fromEntries(
  INGREDIENTS.map((i) => [i.id, i]),
);

export function ingredient(id: string): IngredientDef {
  return INGREDIENT_MAP[id];
}
