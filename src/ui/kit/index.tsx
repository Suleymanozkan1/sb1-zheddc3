import { X } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { fx } from '../../game/engine/emitter';

type Variant = 'primary' | 'ghost' | 'gold' | 'danger' | 'success';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand-500 hover:bg-brand-400 text-white shadow-lg shadow-brand-900/40',
  ghost: 'bg-white/10 hover:bg-white/20 text-slate-100',
  gold: 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 shadow-lg shadow-amber-900/40',
  danger: 'bg-rose-600 hover:bg-rose-500 text-white',
  success: 'bg-emerald-600 hover:bg-emerald-500 text-white',
};

export function Button({
  variant = 'primary',
  className = '',
  children,
  onClick,
  silent,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; silent?: boolean }) {
  return (
    <button
      {...rest}
      onClick={(e) => {
        if (!silent) fx.sfx('click', 0.5);
        onClick?.(e);
      }}
      className={`btn-press rounded-xl px-4 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Bar({
  value,
  className = '',
  color = 'bg-brand-500',
  track = 'bg-black/30',
  height = 'h-2',
}: {
  value: number;
  className?: string;
  color?: string;
  track?: string;
  height?: string;
}) {
  return (
    <div className={`w-full overflow-hidden rounded-full ${track} ${height} ${className}`}>
      <div
        className={`h-full rounded-full transition-[width] duration-200 ${color}`}
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}
      />
    </div>
  );
}

export function Card({ children, className = '', onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={`glass rounded-2xl p-3 ${onClick ? 'btn-press cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

/** Bottom-sheet modal used for every panel screen. */
export function Sheet({
  title,
  icon,
  onClose,
  children,
}: {
  title: string;
  icon?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-slideUp relative flex max-h-[82%] flex-col rounded-t-3xl border-t border-white/10 bg-slate-900/95 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            {icon} {title}
          </h2>
          <button onClick={onClose} className="btn-press rounded-full bg-white/10 p-1.5">
            <X size={18} />
          </button>
        </div>
        <div className="no-scrollbar flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}

export function Pill({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${className}`}>{children}</span>;
}

export function Stars({ value, size = 'text-sm' }: { value: number; size?: string }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <span className={`${size} tracking-tight text-amber-400`} aria-label={`${value.toFixed(1)} stars`}>
      {'★'.repeat(full)}
      {half ? '⯪' : ''}
      <span className="text-white/20">{'★'.repeat(Math.max(0, 5 - full - (half ? 1 : 0)))}</span>
    </span>
  );
}
