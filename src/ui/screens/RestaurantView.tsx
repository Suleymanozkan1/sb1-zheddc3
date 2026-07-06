import { recipe } from '../../game/data/recipes';
import { state } from '../../game/state/store';
import type { Customer, Order, Table } from '../../game/state/types';
import { cleanTable, seatCustomer } from '../../game/systems/customer';
import { serveOrder } from '../../game/systems/kitchen';
import { hasStaff } from '../../game/systems/staff';
import { useTick } from '../../hooks/useStore';
import { act } from '../act';
import { Bar } from '../kit';

function patienceColor(p: number): string {
  if (p > 0.5) return 'bg-emerald-400';
  if (p > 0.25) return 'bg-amber-400';
  return 'bg-rose-500';
}

const STAGE_LABEL: Record<string, string> = {
  seated: 'Deciding…',
  ordered: 'Waiting 🍕',
  served: 'Served!',
  eating: 'Eating 😋',
  paying: 'Paying 💵',
};

export function RestaurantView() {
  useTick(); // live refresh
  const s = state();
  const freeTable = s.restaurant.tables.some((t) => t.status === 'free');
  const autoSeat = hasStaff(s, 'waiter');
  const autoServe = hasStaff(s, 'chef');
  const readyOrders = s.orders.filter((o) => o.stage === 'ready');
  const cookingOrders = s.orders.filter((o) => o.stage === 'pending' || o.stage === 'prepping');

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-hidden px-3 py-2">
      {/* ---------- KITCHEN ---------- */}
      <section className="glass rounded-2xl p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wide text-brand-300">🔥 Kitchen</h3>
          <span className="text-[10px] text-white/40">
            {cookingOrders.length} cooking · {s.restaurant.prepSlots} prep
          </span>
        </div>

        {/* Ovens */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {s.restaurant.ovens.map((oven) => {
            const order = oven.orderId ? s.orders.find((o) => o.id === oven.orderId) : null;
            return (
              <div
                key={oven.id}
                className={`relative grid h-16 w-16 shrink-0 place-items-center rounded-xl border ${
                  oven.status === 'broken' ? 'border-rose-500/40 bg-rose-950/30' : 'border-white/10 bg-black/30'
                }`}
              >
                {oven.status === 'broken' ? (
                  <span className="text-2xl grayscale">🧯</span>
                ) : oven.status === 'baking' && order ? (
                  <>
                    <span className="animate-steam pointer-events-none absolute top-0 text-xs">☁️</span>
                    <span className="text-2xl">{recipe(order.recipeId).emoji}</span>
                    <div className="absolute bottom-1 left-1 right-1">
                      <Bar value={oven.bakeProgress} color="bg-orange-400" height="h-1" />
                    </div>
                  </>
                ) : (
                  <span className="text-2xl opacity-30">🍳</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Ready-to-serve pizzas */}
        {readyOrders.length > 0 && (
          <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
            {readyOrders.map((o) => (
              <ReadyPizza key={o.id} order={o} autoServe={autoServe} />
            ))}
          </div>
        )}
      </section>

      {/* ---------- DINING FLOOR ---------- */}
      <section className="glass flex-1 overflow-y-auto no-scrollbar rounded-2xl p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wide text-brand-300">🍽️ Dining</h3>
          <span className="text-[10px] text-white/40">
            {s.restaurant.tables.filter((t) => t.status !== 'free').length}/{s.restaurant.tables.length} tables
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {s.restaurant.tables.map((table) => (
            <TableCell key={table.id} table={table} customer={s.customers.find((c) => c.id === table.customerId) ?? null} />
          ))}
        </div>
      </section>

      {/* ---------- ENTRANCE QUEUE ---------- */}
      <section className="glass rounded-2xl p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wide text-brand-300">🚪 Waiting</h3>
          <span className="text-[10px] text-white/40">
            {autoSeat ? 'Waiter auto-seats' : freeTable ? 'Tap a guest to seat' : 'No free tables'}
          </span>
        </div>
        {s.queue.length === 0 ? (
          <p className="py-2 text-center text-xs text-white/30">No one waiting… yet.</p>
        ) : (
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {s.queue.map((c) => (
              <QueueGuest key={c.id} customer={c} canSeat={freeTable && !autoSeat} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ReadyPizza({ order, autoServe }: { order: Order; autoServe: boolean }) {
  const r = recipe(order.recipeId);
  return (
    <button
      onClick={() => act(serveOrder, order.id)}
      className="btn-press relative grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-amber-400/50 bg-amber-500/15"
    >
      {!autoServe && <span className="animate-pulseRing absolute inset-0 rounded-xl border-2 border-amber-300/60" />}
      <span className="text-2xl">{r.emoji}</span>
      <span className="absolute bottom-0.5 text-[9px] font-black text-amber-200">SERVE</span>
    </button>
  );
}

function TableCell({ table, customer }: { table: Table; customer: Customer | null }) {
  if (table.status === 'dirty') {
    return (
      <button
        onClick={() => act(cleanTable, table.id)}
        className="btn-press relative grid h-24 place-items-center rounded-xl border border-white/10 bg-slate-800/60"
      >
        <span className="text-2xl grayscale">🍽️</span>
        <span className="mt-1 text-[9px] font-black text-white/60">TAP TO CLEAN</span>
      </button>
    );
  }
  if (table.status === 'seated' && customer) {
    const waiting = customer.stage === 'seated' || customer.stage === 'ordered';
    return (
      <div className="relative grid h-24 place-items-center rounded-xl border border-white/10 bg-brand-900/20 p-1">
        <span className={`text-3xl ${customer.stage === 'eating' ? 'animate-wiggle' : ''}`}>{customer.emoji}</span>
        <span className="mt-0.5 text-[9px] font-bold text-white/70">{STAGE_LABEL[customer.stage] ?? ''}</span>
        {waiting && (
          <div className="absolute bottom-1 left-1 right-1">
            <Bar value={customer.patience} color={patienceColor(customer.patience)} height="h-1" />
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="grid h-24 place-items-center rounded-xl border border-dashed border-white/10 bg-black/20">
      <span className="text-2xl opacity-25">🪑</span>
    </div>
  );
}

function QueueGuest({ customer, canSeat }: { customer: Customer; canSeat: boolean }) {
  return (
    <button
      disabled={!canSeat}
      onClick={() => act(seatCustomer, customer.id)}
      className={`btn-press relative grid h-16 w-14 shrink-0 place-items-center rounded-xl border p-1 ${
        canSeat ? 'border-emerald-400/40 bg-emerald-500/10' : 'border-white/10 bg-black/20'
      }`}
    >
      <span className="text-2xl">{customer.emoji}</span>
      <div className="absolute bottom-1 left-1 right-1">
        <Bar value={customer.patience} color={patienceColor(customer.patience)} height="h-1" />
      </div>
    </button>
  );
}
