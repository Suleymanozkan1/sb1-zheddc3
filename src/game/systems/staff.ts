import type { EmployeeRole, Employee, GameState } from '../state/types';

/** Active employees of a role that still have energy to work. */
export function activeStaff(s: GameState, role: EmployeeRole): Employee[] {
  return s.employees.filter((e) => e.role === role && e.energy > 0.04);
}

export function hasStaff(s: GameState, role: EmployeeRole): boolean {
  return activeStaff(s, role).length > 0;
}

/** Manager grants a global efficiency multiplier to every automated action. */
export function managerBoost(s: GameState): number {
  const mgr = activeStaff(s, 'manager')[0];
  if (!mgr) return 1;
  return 1 + 0.25 + mgr.skill * 0.25;
}

/** Combined skill of the best chef on shift (falls back to a manual baseline). */
export function bestChefSkill(s: GameState): number {
  const chefs = activeStaff(s, 'chef');
  if (chefs.length === 0) return 0.5; // player cooking by hand
  return chefs.reduce((m, c) => Math.max(m, c.skill), 0);
}

export function bestSpeed(s: GameState, role: EmployeeRole, fallback = 0.5): number {
  const staff = activeStaff(s, role);
  if (staff.length === 0) return fallback;
  return staff.reduce((m, c) => Math.max(m, c.speed), 0) * managerBoost(s);
}
