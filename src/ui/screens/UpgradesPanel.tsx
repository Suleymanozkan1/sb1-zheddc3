import { Lock } from 'lucide-react';
import { UPGRADES } from '../../game/data/upgrades';
import { state } from '../../game/state/store';
import { buyUpgrade, canBuyUpgrade, nextUpgradeCost } from '../../game/systems/actions';
import { useTick } from '../../hooks/useStore';
import { act } from '../act';
import { fmtCash } from '../format';
import { Bar, Button, Pill, Sheet } from '../kit';

export function UpgradesPanel({ onClose }: { onClose: () => void }) {
  useTick();
  const s = state();

  return (
    <Sheet title="Upgrades" icon="⚙️" onClose={onClose}>
      <div className="flex flex-col gap-2">
        {UPGRADES.map((u) => {
          const level = s.upgrades[u.id] ?? 0;
          const maxed = level >= u.maxLevel;
          const locked = u.unlockLevel > s.wallet.level;
          const cost = nextUpgradeCost(s, u.id);
          const affordable = s.wallet.cash >= cost;
          return (
            <div key={u.id} className="glass flex items-center gap-3 rounded-2xl p-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-black/30 text-2xl">{u.emoji}</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-black">{u.name}</span>
                  <Pill className="bg-white/10">Lv.{level}/{u.maxLevel}</Pill>
                </div>
                <p className="text-[11px] leading-tight text-white/50">{u.description}</p>
                <p className="text-[11px] font-bold text-brand-300">{u.effectLabel(level)}</p>
                <Bar value={level / u.maxLevel} color="bg-brand-500" height="h-1" className="mt-1" />
              </div>
              {locked ? (
                <div className="flex flex-col items-center text-[10px] text-white/50">
                  <Lock size={16} />
                  <span>Lv.{u.unlockLevel}</span>
                </div>
              ) : maxed ? (
                <Pill className="bg-amber-400/20 text-amber-300">MAX</Pill>
              ) : (
                <Button
                  variant={affordable ? 'primary' : 'ghost'}
                  className="text-xs"
                  disabled={!affordable || !canBuyUpgrade(s, u.id)}
                  onClick={() => act(buyUpgrade, u.id)}
                >
                  {fmtCash(cost)}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}
