import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Minus, Plus, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { dec1, num } from '@/lib/format';

/* ── Button ───────────────────────────────────────────────────────────── */
type Variant = 'primary' | 'outline' | 'ghost' | 'soft' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const VARIANT: Record<Variant, string> = {
  primary: 'btn-primary',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
  soft: 'btn-soft',
  danger: 'bg-danger/12 text-danger border border-danger/35 hover:bg-danger/20',
};
const SIZE: Record<Size, string> = { sm: 'btn-sm', md: 'btn-md', lg: 'btn-lg' };

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  block?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, block, className, children, disabled, ...rest }, ref,
) {
  return (
    <button
      ref={ref}
      className={cn('btn', VARIANT[variant], SIZE[size], block && 'w-full', className)}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
});

export function LinkButton({
  to, variant = 'primary', size = 'md', block, className, children, ...rest
}: { to: string; variant?: Variant; size?: Size; block?: boolean; className?: string; children: ReactNode } & Omit<React.ComponentProps<typeof Link>, 'to' | 'className'>) {
  return (
    <Link to={to} className={cn('btn', VARIANT[variant], SIZE[size], block && 'w-full', className)} {...rest}>
      {children}
    </Link>
  );
}

/* ── Badge ────────────────────────────────────────────────────────────── */
export function Badge({
  tone = 'neutral', className, children,
}: { tone?: 'discount' | 'brand' | 'success' | 'warning' | 'neutral' | 'live'; className?: string; children: ReactNode }) {
  return <span className={cn('badge', `badge-${tone}`, className)}>{children}</span>;
}

/* ── Rating ───────────────────────────────────────────────────────────── */
export function Rating({
  value, count, size = 11, showValue = true, className,
}: { value: number; count?: number; size?: number; showValue?: boolean; className?: string }) {
  const full = Math.floor(value);
  const half = value - full >= 0.4;
  return (
    <div className={cn('flex items-center gap-1', className)} aria-label={`Nota ${dec1(value)} de 5${count ? `, ${count} avaliações` : ''}`}>
      <span className="flex items-center gap-px" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            size={size}
            className={i < full || (i === full && half) ? 'fill-star text-star' : 'text-line'}
            strokeWidth={i < full || (i === full && half) ? 0 : 1.5}
            fill={i < full || (i === full && half) ? 'currentColor' : 'none'}
          />
        ))}
      </span>
      {showValue && <span className="text-[11px] font-semibold text-fg tnum">{dec1(value)}</span>}
      {count !== undefined && <span className="text-[11px] text-dim tnum">({num(count)})</span>}
    </div>
  );
}

/* ── Qty stepper ──────────────────────────────────────────────────────── */
export function QtyStepper({
  value, onChange, min = 1, max = 20, size = 'md',
}: { value: number; onChange: (v: number) => void; min?: number; max?: number; size?: 'sm' | 'md' }) {
  const btn = size === 'sm' ? 'h-6 w-6' : 'h-7 w-7';
  return (
    <div className="inline-flex items-center rounded-lg border border-line bg-ink-900">
      <button
        type="button"
        className={cn(btn, 'grid place-items-center rounded-l-lg text-mute transition hover:bg-panel-3 hover:text-fg disabled:opacity-35')}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Diminuir quantidade"
      >
        <Minus size={13} />
      </button>
      <span className={cn('min-w-7 text-center text-xs font-semibold tnum', size === 'sm' && 'min-w-6')} aria-live="polite">{value}</span>
      <button
        type="button"
        className={cn(btn, 'grid place-items-center rounded-r-lg text-mute transition hover:bg-panel-3 hover:text-fg disabled:opacity-35')}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Aumentar quantidade"
      >
        <Plus size={13} />
      </button>
    </div>
  );
}

/* ── Progress ─────────────────────────────────────────────────────────── */
export function Progress({ value, tone = 'brand', className, label }: { value: number; tone?: 'brand' | 'success' | 'danger'; className?: string; label?: string }) {
  const bg = tone === 'success' ? 'bg-success' : tone === 'danger' ? 'bg-danger' : 'bg-gradient-to-r from-brand-600 to-brand-400';
  return (
    <div
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-panel-3', className)}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className={cn('h-full rounded-full transition-[width] duration-700 ease-out', bg)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

/* ── Skeleton ─────────────────────────────────────────────────────────── */
export const Skeleton = ({ className }: { className?: string }) => <div className={cn('skeleton', className)} aria-hidden="true" />;

export function ProductCardSkeleton() {
  return (
    <div className="surface overflow-hidden">
      <Skeleton className="aspect-square rounded-none" />
      <div className="space-y-2 p-3">
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-2/5" />
        <Skeleton className="h-4 w-3/5" />
      </div>
    </div>
  );
}

/* ── Section header ───────────────────────────────────────────────────── */
export function SectionHeader({
  title, action, actionTo, icon, children, id,
}: { title: string; action?: string; actionTo?: string; icon?: ReactNode; children?: ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="section-title" id={id}>{title}</h2>
        {children}
      </div>
      {action && actionTo && (
        <Link to={actionTo} className="link-more">
          {action}
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

/* ── Empty state ──────────────────────────────────────────────────────── */
export function EmptyState({
  icon, title, description, action,
}: { icon: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line bg-panel/40 px-6 py-14 text-center">
      <div className="grid size-14 place-items-center rounded-full bg-panel-3 text-brand-400">{icon}</div>
      <div>
        <p className="font-semibold">{title}</p>
        {description && <p className="mt-1 max-w-sm text-[13px] text-mute text-pretty">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/* ── Chip ─────────────────────────────────────────────────────────────── */
export function Chip({
  active, onClick, children, className,
}: { active?: boolean; onClick?: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'rounded-full border px-3 py-1.5 text-xs font-medium transition',
        active ? 'border-brand-500 bg-brand-600/18 text-brand-200' : 'border-line bg-panel text-mute hover:border-brand-600/50 hover:text-fg',
        className,
      )}
    >
      {children}
    </button>
  );
}

/* ── Switch ───────────────────────────────────────────────────────────── */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn('relative h-5 w-9 shrink-0 rounded-full transition-colors', checked ? 'bg-brand-600' : 'bg-panel-3 border border-line')}
    >
      <span className={cn('absolute top-0.5 size-4 rounded-full bg-white transition-transform', checked ? 'translate-x-4' : 'translate-x-0.5')} />
    </button>
  );
}
