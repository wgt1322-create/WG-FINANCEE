import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Package, RotateCcw, Truck, XCircle } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AccountShell } from '@/components/account/AccountShell';
import { useSession, useStore } from '@/state/store';
import { Badge, Button, EmptyState } from '@/components/ui/primitives';
import { productArt } from '@/lib/art';
import { brl, date } from '@/lib/format';
import { STATUS_LABEL, STATUS_TONE } from '@/lib/orderStatus';
import { cn } from '@/lib/utils';
import type { Order } from '@/types';

export default function Orders() {
  const { orders, cancelOrder, isLoggedIn } = useSession();
  const { toast } = useStore();
  const [params] = useSearchParams();
  const [open, setOpen] = useState<string | null>(params.get('id'));

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <EmptyState icon={<Package size={22} />} title="Entre para ver seus pedidos" action={<Link to="/login" className="btn btn-primary btn-md">Entrar</Link>} />
      </div>
    );
  }

  return (
    <>
      <Seo title="Meus pedidos" noindex canonical="/pedidos" />
      <AccountShell title="Meus pedidos">
        {orders.length === 0 ? (
          <EmptyState icon={<Package size={22} />} title="Você ainda não fez pedidos" action={<Link to="/produtos" className="btn btn-primary btn-md">Começar a comprar</Link>} />
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <OrderCard
                key={o.id}
                order={o}
                open={open === o.id}
                onToggle={() => setOpen(open === o.id ? null : o.id)}
                onCancel={() => { cancelOrder(o.id); toast({ variant: 'info', title: 'Pedido cancelado', description: o.code }); }}
              />
            ))}
          </div>
        )}
      </AccountShell>
    </>
  );
}

function OrderCard({ order, open, onToggle, onCancel }: { order: Order; open: boolean; onToggle: () => void; onCancel: () => void }) {
  const cancellable = order.status === 'aguardando' || order.status === 'pago';
  return (
    <div className="surface overflow-hidden">
      <button onClick={onToggle} className="flex w-full flex-wrap items-center gap-3 p-4 text-left" aria-expanded={open}>
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-panel-3 text-brand-400"><Package size={17} /></span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="text-[13px] font-bold">{order.code}</span>
            <Badge tone={STATUS_TONE[order.status]}>{STATUS_LABEL[order.status]}</Badge>
          </span>
          <span className="block text-[11.5px] text-dim">{date(order.createdAt)} · {order.items.length} {order.items.length === 1 ? 'item' : 'itens'}</span>
        </span>
        <span className="text-[14px] font-extrabold">{brl(order.total)}</span>
        <ChevronDown size={16} className={cn('shrink-0 text-mute transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="border-t border-line-soft p-4 anim-fade-in">
          <div className="space-y-2">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-ink-900">
                  <img src={productArt(item.art, item.palette, i)} alt={item.name} className="size-full object-contain p-1" loading="lazy" />
                </span>
                <span className="min-w-0 flex-1 text-[12.5px]">{item.name} <span className="text-dim">× {item.qty}</span></span>
                <span className="text-[12.5px] font-semibold">{brl(item.price * item.qty)}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 grid gap-2 border-t border-line-soft pt-3 text-[12px] sm:grid-cols-3">
            <p><span className="text-dim">Endereço:</span> {order.address}</p>
            <p><span className="text-dim">Pagamento:</span> {order.payment}</p>
            <p><span className="text-dim">Total:</span> <b>{brl(order.total)}</b></p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <Link to={`/rastreamento?pedido=${order.code}`} className="btn btn-outline btn-sm"><Truck size={13} /> Rastrear</Link>
            {order.status === 'entregue' && <Button variant="outline" size="sm"><RotateCcw size={13} /> Solicitar troca</Button>}
            {cancellable && <Button variant="danger" size="sm" onClick={onCancel}><XCircle size={13} /> Cancelar pedido</Button>}
          </div>
        </div>
      )}
    </div>
  );
}
