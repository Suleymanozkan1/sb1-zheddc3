# 🍕 Pizza Empire Tycoon

A juicy, mobile-first **restaurant management + idle tycoon** game. Start with a tiny
run-down pizzeria and grow it into a global pizza empire — seat guests, cook quality-scored
pizzas, hire and train staff, upgrade your kitchen, build your reputation, and expand across
the city.

Built as a self-contained **React + Vite + TypeScript + Tailwind** web app (portrait /
mobile-first). No backend, no external assets — SFX are synthesized with the Web Audio API and
progress auto-saves to `localStorage`. Ready to wrap for Android/iOS with Capacitor later.

## Play

```bash
npm install
npm run dev        # open the printed URL; use device mode / a narrow window for portrait
```

`npm run build` produces a production bundle; `npm run lint` checks the code.

## Core loop

Customers arrive → **tap to seat** them (or a waiter auto-seats) → they order → the kitchen
preps & bakes (quality depends on ingredient freshness, chef skill, oven tier & timing) →
**tap the ready pizza to serve** (or a chef auto-serves) → they pay + tip → **tap the dirty
table to clean** it. Earn cash & XP, level up to unlock recipes and locations, and reinvest.

Hiring a **Chef / Waiter / Cleaner / Cashier / Manager** automates each step — the game shifts
from active tapping toward relaxing idle management as you grow. Idle earnings accrue while away.

## Systems

Tick engine & day/night clock · customer AI with distinct personalities, patience & reviews ·
quality-scored cooking (undercooked → burned → **perfect** → **golden**) · data-driven recipes ·
ingredient economy with freshness, spoilage, fluctuating market prices & suppliers · employees
(skill/mood/energy, training, promotion, resignation) · full economy with daily P&L · reputation
(star rating, sub-scores, live reviews) · upgrades · random & scheduled events · quests ·
achievements · district-based empire expansion · offline/idle progression · versioned save ·
synthesized audio · localization-ready strings.

## Architecture

Game logic is **pure TypeScript**, fully decoupled from React:

```
src/game/
  data/       content catalogs (recipes, ingredients, upgrades, employees, events, quests…)
  balance/    all tunable numbers & progression curves
  state/      GameState types, initial state, tiny pub/sub store
  engine/     fixed-timestep tick loop, clock, event bus
  systems/    pure (state, dt) => mutation functions per subsystem
  save/       versioned localStorage persistence
src/audio/    Web Audio SFX manager
src/i18n/     string table + t()
src/ui/       React kit, HUD, floor view, panels — renders state & dispatches intents
```

The simulation runs at 60fps on `requestAnimationFrame` and mutates one `GameState` in place;
React subscribes through `useStore(selector)` and only re-renders changed slices, while the live
floor refreshes at ~15fps.

## Roadmap (not yet built)

This is a deep, playable vertical slice. Larger breadth items — most needing a backend — are
future work: competitor AI economy, delivery routing & vehicles, a full open-world city map,
marketing campaigns, weather, guilds / co-op / leaderboards, live-ops, a cosmetics store &
season pass, and an analytics pipeline. The district-expansion system stands in for the
"franchise empire" fantasy today.
