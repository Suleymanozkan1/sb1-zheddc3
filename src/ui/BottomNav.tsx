import { BookOpen, Sparkles, Store, Users, Wrench } from 'lucide-react';
import { fx } from '../game/engine/emitter';
import { useStore } from '../hooks/useStore';

export type PanelId = 'menu' | 'staff' | 'upgrades' | 'market' | 'more';

const ITEMS: { id: PanelId; label: string; Icon: typeof Store }[] = [
  { id: 'menu', label: 'Menu', Icon: BookOpen },
  { id: 'market', label: 'Market', Icon: Store },
  { id: 'upgrades', label: 'Upgrade', Icon: Wrench },
  { id: 'staff', label: 'Staff', Icon: Users },
  { id: 'more', label: 'More', Icon: Sparkles },
];

export function BottomNav({ active, onSelect }: { active: PanelId | null; onSelect: (id: PanelId) => void }) {
  // badge counts: claimable quests + open applicants signal
  const claimable = useStore((s) => s.quests.filter((q) => q.done && !q.claimed).length);

  return (
    <nav
      className="relative z-[45] shrink-0 border-t border-white/10 bg-slate-900/95 px-2 pb-[calc(var(--safe-bottom)+6px)] pt-2 backdrop-blur-lg"
    >
      <div className="flex items-stretch justify-around">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => {
                fx.sfx('click', 0.4);
                onSelect(id);
              }}
              className={`btn-press relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 ${
                isActive ? 'text-brand-400' : 'text-white/50'
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.6 : 2} />
              <span className="text-[10px] font-bold">{label}</span>
              {id === 'more' && claimable > 0 && (
                <span className="absolute right-3 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">
                  {claimable}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
