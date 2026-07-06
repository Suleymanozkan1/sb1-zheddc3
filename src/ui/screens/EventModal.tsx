import { EVENT_MAP } from '../../game/data/events';
import { state } from '../../game/state/store';
import { effectiveEventCost, resolveEvent } from '../../game/systems/events';
import { useStore } from '../../hooks/useStore';
import { act } from '../act';
import { fmtCash } from '../format';
import { Button } from '../kit';

const TONE_RING: Record<string, string> = {
  good: 'border-emerald-400/40',
  bad: 'border-rose-400/40',
  neutral: 'border-sky-400/40',
};

export function EventModal() {
  const pending = useStore((s) => s.events.pending);
  if (!pending) return null;
  const def = EVENT_MAP[pending];
  if (!def) return null;
  const cash = state().wallet.cash;

  return (
    <div className="absolute inset-0 z-[55] grid place-items-center p-6" data-testid="event-modal">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className={`animate-pop relative w-full max-w-xs rounded-3xl border-2 bg-slate-900 p-5 text-center ${TONE_RING[def.tone]}`}>
        <div className="text-5xl">{def.emoji}</div>
        <h2 className="mt-2 text-lg font-black">{def.title}</h2>
        <p className="mt-1 text-sm text-white/60">{def.body}</p>
        <div className="mt-4 flex flex-col gap-2">
          {def.choices.map((c, i) => {
            const cost = effectiveEventCost(state(), c.cost);
            const tooPoor = cost > cash;
            return (
              <Button
                key={i}
                variant={c.tone === 'good' ? 'success' : c.tone === 'bad' ? 'ghost' : 'primary'}
                className="w-full"
                disabled={tooPoor}
                onClick={() => act(resolveEvent, pending, i)}
              >
                {c.label}
                {tooPoor && <span className="ml-1 text-[10px]">(need {fmtCash(cost)})</span>}
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
