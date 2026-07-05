/** Data-driven upgrade tree. Each upgrade has levels with cost scaling + a measurable effect. */

export type UpgradeKind = 'oven' | 'prep' | 'fridge' | 'register' | 'tables' | 'decor' | 'cleaning';

export interface UpgradeDef {
  id: string;
  name: string;
  emoji: string;
  kind: UpgradeKind;
  description: string;
  baseCost: number;
  costGrowth: number;
  maxLevel: number;
  unlockLevel: number;
  /** Human-readable effect per level, for UI. */
  effectLabel: (level: number) => string;
}

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'oven', name: 'Pizza Oven', emoji: '🔥', kind: 'oven',
    description: 'Adds an oven and improves bake quality & speed.',
    baseCost: 180, costGrowth: 1.7, maxLevel: 6, unlockLevel: 1,
    effectLabel: (l) => `${l + 1} ovens · +${(l * 6)}% quality`,
  },
  {
    id: 'prep', name: 'Prep Station', emoji: '🔪', kind: 'prep',
    description: 'More simultaneous prepping and faster prep.',
    baseCost: 140, costGrowth: 1.65, maxLevel: 5, unlockLevel: 1,
    effectLabel: (l) => `${l + 1} prep slots · -${l * 8}% prep time`,
  },
  {
    id: 'fridge', name: 'Cold Storage', emoji: '🧊', kind: 'fridge',
    description: 'Keeps ingredients fresher for longer.',
    baseCost: 160, costGrowth: 1.6, maxLevel: 5, unlockLevel: 2,
    effectLabel: (l) => `-${l * 15}% spoilage`,
  },
  {
    id: 'tables', name: 'Seating', emoji: '🪑', kind: 'tables',
    description: 'Adds tables so more guests can be seated at once.',
    baseCost: 120, costGrowth: 1.55, maxLevel: 8, unlockLevel: 1,
    effectLabel: (l) => `${3 + l} tables`,
  },
  {
    id: 'register', name: 'Smart Register', emoji: '💳', kind: 'register',
    description: 'Faster payments and better tips.',
    baseCost: 150, costGrowth: 1.6, maxLevel: 5, unlockLevel: 2,
    effectLabel: (l) => `+${l * 10}% tips · faster checkout`,
  },
  {
    id: 'decor', name: 'Decor Theme', emoji: '🎨', kind: 'decor',
    description: 'Beautiful interior boosts happiness & reputation.',
    baseCost: 220, costGrowth: 1.7, maxLevel: 6, unlockLevel: 3,
    effectLabel: (l) => `+${(l * 0.15).toFixed(2)}★ ambience`,
  },
  {
    id: 'cleaning', name: 'Cleaning Kit', emoji: '🧽', kind: 'cleaning',
    description: 'Tables get cleaned faster, keeping guests happy.',
    baseCost: 130, costGrowth: 1.55, maxLevel: 5, unlockLevel: 2,
    effectLabel: (l) => `-${l * 12}% cleanup time`,
  },
];

export const UPGRADE_MAP: Record<string, UpgradeDef> = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
