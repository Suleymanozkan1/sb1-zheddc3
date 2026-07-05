import { Check, Lock } from 'lucide-react';
import { ingredient } from '../../game/data/ingredients';
import { RECIPES, TIER_COLOR } from '../../game/data/recipes';
import { toggleMenuRecipe } from '../../game/systems/actions';
import { hasIngredients } from '../../game/systems/inventory';
import { state } from '../../game/state/store';
import { useStore } from '../../hooks/useStore';
import { act } from '../act';
import { Pill, Sheet } from '../kit';

export function MenuPanel({ onClose }: { onClose: () => void }) {
  const menu = useStore((s) => s.menu.join(','));
  const unlocked = useStore((s) => s.unlockedRecipes.join(','));
  const level = useStore((s) => s.wallet.level);
  const stars = useStore((s) => s.reputation.stars);
  const menuSet = new Set(menu ? menu.split(',') : []);
  const unlockedSet = new Set(unlocked ? unlocked.split(',') : []);

  return (
    <Sheet title="Menu & Recipes" icon="📖" onClose={onClose}>
      <p className="mb-3 text-xs text-white/50">
        Toggle up to 8 pizzas onto your menu. Guests order what’s available and what you can cook.
      </p>
      <div className="flex flex-col gap-2">
        {RECIPES.map((r) => {
          const isUnlocked = unlockedSet.has(r.id);
          const onMenu = menuSet.has(r.id);
          const cookable = hasIngredients(state(), r);
          return (
            <div
              key={r.id}
              className={`glass flex items-center gap-3 rounded-2xl p-3 ${!isUnlocked ? 'opacity-60' : ''}`}
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-black/30 text-2xl">{r.emoji}</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`truncate text-sm font-black ${TIER_COLOR[r.tier]}`}>{r.name}</span>
                  <Pill className="bg-white/10 uppercase">{r.tier}</Pill>
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-sm">
                  {r.ingredients.map((ing) => (
                    <span key={ing.id} title={ingredient(ing.id).name} className="text-xs">
                      {ingredient(ing.id).emoji}
                    </span>
                  ))}
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-300">${r.price} · {isUnlocked && !cookable ? 'out of stock' : `sells for $${r.price}`}</div>
              </div>

              {isUnlocked ? (
                <button
                  onClick={() => act(toggleMenuRecipe, r.id)}
                  className={`btn-press grid h-9 w-9 place-items-center rounded-full ${
                    onMenu ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white/50'
                  }`}
                >
                  <Check size={18} />
                </button>
              ) : (
                <div className="flex flex-col items-end text-[10px] text-white/50">
                  <Lock size={14} />
                  <span>Lv.{r.unlockLevel}</span>
                  {r.unlockStars ? <span>{r.unlockStars}★</span> : null}
                  {level >= r.unlockLevel && stars < (r.unlockStars ?? 0) && <span className="text-amber-300">need ★</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}
