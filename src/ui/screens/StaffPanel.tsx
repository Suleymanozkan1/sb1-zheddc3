import { BALANCE } from '../../game/balance/constants';
import { ROLE_MAP } from '../../game/data/employees';
import { state } from '../../game/state/store';
import type { Employee } from '../../game/state/types';
import { fireEmployee, hireApplicant, trainEmployee } from '../../game/systems/employee';
import { useTick } from '../../hooks/useStore';
import { act } from '../act';
import { fmtCash } from '../format';
import { Bar, Button, Card, Pill, Sheet } from '../kit';

export function StaffPanel({ onClose }: { onClose: () => void }) {
  useTick();
  const s = state();

  return (
    <Sheetish onClose={onClose}>
      <section>
        <h3 className="mb-2 text-sm font-black">Your Team ({s.employees.length})</h3>
        {s.employees.length === 0 ? (
          <p className="rounded-xl bg-black/20 p-3 text-center text-xs text-white/40">
            No staff yet. Hire below to automate seating, cooking & cleaning!
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {s.employees.map((e) => (
              <EmployeeCard key={e.id} e={e} hired />
            ))}
          </div>
        )}
      </section>

      <section className="mt-5">
        <h3 className="mb-2 text-sm font-black">Applicants 🧑‍💼</h3>
        <div className="flex flex-col gap-2">
          {s.applicants.map((e) => (
            <EmployeeCard key={e.id} e={e} />
          ))}
        </div>
        <p className="mt-2 text-center text-[11px] text-white/40">New applicants arrive each day.</p>
      </section>
    </Sheetish>
  );
}

function Sheetish({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <Sheet title="Staff" icon="👥" onClose={onClose}>
      {children}
    </Sheet>
  );
}

function EmployeeCard({ e, hired }: { e: Employee; hired?: boolean }) {
  const role = ROLE_MAP[e.role];
  const cash = state().wallet.cash;
  const trainCost = BALANCE.trainCostPerLevel * e.level;
  return (
    <Card className="flex-col">
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-black/30 text-2xl">{e.emoji}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-black">{e.name}</span>
            <Pill className="bg-brand-500/20 text-brand-200">Lv.{e.level}</Pill>
            {e.legendary && <Pill className="bg-amber-400/20 text-amber-300">★ Legend</Pill>}
          </div>
          <div className="text-[11px] text-white/50">
            {role.emoji} {role.label} · {fmtCash(e.salary)}/day
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {e.traits.map((t) => (
              <Pill key={t} className="bg-white/10 text-[10px]">{t}</Pill>
            ))}
          </div>
        </div>
      </div>

      {hired ? (
        <>
          <div className="mt-2 grid grid-cols-2 gap-2 text-[10px]">
            <Meter label="Skill" value={e.skill} color="bg-sky-400" />
            <Meter label="Speed" value={e.speed} color="bg-brand-400" />
            <Meter label="Mood" value={e.mood} color={e.mood < 0.3 ? 'bg-rose-500' : 'bg-emerald-400'} />
            <Meter label="Energy" value={e.energy} color="bg-amber-400" />
          </div>
          <div className="mt-2 flex gap-2">
            <Button variant="ghost" className="flex-1 text-xs" disabled={cash < trainCost} onClick={() => act(trainEmployee, e.id)}>
              Train · {fmtCash(trainCost)}
            </Button>
            <Button variant="danger" className="text-xs" onClick={() => act(fireEmployee, e.id)}>
              Let go
            </Button>
          </div>
        </>
      ) : (
        <div className="mt-2 flex items-center gap-2">
          <div className="grid flex-1 grid-cols-2 gap-2 text-[10px]">
            <Meter label="Skill" value={e.skill} color="bg-sky-400" />
            <Meter label="Speed" value={e.speed} color="bg-brand-400" />
          </div>
          <Button variant="success" className="text-xs" disabled={cash < e.salary} onClick={() => act(hireApplicant, e.id)}>
            Hire · {fmtCash(e.salary)}
          </Button>
        </div>
      )}
    </Card>
  );
}

function Meter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="mb-0.5 flex justify-between text-white/40">
        <span>{label}</span>
        <span>{Math.round(value * 100)}%</span>
      </div>
      <Bar value={value} color={color} height="h-1" />
    </div>
  );
}
