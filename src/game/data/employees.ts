/** Employee role definitions + name/trait pools for procedural applicant generation. */

import type { EmployeeRole, Station } from '../state/types';

export interface RoleDef {
  role: EmployeeRole;
  label: string;
  emoji: string;
  station: Station;
  baseSalary: number;
  description: string;
}

export const ROLES: RoleDef[] = [
  { role: 'chef', label: 'Pizza Chef', emoji: '👨‍🍳', station: 'kitchen', baseSalary: 55, description: 'Cooks & serves pizzas automatically.' },
  { role: 'waiter', label: 'Waiter', emoji: '🧑‍💼', station: 'floor', baseSalary: 40, description: 'Seats guests & takes orders automatically.' },
  { role: 'cleaner', label: 'Cleaner', emoji: '🧹', station: 'cleaning', baseSalary: 35, description: 'Clears & cleans dirty tables automatically.' },
  { role: 'cashier', label: 'Cashier', emoji: '💁', station: 'register', baseSalary: 42, description: 'Speeds up checkout & boosts tips.' },
  { role: 'manager', label: 'Manager', emoji: '🧑‍💼', station: 'office', baseSalary: 80, description: 'Boosts all staff efficiency & morale.' },
];

export const ROLE_MAP: Record<EmployeeRole, RoleDef> = Object.fromEntries(
  ROLES.map((r) => [r.role, r]),
) as Record<EmployeeRole, RoleDef>;

export const FIRST_NAMES = [
  'Luca', 'Sofia', 'Marco', 'Elena', 'Giovanni', 'Mia', 'Diego', 'Aria', 'Nico', 'Chiara',
  'Enzo', 'Bella', 'Matteo', 'Lena', 'Rocco', 'Nina', 'Tommaso', 'Zoe', 'Franco', 'Isla',
];

export const TRAITS = [
  { id: 'fast', label: '⚡ Fast', speed: 0.15, skill: 0 },
  { id: 'precise', label: '🎯 Precise', speed: 0, skill: 0.15 },
  { id: 'cheerful', label: '😊 Cheerful', speed: 0.05, skill: 0.05 },
  { id: 'tireless', label: '🔋 Tireless', speed: 0.08, skill: 0 },
  { id: 'perfectionist', label: '✨ Perfectionist', speed: -0.05, skill: 0.22 },
  { id: 'rookie', label: '🌱 Rookie', speed: -0.05, skill: -0.05 },
];

export const EMPLOYEE_EMOJIS = ['👨‍🍳', '👩‍🍳', '🧑‍🍳', '🧑‍💼', '👨‍💼', '👩‍💼', '💁', '💁‍♂️', '🧹', '🧑‍🔧'];
