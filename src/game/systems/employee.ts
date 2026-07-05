import { BALANCE } from '../balance/constants';
import { clamp } from '../balance/progression';
import { ROLE_MAP } from '../data/employees';
import { fx } from '../engine/emitter';
import { chance } from '../factory';
import type { GameState } from '../state/types';
import { spend } from './economy';

/** Per-frame upkeep: energy drain, passive XP, mood drift. */
export function tickEmployees(s: GameState, dt: number): void {
  const busy = s.queue.length + s.customers.length + s.orders.length > 0;
  for (const e of s.employees) {
    if (busy) {
      e.energy = clamp(e.energy - BALANCE.energyDrainPerSec * dt);
      e.xp += dt * (busy ? 1 : 0);
    } else {
      e.energy = clamp(e.energy + BALANCE.energyRestPerSec * dt);
    }
    // mood eases toward a target driven by energy
    const moodTarget = 0.35 + e.energy * 0.6;
    e.mood = clamp(e.mood + (moodTarget - e.mood) * BALANCE.moodDriftPerSec * dt);

    // passive on-the-job leveling
    const need = e.level * 80;
    if (e.xp >= need) {
      e.xp -= need;
      e.level += 1;
      e.skill = clamp(e.skill + 0.025);
      e.speed = clamp(e.speed + 0.015);
      e.salary = Math.round(e.salary * 1.08);
      fx.toast(`${e.name} reached Lv.${e.level}!`, 'good', e.emoji);
    }
  }
}

/** Overnight: staff rest and unhappy staff may quit. */
export function restEmployees(s: GameState): void {
  for (const e of s.employees) e.energy = 1;
  const leaving = s.employees.filter((e) => e.mood < BALANCE.resignMoodThreshold && chance(0.5));
  for (const e of leaving) {
    s.employees = s.employees.filter((x) => x.id !== e.id);
    fx.toast(`${e.name} resigned — improve morale!`, 'bad', '📄');
  }
}

export function hireApplicant(s: GameState, id: string): boolean {
  const applicant = s.applicants.find((a) => a.id === id);
  if (!applicant) return false;
  const signingFee = applicant.salary;
  if (!spend(s, signingFee)) return false;
  applicant.hired = true;
  applicant.station = ROLE_MAP[applicant.role].station;
  s.employees.push(applicant);
  s.applicants = s.applicants.filter((a) => a.id !== id);
  fx.sfx('purchase');
  fx.confetti(0.6);
  fx.toast(`Hired ${applicant.name}!`, 'good', applicant.emoji);
  return true;
}

export function trainEmployee(s: GameState, id: string): boolean {
  const e = s.employees.find((x) => x.id === id);
  if (!e) return false;
  const cost = BALANCE.trainCostPerLevel * e.level;
  if (!spend(s, cost)) return false;
  e.skill = clamp(e.skill + BALANCE.trainSkillGain);
  e.speed = clamp(e.speed + BALANCE.trainSkillGain * 0.6);
  e.level += 1;
  e.mood = clamp(e.mood + 0.1);
  e.salary = Math.round(e.salary * 1.15);
  fx.sfx('levelUp');
  fx.toast(`${e.name} trained to Lv.${e.level}`, 'good', '📈');
  return true;
}

export function fireEmployee(s: GameState, id: string): boolean {
  const e = s.employees.find((x) => x.id === id);
  if (!e) return false;
  s.employees = s.employees.filter((x) => x.id !== id);
  fx.toast(`${e.name} was let go.`, 'info', '👋');
  return true;
}
