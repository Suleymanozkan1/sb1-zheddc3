import { BALANCE } from '../balance/constants';
import type { Store } from '../state/store';
import type { GameState } from '../state/types';
import { tickAchievements } from '../systems/achievements';
import { tickCustomers, tickSpawns } from '../systems/customer';
import { endDay } from '../systems/economy';
import { restEmployees, tickEmployees } from '../systems/employee';
import { maybeBreakOven, tickEvents } from '../systems/events';
import { applySpoilage, fluctuateMarket } from '../systems/inventory';
import { tickKitchen } from '../systems/kitchen';
import { tickQuests } from '../systems/quests';
import { tickReputation } from '../systems/reputation';
import { checkDistrictUnlocks, checkRecipeUnlocks } from '../systems/unlocks';
import { advanceClock } from './clock';

const MAX_FRAME_DT = 0.1; // clamp to avoid huge catch-up steps after a stall
const EMIT_INTERVAL = 1 / 15; // React refresh cadence (real seconds)

export class Engine {
  private raf = 0;
  private last = 0;
  private emitAcc = 0;
  private saveAcc = 0;
  private running = false;

  constructor(private store: Store, private onAutosave: (s: GameState) => void) {}

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private frame = (now: number): void => {
    if (!this.running) return;
    const realDt = Math.min((now - this.last) / 1000, MAX_FRAME_DT);
    this.last = now;

    const s = this.store.getState();
    if (!s.settings.paused && s.settings.speed > 0) {
      this.tick(s, realDt * s.settings.speed);
    }
    s.meta.lastRealTime = Date.now();

    // Throttle React notifications.
    this.emitAcc += realDt;
    if (this.emitAcc >= EMIT_INTERVAL) {
      this.emitAcc = 0;
      this.store.emit();
    }

    // Autosave on a real-time cadence.
    this.saveAcc += realDt;
    if (this.saveAcc >= BALANCE.autosaveIntervalSec) {
      this.saveAcc = 0;
      this.onAutosave(s);
    }

    this.raf = requestAnimationFrame(this.frame);
  };

  /** One simulation step. `dt` already includes the speed multiplier. */
  private tick(s: GameState, dt: number): void {
    s.time.gameSeconds += dt;
    const rolledOver = advanceClock(s, dt);

    tickEvents(s, dt);
    tickSpawns(s, dt);
    tickCustomers(s, dt);
    tickKitchen(s, dt);
    tickEmployees(s, dt);
    tickReputation(s, dt);
    tickQuests(s);
    tickAchievements(s);

    if (rolledOver) this.onDayRollover(s);
  }

  private onDayRollover(s: GameState): void {
    applySpoilage(s, 1);
    fluctuateMarket(s);
    endDay(s);
    restEmployees(s);
    maybeBreakOven(s);
    checkRecipeUnlocks(s);
    checkDistrictUnlocks(s);
    this.onAutosave(s);
    this.store.emit();
  }
}
