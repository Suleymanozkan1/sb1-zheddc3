/**
 * Self-contained audio: all SFX are synthesized with the Web Audio API — zero asset files,
 * so nothing to download and it works offline. Subscribes to the game event bus.
 */

import { bus, type SfxName } from '../game/engine/emitter';

type Voice = { freqs: number[]; type: OscillatorType; dur: number; gain: number; slide?: number; noise?: boolean };

const VOICES: Record<SfxName, Voice> = {
  click: { freqs: [600], type: 'square', dur: 0.05, gain: 0.15 },
  seat: { freqs: [420, 540], type: 'sine', dur: 0.12, gain: 0.18 },
  order: { freqs: [520], type: 'triangle', dur: 0.09, gain: 0.18 },
  prep: { freqs: [300], type: 'square', dur: 0.06, gain: 0.12, noise: true },
  ovenIn: { freqs: [340, 220], type: 'sine', dur: 0.16, gain: 0.16, slide: 1 },
  ding: { freqs: [880, 1320], type: 'sine', dur: 0.35, gain: 0.2 },
  cut: { freqs: [1200], type: 'square', dur: 0.05, gain: 0.12, noise: true },
  serve: { freqs: [660, 880], type: 'triangle', dur: 0.14, gain: 0.18 },
  cash: { freqs: [990, 1320], type: 'square', dur: 0.16, gain: 0.2 },
  tip: { freqs: [1200, 1600], type: 'sine', dur: 0.12, gain: 0.16 },
  clean: { freqs: [800], type: 'triangle', dur: 0.12, gain: 0.12, noise: true },
  error: { freqs: [200, 120], type: 'sawtooth', dur: 0.2, gain: 0.16, slide: 1 },
  purchase: { freqs: [520, 780], type: 'square', dur: 0.16, gain: 0.2 },
  levelUp: { freqs: [523, 659, 784, 1046], type: 'square', dur: 0.5, gain: 0.2 },
  unlock: { freqs: [660, 880, 1100], type: 'triangle', dur: 0.3, gain: 0.2 },
  perfect: { freqs: [784, 1046, 1318], type: 'sine', dur: 0.35, gain: 0.22 },
  golden: { freqs: [523, 659, 784, 1046, 1318, 1568], type: 'sine', dur: 0.7, gain: 0.24 },
  walkout: { freqs: [220, 160], type: 'sawtooth', dur: 0.3, gain: 0.18, slide: 1 },
};

class AudioManager {
  private ctx: AudioContext | null = null;
  private isMuted: () => boolean = () => false;
  private unsub: (() => void) | null = null;

  init(isMuted: () => boolean): void {
    this.isMuted = isMuted;
    this.unsub?.();
    this.unsub = bus.on('sfx', ({ name, volume }) => this.play(name, volume ?? 1));
    // Resume the context on the first user gesture (autoplay policy).
    const resume = () => {
      this.ensure();
      this.ctx?.resume();
      window.removeEventListener('pointerdown', resume);
      window.removeEventListener('keydown', resume);
    };
    window.addEventListener('pointerdown', resume);
    window.addEventListener('keydown', resume);
  }

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    return this.ctx;
  }

  private play(name: SfxName, volume: number): void {
    if (this.isMuted()) return;
    const ctx = this.ensure();
    if (!ctx || ctx.state === 'suspended') return;
    const v = VOICES[name];
    if (!v) return;

    const now = ctx.currentTime;
    const step = v.dur / Math.max(1, v.freqs.length);
    v.freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = v.type;
      const start = now + (v.freqs.length > 1 && !v.slide ? i * step : 0);
      const dur = v.slide || v.freqs.length === 1 ? v.dur : step * 1.4;
      osc.frequency.setValueAtTime(f, start);
      if (v.slide && v.freqs.length > 1 && i === 0) {
        osc.frequency.exponentialRampToValueAtTime(v.freqs[1], start + v.dur);
      }
      const peak = v.gain * volume;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
      if (v.slide) return; // single sweep
    });
  }
}

export const audio = new AudioManager();
