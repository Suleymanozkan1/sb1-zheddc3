/** Pure factories for creating runtime entities (ids, customers, employees, orders). */

import { BALANCE } from './balance/constants';
import { clamp } from './balance/progression';
import { CUSTOMER_MAP, CUSTOMER_TYPES, type CustomerTypeDef } from './data/customerTypes';
import { EMPLOYEE_EMOJIS, FIRST_NAMES, ROLES, ROLE_MAP, TRAITS } from './data/employees';
import type { Customer, Employee, EmployeeRole, Order } from './state/types';

let _seq = 0;
export function uid(prefix = 'e'): string {
  _seq += 1;
  return `${prefix}${Date.now().toString(36)}${_seq.toString(36)}`;
}

export function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function pickWeighted<T extends { weight: number }>(items: T[]): T {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let r = Math.random() * total;
  for (const it of items) {
    r -= it.weight;
    if (r <= 0) return it;
  }
  return items[items.length - 1];
}

export function chance(p: number): boolean {
  return Math.random() < p;
}

/** Choose a customer type eligible at the current star rating. */
export function rollCustomerType(stars: number): CustomerTypeDef {
  const eligible = CUSTOMER_TYPES.filter((c) => (c.minStars ?? 0) <= stars);
  return pickWeighted(eligible);
}

export function makeCustomer(typeId: string, recipeId: string, basePrice: number): Customer {
  const def = CUSTOMER_MAP[typeId];
  const emoji = def.emojis[Math.floor(Math.random() * def.emojis.length)];
  const patienceMax = rand(def.patienceSec[0], def.patienceSec[1]);
  const budget = basePrice * rand(def.budgetMul[0], def.budgetMul[1]);
  return {
    id: uid('c'),
    typeId,
    name: def.label,
    emoji,
    stage: 'queued',
    tableId: null,
    recipeId,
    patience: 1,
    patienceMax,
    timer: 0,
    budget,
    vip: !!def.vip,
    servedQuality: null,
  };
}

/** Generate a hireable applicant of a given (optional) role and rough level. */
export function makeApplicant(level = 1, forcedRole?: EmployeeRole): Employee {
  const roleDef = forcedRole ? ROLE_MAP[forcedRole] : ROLES[Math.floor(Math.random() * ROLES.length)];
  const name = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const legendary = chance(0.06);
  const trait = TRAITS[Math.floor(Math.random() * TRAITS.length)];
  const trait2 = legendary ? TRAITS[Math.floor(Math.random() * TRAITS.length)] : null;
  const skillBase = clamp(0.35 + level * 0.05 + (legendary ? 0.3 : 0) + trait.skill + (trait2?.skill ?? 0));
  const speedBase = clamp(0.4 + level * 0.04 + (legendary ? 0.25 : 0) + trait.speed + (trait2?.speed ?? 0));
  const emoji = legendary ? '🧑‍🍳' : EMPLOYEE_EMOJIS[Math.floor(Math.random() * EMPLOYEE_EMOJIS.length)];
  const traits = [trait.label, ...(trait2 ? [trait2.label] : [])];
  if (legendary) traits.unshift('🌟 Legendary');
  return {
    id: uid('emp'),
    name: legendary ? `${name} ⭐` : name,
    emoji,
    role: roleDef.role,
    level,
    xp: 0,
    salary: Math.round(roleDef.baseSalary * (1 + (level - 1) * 0.25) * (legendary ? 1.8 : 1)),
    skill: skillBase,
    speed: speedBase,
    mood: 0.85,
    energy: 1,
    traits,
    legendary,
    station: null,
    hired: false,
  };
}

export function makeApplicantPool(size = BALANCE.applicantPoolSize, level = 1): Employee[] {
  return Array.from({ length: size }, () => makeApplicant(level));
}

export function makeOrder(customerId: string, recipeId: string): Order {
  return {
    id: uid('o'),
    customerId,
    recipeId,
    stage: 'pending',
    prepProgress: 0,
    ovenId: null,
    readyTimer: 0,
    quality: 0,
    ingredientFreshness: 1,
    chefSkill: 0.5,
  };
}
