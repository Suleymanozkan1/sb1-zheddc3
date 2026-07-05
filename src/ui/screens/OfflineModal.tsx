import type { OfflineResult } from '../../game/systems/offline';
import { fmtCash, fmtTime } from '../format';
import { Button } from '../kit';

export function OfflineModal({ result, onClose }: { result: OfflineResult; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-[60] grid place-items-center p-6">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-pop relative w-full max-w-xs rounded-3xl border border-amber-300/30 bg-slate-900 p-6 text-center">
        <div className="text-5xl">😴➡️🍕</div>
        <h2 className="mt-3 text-xl font-black">Welcome back!</h2>
        <p className="mt-1 text-sm text-white/60">
          Your team kept the ovens hot for <b>{fmtTime(result.seconds)}</b>.
          {result.capped && <span className="block text-[11px] text-amber-300/80">(capped at max idle time)</span>}
        </p>
        <div className="my-4 rounded-2xl bg-emerald-500/15 py-3">
          <div className="text-xs uppercase tracking-wide text-emerald-300/70">Idle earnings</div>
          <div className="text-3xl font-black text-emerald-300">{fmtCash(result.cash)}</div>
        </div>
        <Button variant="gold" className="w-full" onClick={onClose}>
          Collect 🤑
        </Button>
      </div>
    </div>
  );
}
