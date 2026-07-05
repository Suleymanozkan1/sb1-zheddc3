import { INGREDIENTS, INGREDIENT_MAP } from '../../game/data/ingredients';
import { restock, restockCost } from '../../game/systems/inventory';
import { state } from '../../game/state/store';
import { useTick } from '../../hooks/useStore';
import { act } from '../act';
import { fmtCash } from '../format';
import { Bar, Button, Pill, Sheet } from '../kit';

const SUPPLIER_STYLE: Record<string, string> = {
  local: 'bg-emerald-500/20 text-emerald-300',
  premium: 'bg-sky-500/20 text-sky-300',
  import: 'bg-fuchsia-500/20 text-fuchsia-300',
};

export function MarketPanel({ onClose }: { onClose: () => void }) {
  useTick();
  const s = state();

  return (
    <Sheet title="Market & Pantry" icon="🛒" onClose={onClose}>
      <p className="mb-3 text-xs text-white/50">
        Buy ingredients in bulk for a discount. Freshness fades daily — cold storage helps.
      </p>
      <div className="flex flex-col gap-2">
        {INGREDIENTS.map((def) => {
          const item = s.inventory[def.id];
          const full = item.qty >= def.storageMax;
          const buy10 = Math.min(10, def.storageMax - item.qty);
          const fillQty = def.storageMax - item.qty;
          const cost10 = restockCost(s, def.id, buy10 || 10);
          const costFill = restockCost(s, def.id, fillQty || 1);
          return (
            <div key={def.id} className="glass flex items-center gap-3 rounded-2xl p-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-black/30 text-2xl">{def.emoji}</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-black">{def.name}</span>
                  <Pill className={SUPPLIER_STYLE[def.supplier]}>{def.supplier}</Pill>
                  {def.luxury && <Pill className="bg-amber-400/20 text-amber-300">luxury</Pill>}
                </div>
                <div className="text-[11px] text-white/50">
                  {item.qty}/{def.storageMax} · {fmtCash(item.marketPrice)}/unit
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[9px] text-white/40">fresh</span>
                  <Bar value={item.freshness} color={item.freshness > 0.5 ? 'bg-emerald-400' : 'bg-amber-400'} height="h-1" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <Button
                  variant="ghost"
                  className="px-2 py-1 text-[11px]"
                  disabled={full || s.wallet.cash < cost10}
                  onClick={() => act(restock, def.id, 10)}
                >
                  +10 · {fmtCash(cost10)}
                </Button>
                <Button
                  variant="primary"
                  className="px-2 py-1 text-[11px]"
                  disabled={full || s.wallet.cash < costFill}
                  onClick={() => act(restock, def.id, fillQty)}
                >
                  Fill · {fmtCash(costFill)}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-center text-[10px] text-white/40">
        Tip: guests can only order pizzas you can actually cook — keep {INGREDIENT_MAP.dough.emoji} dough &{' '}
        {INGREDIENT_MAP.mozzarella.emoji} cheese in stock!
      </p>
    </Sheet>
  );
}
