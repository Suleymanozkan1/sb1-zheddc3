import { BALANCE } from '../balance/constants';
import type { DayPhase, GameState } from '../state/types';

export function phaseForFrac(f: number): DayPhase {
  const p = BALANCE.openPhaseFrac;
  if (f < p.breakfast) return 'breakfast';
  if (f < p.lunch) return 'lunch';
  if (f < p.dinner) return 'dinner';
  return 'late';
}

/** Formats dayTime 0..1 as a clock label from 10:00 to 23:00. */
export function clockLabel(f: number): string {
  const openHour = 10;
  const closeHour = 23;
  const total = openHour + f * (closeHour - openHour);
  const h = Math.floor(total);
  const m = Math.floor((total - h) * 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

export const PHASE_LABEL: Record<DayPhase, string> = {
  breakfast: 'Morning',
  lunch: 'Lunch Rush',
  dinner: 'Dinner',
  late: 'Late Night',
  closed: 'Closed',
};

/** Popularity multiplier by phase — lunch & dinner are busiest. */
export function phaseTraffic(phase: DayPhase): number {
  switch (phase) {
    case 'breakfast': return 0.6;
    case 'lunch': return 1.35;
    case 'dinner': return 1.25;
    case 'late': return 0.75;
    default: return 0;
  }
}

/** Advances the day clock. Returns true on the frame the day rolls over. */
export function advanceClock(s: GameState, dt: number): boolean {
  const before = s.time.dayTime;
  s.time.dayTime = before + dt / BALANCE.dayLengthSec;
  if (s.time.dayTime >= 1) {
    s.time.dayTime = 0;
    s.time.day += 1;
    s.time.phase = 'breakfast';
    return true;
  }
  s.time.phase = phaseForFrac(s.time.dayTime);
  return false;
}
