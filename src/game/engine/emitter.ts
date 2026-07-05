/**
 * Tiny typed event bus used to decouple the pure simulation from React / audio / VFX.
 * Systems emit transient events (sound, floating text, toasts) without holding UI refs.
 */

export type FxKind = 'cash' | 'xp' | 'gem' | 'perfect' | 'golden' | 'bad' | 'tip';

export interface GameEvents {
  sfx: { name: SfxName; volume?: number };
  floatText: { text: string; kind: FxKind; x?: number; y?: number };
  toast: { text: string; tone?: 'good' | 'bad' | 'info'; icon?: string };
  confetti: { intensity?: number };
  levelUp: { level: number };
  eventPopup: { eventId: string };
  screenShake: { intensity?: number };
}

export type SfxName =
  | 'click'
  | 'seat'
  | 'order'
  | 'prep'
  | 'ovenIn'
  | 'ding'
  | 'cut'
  | 'serve'
  | 'cash'
  | 'tip'
  | 'clean'
  | 'error'
  | 'purchase'
  | 'levelUp'
  | 'unlock'
  | 'perfect'
  | 'golden'
  | 'walkout';

type Handler<K extends keyof GameEvents> = (payload: GameEvents[K]) => void;

class Emitter {
  private handlers: { [K in keyof GameEvents]?: Set<Handler<K>> } = {};

  on<K extends keyof GameEvents>(event: K, handler: Handler<K>): () => void {
    let set = this.handlers[event] as Set<Handler<K>> | undefined;
    if (!set) {
      set = new Set<Handler<K>>();
      (this.handlers as Record<K, Set<Handler<K>>>)[event] = set;
    }
    set.add(handler);
    return () => set!.delete(handler);
  }

  emit<K extends keyof GameEvents>(event: K, payload: GameEvents[K]): void {
    this.handlers[event]?.forEach((h) => (h as Handler<K>)(payload));
  }
}

export const bus = new Emitter();

/** Convenience helpers so systems read cleanly. */
export const fx = {
  sfx: (name: SfxName, volume?: number) => bus.emit('sfx', { name, volume }),
  float: (text: string, kind: FxKind = 'cash') => bus.emit('floatText', { text, kind }),
  toast: (text: string, tone: 'good' | 'bad' | 'info' = 'info', icon?: string) =>
    bus.emit('toast', { text, tone, icon }),
  confetti: (intensity = 1) => bus.emit('confetti', { intensity }),
  levelUp: (level: number) => bus.emit('levelUp', { level }),
  shake: (intensity = 1) => bus.emit('screenShake', { intensity }),
};
