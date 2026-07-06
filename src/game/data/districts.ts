/**
 * Districts represent the empire-expansion axis. Opening a new district is the long-term
 * goal ("world's largest pizza empire"). The first is owned; the rest unlock by level/stars
 * and cost cash + gems to open. Each grants a permanent global bonus (the franchise effect).
 */

export interface DistrictDef {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  unlockLevel: number;
  unlockStars: number;
  openCost: { cash: number; gems: number };
  bonus: { spawnMul?: number; tipMul?: number; label: string };
}

export const DISTRICTS: DistrictDef[] = [
  { id: 'oldtown', name: 'Old Town', emoji: '🏘️', tagline: 'Where it all began.', unlockLevel: 1, unlockStars: 0, openCost: { cash: 0, gems: 0 }, bonus: { label: 'Home turf' } },
  { id: 'downtown', name: 'Downtown', emoji: '🏙️', tagline: 'Busy lunch crowds and big spenders.', unlockLevel: 5, unlockStars: 2, openCost: { cash: 2500, gems: 10 }, bonus: { spawnMul: 1.15, label: '+15% city-wide arrivals' } },
  { id: 'beach', name: 'Beachfront', emoji: '🏖️', tagline: 'Tourists tip generously in the sun.', unlockLevel: 9, unlockStars: 3, openCost: { cash: 8000, gems: 20 }, bonus: { tipMul: 1.2, label: '+20% tips empire-wide' } },
  { id: 'university', name: 'University', emoji: '🎓', tagline: 'Endless hungry students.', unlockLevel: 13, unlockStars: 3, openCost: { cash: 20000, gems: 30 }, bonus: { spawnMul: 1.25, label: '+25% arrivals' } },
  { id: 'luxury', name: 'Luxury District', emoji: '💎', tagline: 'Only the finest pizza will do.', unlockLevel: 18, unlockStars: 5, openCost: { cash: 60000, gems: 60 }, bonus: { tipMul: 1.4, label: '+40% tips' } },
];

export const DISTRICT_MAP: Record<string, DistrictDef> = Object.fromEntries(
  DISTRICTS.map((d) => [d.id, d]),
);
