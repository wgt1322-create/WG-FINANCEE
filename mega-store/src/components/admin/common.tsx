import type { ReactNode } from 'react';
import { Info, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { pct } from '@/lib/format';

export function DemoNotice({ text }: { text?: string }) {
  return (
    <p className="mb-4 flex items-start gap-2 rounded-lg border border-brand-600/30 bg-brand-700/10 px-3 py-2 text-[11.5px] text-brand-200">
      <Info size={13} className="mt-px shrink-0" />
      {text ?? 'Dados de demonstração gerados localmente — conecte um backend para métricas reais.'}
    </p>
  );
}

export function AdminHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-extrabold">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[12.5px] text-mute">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function KpiCard({
  icon, label, value, growth, spark,
}: { icon: ReactNode; label: string; value: string; growth?: number; spark?: ReactNode }) {
  const positive = (growth ?? 0) >= 0;
  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between">
        <span className="grid size-9 place-items-center rounded-lg bg-brand-600/15 text-brand-300">{icon}</span>
        {growth !== undefined && (
          <span className={cn('flex items-center gap-0.5 text-[11px] font-semibold', positive ? 'text-success' : 'text-danger')}>
            {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {pct(growth)}
          </span>
        )}
      </div>
      <p className="mt-3 text-xl font-extrabold tnum">{value}</p>
      <p className="text-[11px] text-dim">{label}</p>
      {spark && <div className="mt-2">{spark}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('surface p-4', className)}>
      {title && (
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[13px] font-bold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function DataTable<T>({
  columns, rows, rowKey,
}: { columns: Array<{ key: string; label: string; className?: string; render: (row: T) => ReactNode }>; rows: T[]; rowKey: (row: T) => string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-[12.5px]">
        <thead>
          <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-dim">
            {columns.map((c) => <th key={c.key} className={cn('px-2.5 py-2 font-semibold', c.className)}>{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-line-soft transition hover:bg-panel-2/60 last:border-0">
              {columns.map((c) => <td key={c.key} className={cn('px-2.5 py-2.5', c.className)}>{c.render(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="py-8 text-center text-[12.5px] text-mute">Nenhum registro encontrado.</p>}
    </div>
  );
}
