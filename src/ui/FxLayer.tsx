import { useEffect, useState } from 'react';
import { bus, type FxKind } from '../game/engine/emitter';

interface Floater { id: number; text: string; kind: FxKind; x: number; y: number }
interface ToastItem { id: number; text: string; tone: string; icon?: string }
interface Confetto { id: number; left: number; color: string; delay: number }

const KIND_COLOR: Record<FxKind, string> = {
  cash: 'text-emerald-300',
  xp: 'text-sky-300',
  gem: 'text-fuchsia-300',
  perfect: 'text-amber-300',
  golden: 'text-yellow-300',
  bad: 'text-rose-300',
  tip: 'text-emerald-200',
};

const CONFETTI_COLORS = ['#f97316', '#f7c948', '#4caf50', '#e0492f', '#38bdf8', '#a855f7'];

let seq = 0;
const nid = () => ++seq;

export function FxLayer() {
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confetti, setConfetti] = useState<Confetto[]>([]);
  const [levelUp, setLevelUp] = useState<number | null>(null);

  useEffect(() => {
    const offs = [
      bus.on('floatText', ({ text, kind }) => {
        const id = nid();
        const x = 50 + (Math.random() * 30 - 15);
        setFloaters((f) => [...f, { id, text, kind, x, y: 42 }]);
        setTimeout(() => setFloaters((f) => f.filter((i) => i.id !== id)), 1100);
      }),
      bus.on('toast', ({ text, tone = 'info', icon }) => {
        const id = nid();
        setToasts((t) => [...t, { id, text, tone, icon }].slice(-4));
        setTimeout(() => setToasts((t) => t.filter((i) => i.id !== id)), 2600);
      }),
      bus.on('confetti', ({ intensity = 1 }) => {
        const count = Math.round(30 * intensity);
        const pieces: Confetto[] = Array.from({ length: count }, () => ({
          id: nid(),
          left: Math.random() * 100,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          delay: Math.random() * 0.3,
        }));
        setConfetti((c) => [...c, ...pieces]);
        setTimeout(() => setConfetti((c) => c.filter((p) => !pieces.includes(p))), 2200);
      }),
      bus.on('levelUp', ({ level }) => {
        setLevelUp(level);
        setTimeout(() => setLevelUp(null), 1800);
      }),
    ];
    return () => offs.forEach((o) => o());
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-50 overflow-hidden">
      {/* Floating numbers */}
      {floaters.map((f) => (
        <div
          key={f.id}
          className={`animate-floatUp absolute -translate-x-1/2 text-xl font-extrabold drop-shadow ${KIND_COLOR[f.kind]}`}
          style={{ left: `${f.x}%`, top: `${f.y}%` }}
        >
          {f.text}
        </div>
      ))}

      {/* Confetti */}
      {confetti.map((c) => (
        <div
          key={c.id}
          className="absolute top-0 h-2 w-2 rounded-sm"
          style={{
            left: `${c.left}%`,
            backgroundColor: c.color,
            animation: `confettiFall 1.9s ${c.delay}s ease-in forwards`,
          }}
        />
      ))}

      {/* Level up banner */}
      {levelUp != null && (
        <div className="animate-pop absolute left-1/2 top-1/3 -translate-x-1/2 rounded-2xl border border-amber-300/50 bg-amber-500/20 px-6 py-4 text-center backdrop-blur-md">
          <div className="text-4xl">⭐</div>
          <div className="text-lg font-black text-amber-200">LEVEL {levelUp}!</div>
        </div>
      )}

      {/* Toasts */}
      <div className="absolute left-1/2 top-16 flex w-[88%] -translate-x-1/2 flex-col items-center gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-pop pointer-events-none w-full rounded-xl px-3 py-2 text-center text-sm font-bold shadow-lg backdrop-blur-md ${
              t.tone === 'good'
                ? 'bg-emerald-500/90 text-white'
                : t.tone === 'bad'
                  ? 'bg-rose-500/90 text-white'
                  : 'bg-slate-700/90 text-white'
            }`}
          >
            {t.icon ? `${t.icon} ` : ''}
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
