import { Gem, Pause, Play, FastForward } from 'lucide-react';
import { PHASE_LABEL, clockLabel } from '../../game/engine/clock';
import type { Speed } from '../../game/state/types';
import { getStore } from '../../game/state/store';
import { fx } from '../../game/engine/emitter';
import { useStore } from '../../hooks/useStore';
import { fmtCash, fmtNum } from '../format';
import { Bar, Stars } from '../kit';

function setSpeed(speed: Speed) {
  const s = getStore().getState();
  s.settings.speed = speed;
  s.settings.paused = speed === 0;
  fx.sfx('click', 0.4);
  getStore().emit();
}

export function TopBar() {
  const cash = useStore((s) => s.wallet.cash);
  const gems = useStore((s) => s.wallet.gems);
  const level = useStore((s) => s.wallet.level);
  const xp = useStore((s) => s.wallet.xp);
  const xpToNext = useStore((s) => s.wallet.xpToNext);
  const day = useStore((s) => s.time.day);
  const dayTime = useStore((s) => s.time.dayTime);
  const phase = useStore((s) => s.time.phase);
  const stars = useStore((s) => s.reputation.stars);
  const name = useStore((s) => s.restaurant.name);
  const speed = useStore((s) => s.settings.speed);

  return (
    <header className="z-30 shrink-0 px-3 pt-3">
      <div className="glass flex items-center justify-between rounded-2xl px-3 py-2">
        <div className="flex flex-col">
          <span className="text-[13px] font-black leading-tight">{name}</span>
          <div className="flex items-center gap-1">
            <Stars value={stars} size="text-xs" />
            <span className="text-[10px] text-white/50">{stars.toFixed(1)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-1">
            <span className="text-sm">💵</span>
            <span className="text-sm font-black text-emerald-300">{fmtCash(cash)}</span>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-fuchsia-500/15 px-2 py-1">
            <Gem size={13} className="text-fuchsia-300" />
            <span className="text-sm font-black text-fuchsia-200">{fmtNum(gems)}</span>
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-2">
        {/* Level + XP */}
        <div className="flex flex-1 items-center gap-2">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-500 text-xs font-black">
            {level}
          </div>
          <div className="flex-1">
            <Bar value={xp / xpToNext} color="bg-sky-400" height="h-1.5" />
          </div>
        </div>

        {/* Clock */}
        <div className="flex flex-col items-end">
          <span className="text-[11px] font-bold leading-tight">
            Day {day} · {clockLabel(dayTime)}
          </span>
          <span className="text-[10px] text-brand-300">{PHASE_LABEL[phase]}</span>
        </div>

        {/* Speed */}
        <div className="flex items-center gap-0.5 rounded-full bg-black/30 p-0.5">
          <SpeedBtn active={speed === 0} onClick={() => setSpeed(0)}>
            <Pause size={13} />
          </SpeedBtn>
          <SpeedBtn active={speed === 1} onClick={() => setSpeed(1)}>
            <Play size={13} />
          </SpeedBtn>
          <SpeedBtn active={speed === 2} onClick={() => setSpeed(2)}>
            <FastForward size={13} />
          </SpeedBtn>
          <SpeedBtn active={speed === 3} onClick={() => setSpeed(3)}>
            <span className="text-[10px] font-black">3×</span>
          </SpeedBtn>
        </div>
      </div>
    </header>
  );
}

function SpeedBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`btn-press grid h-7 w-7 place-items-center rounded-full ${active ? 'bg-brand-500 text-white' : 'text-white/60'}`}
    >
      {children}
    </button>
  );
}
