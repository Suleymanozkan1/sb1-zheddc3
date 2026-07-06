import { useState } from 'react';
import { ACHIEVEMENTS } from '../../game/data/achievements';
import { DIFFICULTIES, type Difficulty } from '../../game/data/difficulty';
import { DISTRICTS, DISTRICT_MAP } from '../../game/data/districts';
import { QUEST_MAP } from '../../game/data/quests';
import { fx } from '../../game/engine/emitter';
import { getStore, state } from '../../game/state/store';
import { canOpenDistrict, openDistrict, setDifficulty } from '../../game/systems/actions';
import { claimQuest } from '../../game/systems/quests';
import { resetGame } from '../../game/save/saveSystem';
import { useTick } from '../../hooks/useStore';
import { act } from '../act';
import { fmtCash } from '../format';
import { Bar, Button, Card, Pill, Sheet, Stars } from '../kit';

type Tab = 'quests' | 'reviews' | 'empire' | 'settings';
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'quests', label: 'Quests', icon: '🎯' },
  { id: 'reviews', label: 'Reviews', icon: '⭐' },
  { id: 'empire', label: 'Empire', icon: '🌍' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

export function MorePanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('quests');
  useTick();

  return (
    <Sheet title="More" icon="✨" onClose={onClose}>
      <div className="mb-3 flex gap-1 rounded-xl bg-black/30 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`btn-press flex-1 rounded-lg py-1.5 text-xs font-bold ${tab === t.id ? 'bg-brand-500 text-white' : 'text-white/60'}`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>
      {tab === 'quests' && <QuestsTab />}
      {tab === 'reviews' && <ReviewsTab />}
      {tab === 'empire' && <EmpireTab />}
      {tab === 'settings' && <SettingsTab />}
    </Sheet>
  );
}

function QuestsTab() {
  const s = state();
  return (
    <div className="flex flex-col gap-2">
      {s.quests.map((q) => {
        const def = QUEST_MAP[q.id];
        return (
          <Card key={q.id} className={q.claimed ? 'opacity-50' : ''}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-black">{def.title}</span>
              <span className="text-[10px] text-white/50">
                {Math.floor(q.progress)}/{q.target}
              </span>
            </div>
            <p className="text-[11px] text-white/50">{def.desc}</p>
            <Bar value={q.progress / q.target} color="bg-emerald-400" height="h-1.5" className="my-1.5" />
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-amber-300">
                {def.reward.cash ? `${fmtCash(def.reward.cash)} ` : ''}
                {def.reward.gems ? `💎${def.reward.gems} ` : ''}
                {def.reward.xp ? `✦${def.reward.xp}xp` : ''}
              </span>
              {q.claimed ? (
                <Pill className="bg-white/10">Claimed</Pill>
              ) : (
                <Button variant="gold" className="px-3 py-1 text-xs" disabled={!q.done} onClick={() => act(claimQuest, q.id)}>
                  {q.done ? 'Claim 🎁' : 'In progress'}
                </Button>
              )}
            </div>
          </Card>
        );
      })}

      <h3 className="mt-3 text-sm font-black">Achievements 🏆</h3>
      <div className="grid grid-cols-2 gap-2">
        {ACHIEVEMENTS.map((a) => {
          const st = s.achievements[a.id];
          return (
            <div key={a.id} className={`glass rounded-xl p-2 ${st?.unlocked ? '' : 'opacity-50'}`}>
              <div className="flex items-center gap-1.5">
                <span className="text-lg">{a.emoji}</span>
                <span className="truncate text-[11px] font-black">{a.title}</span>
              </div>
              <p className="text-[10px] text-white/50">{a.desc}</p>
              <Bar value={(st?.progress ?? 0) / a.target} color="bg-amber-400" height="h-1" className="mt-1" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ReviewsTab() {
  const s = state();
  const sub = s.reputation.sub;
  const rows: [string, number, string][] = [
    ['🍕 Food', sub.food, 'bg-emerald-400'],
    ['🛎️ Service', sub.service, 'bg-sky-400'],
    ['⚡ Speed', sub.speed, 'bg-amber-400'],
    ['✨ Cleanliness', sub.cleanliness, 'bg-fuchsia-400'],
  ];
  return (
    <div>
      <Card className="mb-3 items-center text-center">
        <div className="text-4xl font-black text-amber-300">{s.reputation.stars.toFixed(1)}</div>
        <Stars value={s.reputation.stars} size="text-lg" />
        <div className="mt-1 text-[11px] text-white/50">{s.reputation.reviews.length} reviews · trending {s.reputation.trending.toFixed(1)}🔥</div>
      </Card>
      <div className="mb-3 grid grid-cols-2 gap-2">
        {rows.map(([label, val, color]) => (
          <div key={label} className="glass rounded-xl p-2">
            <div className="mb-1 flex justify-between text-[11px]">
              <span>{label}</span>
              <span className="text-white/50">{Math.round(val * 100)}%</span>
            </div>
            <Bar value={val} color={color} height="h-1.5" />
          </div>
        ))}
      </div>
      <h3 className="mb-2 text-sm font-black">Latest Reviews</h3>
      {s.reputation.reviews.length === 0 ? (
        <p className="rounded-xl bg-black/20 p-3 text-center text-xs text-white/40">No reviews yet — serve some guests!</p>
      ) : (
        <div className="flex flex-col gap-2">
          {s.reputation.reviews.slice(0, 12).map((r) => (
            <div key={r.id} className="glass rounded-xl p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">{r.author}</span>
                <Stars value={r.stars} size="text-[11px]" />
              </div>
              <p className="text-[12px] text-white/70">{r.text}</p>
              <span className="text-[9px] text-white/30">Day {r.day}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EmpireTab() {
  const s = state();
  return (
    <div>
      <h3 className="mb-2 text-sm font-black">Locations 🏙️</h3>
      <div className="flex flex-col gap-2">
        {DISTRICTS.map((d) => {
          const owned = s.ownedDistricts.includes(d.id);
          const unlocked = s.unlockedDistricts.includes(d.id);
          const canOpen = canOpenDistrict(s, d.id);
          return (
            <div key={d.id} className={`glass flex items-center gap-3 rounded-2xl p-3 ${!unlocked ? 'opacity-50' : ''}`}>
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-black/30 text-2xl">{d.emoji}</div>
              <div className="min-w-0 flex-1">
                <span className="text-sm font-black">{d.name}</span>
                <p className="text-[11px] text-white/50">{d.tagline}</p>
                <p className="text-[11px] font-bold text-brand-300">{DISTRICT_MAP[d.id].bonus.label}</p>
              </div>
              {owned ? (
                <Pill className="bg-emerald-500/20 text-emerald-300">Owned</Pill>
              ) : canOpen ? (
                <Button variant="gold" className="px-3 py-1 text-xs" onClick={() => act(openDistrict, d.id)}>
                  {fmtCash(d.openCost.cash)} · 💎{d.openCost.gems}
                </Button>
              ) : (
                <div className="text-right text-[10px] text-white/50">
                  <div>Lv.{d.unlockLevel}</div>
                  <div>{d.unlockStars}★</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <h3 className="mb-2 mt-4 text-sm font-black">Recent Days 📊</h3>
      {s.finance.history.length === 0 ? (
        <p className="rounded-xl bg-black/20 p-3 text-center text-xs text-white/40">Finish a day to see your P&L.</p>
      ) : (
        <div className="flex flex-col gap-1">
          {s.finance.history.slice(-6).reverse().map((h) => (
            <div key={h.day} className="glass flex items-center justify-between rounded-xl px-3 py-2 text-xs">
              <span className="font-bold">Day {h.day}</span>
              <span className="text-emerald-300">+{fmtCash(h.revenue)}</span>
              <span className="text-rose-300">-{fmtCash(h.expenses)}</span>
              <span className={h.profit >= 0 ? 'font-black text-emerald-300' : 'font-black text-rose-300'}>
                {h.profit >= 0 ? '+' : ''}{fmtCash(h.profit)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SettingsTab() {
  const s = state();
  const toggle = (key: 'muted' | 'reducedMotion' | 'largeTap') => {
    s.settings[key] = !s.settings[key];
    fx.sfx('click', 0.4);
    getStore().emit();
  };
  const rows: [string, 'muted' | 'reducedMotion' | 'largeTap', boolean][] = [
    ['🔊 Sound Effects', 'muted', !s.settings.muted],
    ['🎬 Reduced Motion', 'reducedMotion', s.settings.reducedMotion],
    ['👆 Large Tap Targets', 'largeTap', s.settings.largeTap],
  ];
  const difficulty = s.settings.difficulty;
  const diffMod = DIFFICULTIES[difficulty];
  return (
    <div className="flex flex-col gap-2">
      <div className="glass rounded-2xl p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-black">🎚️ Difficulty</span>
          <span className="text-[11px] text-brand-300">{diffMod.label}</span>
        </div>
        <div className="flex gap-1 rounded-xl bg-black/30 p-1">
          {(Object.keys(DIFFICULTIES) as Difficulty[]).map((id) => (
            <button
              key={id}
              onClick={() => act(setDifficulty, id)}
              className={`btn-press flex-1 rounded-lg py-1.5 text-xs font-bold ${
                difficulty === id ? 'bg-brand-500 text-white' : 'text-white/60'
              }`}
            >
              {DIFFICULTIES[id].label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-tight text-white/50">{diffMod.blurb}</p>
        <p className="mt-1 text-[10px] text-white/35">
          Easier modes add ovens & tables, stretch patience, and lighten costs. Switching keeps any
          equipment you already own.
        </p>
      </div>

      {rows.map(([label, key, on]) => (
        <button
          key={key}
          onClick={() => toggle(key)}
          className="glass btn-press flex items-center justify-between rounded-2xl p-3 text-sm font-bold"
        >
          <span>{label}</span>
          <span className={`grid h-6 w-11 items-center rounded-full px-0.5 ${on ? 'bg-emerald-500' : 'bg-white/15'}`}>
            <span className={`h-5 w-5 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} />
          </span>
        </button>
      ))}
      <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-950/20 p-3">
        <p className="mb-2 text-xs text-white/60">Danger zone — this erases all progress.</p>
        <Button
          variant="danger"
          className="w-full"
          onClick={() => {
            if (confirm('Reset all progress? This cannot be undone.')) {
              resetGame();
              location.reload();
            }
          }}
        >
          Reset Game
        </Button>
      </div>
      <p className="mt-3 text-center text-[10px] text-white/30">Pizza Empire Tycoon · v1.0 · auto-saves every few seconds</p>
    </div>
  );
}
