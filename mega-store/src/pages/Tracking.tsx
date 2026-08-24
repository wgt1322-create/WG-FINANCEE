import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, CheckCircle2, CreditCard, Package, PackageCheck, Search, Truck } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useSession } from '@/state/store';
import { Button, EmptyState } from '@/components/ui/primitives';
import { brl, dateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Order, OrderStatus } from '@/types';

const ICONS: Record<OrderStatus, React.ComponentType<{ size?: number }>> = {
  aguardando: Package, pago: CreditCard, preparando: Package, enviado: Truck, transporte: Truck, entregue: PackageCheck, cancelado: Package,
};

export default function Tracking() {
  const { orders } = useSession();
  const [params, setParams] = useSearchParams();
  const [code, setCode] = useState(params.get('pedido') ?? '');

  const order = useMemo(() => orders.find((o) => o.code.toLowerCase() === code.trim().toLowerCase()), [orders, code]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(params);
    next.set('pedido', code.trim());
    setParams(next);
  };

  return (
    <>
      <Seo title="Rastrear pedido" description="Acompanhe o status do seu pedido em tempo real." canonical="/rastreamento" />
      <div className="mx-auto max-w-2xl px-4 py-6">
        <Breadcrumbs items={[{ label: 'Rastreamento' }]} />
        <h1 className="mt-2 text-xl font-extrabold">Rastrear pedido</h1>
        <p className="mt-1 text-[13px] text-mute">Informe o código do pedido (ex.: MG-184320) para ver o status detalhado.</p>

        <form onSubmit={submit} className="mt-4 flex gap-2">
          <label htmlFor="tracking-code" className="sr-only">Código do pedido</label>
          <input id="tracking-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="MG-000000" className="field flex-1" />
          <Button type="submit"><Search size={15} /> Buscar</Button>
        </form>

        {params.get('pedido') && !order && (
          <div className="mt-6">
            <EmptyState icon={<Package size={22} />} title="Pedido não encontrado" description="Confira o código informado ou veja a lista completa de pedidos." action={<Link to="/pedidos" className="btn btn-outline btn-md">Ver meus pedidos</Link>} />
          </div>
        )}

        {order && <TrackingTimeline order={order} />}
      </div>
    </>
  );
}

function TrackingTimeline({ order }: { order: Order }) {
  return (
    <div className="surface mt-6 p-5 anim-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[13px] font-bold">{order.code}</p>
          <p className="text-[11.5px] text-dim">Previsão de entrega: {dateTime(order.estimatedDelivery)}</p>
        </div>
        <p className="text-[16px] font-extrabold">{brl(order.total)}</p>
      </div>

      <ol className="mt-6 space-y-0">
        {order.tracking.map((step, i) => {
          const Ico = ICONS[step.status];
          const done = Boolean(step.at);
          const isLast = i === order.tracking.length - 1;
          return (
            <li key={step.status} className="relative flex gap-3 pb-7 last:pb-0">
              {!isLast && (
                <span className={cn('absolute left-[15px] top-8 h-full w-0.5 transition-colors duration-700', done ? 'bg-brand-500' : 'bg-line')} aria-hidden="true" />
              )}
              <span className={cn(
                'relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 transition-all duration-500',
                done ? 'border-brand-500 bg-brand-600 text-white anim-pop' : 'border-line bg-panel text-dim',
              )}>
                {done ? <Check size={14} /> : <Ico size={14} />}
              </span>
              <div className="pt-1">
                <p className={cn('text-[13px] font-semibold', done ? 'text-fg' : 'text-dim')}>{step.label}</p>
                {step.at ? (
                  <p className="text-[11.5px] text-dim">{dateTime(step.at)}</p>
                ) : (
                  <p className="text-[11.5px] text-dim/70">Aguardando</p>
                )}
                {step.note && done && <p className="mt-0.5 text-[11.5px] text-mute">{step.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>

      {order.status === 'entregue' && (
        <p className="mt-2 flex items-center gap-1.5 rounded-lg border border-success/30 bg-success/8 p-3 text-[12.5px] text-success">
          <CheckCircle2 size={14} /> Pedido entregue com sucesso.
        </p>
      )}
    </div>
  );
}
