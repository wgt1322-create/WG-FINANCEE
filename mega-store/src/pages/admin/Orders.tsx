import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AdminHeader, DataTable, DemoNotice, Panel } from '@/components/admin/common';
import { recentOrdersAdmin } from '@/data/admin/mock';
import { Badge } from '@/components/ui/primitives';
import { brl, date } from '@/lib/format';
import { STATUS_LABEL, STATUS_TONE } from '@/lib/orderStatus';
import type { OrderStatus } from '@/types';
import { Chip } from '@/components/ui/primitives';

const FILTERS: Array<OrderStatus | 'todos'> = ['todos', 'aguardando', 'pago', 'preparando', 'enviado', 'transporte', 'entregue', 'cancelado'];

export default function AdminOrders() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<OrderStatus | 'todos'>('todos');

  const filtered = useMemo(() => {
    return recentOrdersAdmin.filter((o) => {
      const matchQuery = !query || o.code.toLowerCase().includes(query.toLowerCase()) || o.customer.toLowerCase().includes(query.toLowerCase());
      const matchStatus = status === 'todos' || o.status === status;
      return matchQuery && matchStatus;
    });
  }, [query, status]);

  return (
    <>
      <Seo title="Pedidos — Admin" noindex canonical="/admin/pedidos" />
      <AdminHeader title="Pedidos" subtitle="Gerencie e acompanhe todos os pedidos da loja" />
      <DemoNotice />

      <Panel>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por pedido ou cliente…" className="field h-9 pl-8 text-[12px]" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <Chip key={f} active={status === f} onClick={() => setStatus(f)}>
                {f === 'todos' ? 'Todos' : STATUS_LABEL[f]}
              </Chip>
            ))}
          </div>
        </div>

        <DataTable
          rowKey={(o) => o.id}
          rows={filtered}
          columns={[
            { key: 'code', label: 'Pedido', render: (o) => <span className="font-semibold">{o.code}</span> },
            { key: 'customer', label: 'Cliente', render: (o) => o.customer },
            { key: 'date', label: 'Data', render: (o) => date(o.createdAt) },
            { key: 'items', label: 'Itens', render: (o) => `${o.items.length}` },
            { key: 'payment', label: 'Pagamento', render: (o) => <span className="capitalize">{o.payment}</span> },
            { key: 'status', label: 'Status', render: (o) => <Badge tone={STATUS_TONE[o.status]}>{STATUS_LABEL[o.status]}</Badge> },
            { key: 'total', label: 'Total', className: 'text-right', render: (o) => <span className="font-bold">{brl(o.total)}</span> },
          ]}
        />
      </Panel>
    </>
  );
}
