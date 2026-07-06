/** Data-driven random & scheduled events with modifiers and optional player choices. */

export interface EventChoice {
  label: string;
  cost?: number; // cash cost
  // effect applied immediately when chosen
  effect: { rep?: number; cash?: number; gems?: number; repairOven?: boolean; buff?: EventBuff };
  tone: 'good' | 'bad' | 'neutral';
}

export interface EventBuff {
  spawnMul?: number; // multiplies customer arrival rate
  tipMul?: number;
  qualityMul?: number;
  durationSec: number;
}

export interface EventDef {
  id: string;
  title: string;
  emoji: string;
  tone: 'good' | 'bad' | 'neutral';
  body: string;
  minStars?: number;
  weight: number;
  choices: EventChoice[];
}

export const EVENTS: EventDef[] = [
  {
    id: 'rush_hour', title: 'Lunch Rush!', emoji: '🏃', tone: 'good',
    body: 'Word spread — a wave of hungry guests is heading your way!',
    weight: 20,
    choices: [
      { label: 'Bring it on! (+arrivals)', effect: { buff: { spawnMul: 2.0, durationSec: 40 } }, tone: 'good' },
    ],
  },
  {
    id: 'celebrity', title: 'Celebrity Sighting', emoji: '🌟', tone: 'good',
    body: 'A famous foodie just walked in and the cameras are rolling.',
    minStars: 3, weight: 8,
    choices: [
      { label: 'Roll out the red carpet', cost: 40, effect: { rep: 8, buff: { tipMul: 2, spawnMul: 1.5, durationSec: 30 } }, tone: 'good' },
      { label: 'Treat them normally', effect: { rep: 2 }, tone: 'neutral' },
    ],
  },
  {
    id: 'food_festival', title: 'Street Food Festival', emoji: '🎪', tone: 'good',
    body: 'The neighborhood festival is packed. Sponsor a stall?',
    weight: 10,
    choices: [
      { label: 'Sponsor a stall (−$120)', cost: 120, effect: { rep: 6, buff: { spawnMul: 1.8, durationSec: 60 } }, tone: 'good' },
      { label: 'Skip it', effect: {}, tone: 'neutral' },
    ],
  },
  {
    id: 'inspection', title: 'Health Inspection', emoji: '📋', tone: 'neutral',
    body: 'A surprise health inspector is here. Clean kitchen pays off.',
    weight: 12,
    choices: [
      { label: 'Bribe? No — pass honestly', effect: { rep: 4 }, tone: 'good' },
      { label: 'Rush the paperwork (−$60)', cost: 60, effect: { rep: 1 }, tone: 'neutral' },
    ],
  },
  {
    id: 'broken_oven', title: 'Oven Malfunction', emoji: '🧯', tone: 'bad',
    body: 'One of your ovens sputtered out mid-service!',
    weight: 12,
    choices: [
      { label: 'Emergency repair (−$90)', cost: 90, effect: { repairOven: true }, tone: 'good' },
      { label: 'Cook around it', effect: { rep: -3 }, tone: 'bad' },
    ],
  },
  {
    id: 'power_outage', title: 'Power Flicker', emoji: '💡', tone: 'bad',
    body: 'A brief outage slowed everything down.',
    weight: 8,
    choices: [
      { label: 'Fire up the generator (−$70)', cost: 70, effect: { buff: { qualityMul: 1, durationSec: 1 } }, tone: 'good' },
      { label: 'Wait it out', effect: { buff: { spawnMul: 0.5, qualityMul: 0.9, durationSec: 30 } }, tone: 'bad' },
    ],
  },
  {
    id: 'supplier_gift', title: 'Supplier Gift', emoji: '🎁', tone: 'good',
    body: 'A grateful supplier sent over a crate of premium ingredients!',
    weight: 9,
    choices: [
      { label: 'Thank them', effect: { cash: 60, gems: 2 }, tone: 'good' },
    ],
  },
  {
    id: 'viral_post', title: 'Gone Viral!', emoji: '📱', tone: 'good',
    body: 'A photo of your pizza is blowing up online.',
    minStars: 2, weight: 8,
    choices: [
      { label: 'Ride the wave', effect: { rep: 5, buff: { spawnMul: 1.6, durationSec: 45 } }, tone: 'good' },
    ],
  },
];

export const EVENT_MAP: Record<string, EventDef> = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
