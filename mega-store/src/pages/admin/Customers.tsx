import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AdminHeader, DataTable, DemoNotice, Panel } from '@/components/admin/common';
import { seeded } from '@/lib/utils';
import { Badge } from '@/components/ui/primitives';
import { brl, date } from '@/lib/format';

const rnd = seeded(778899);
const NAMES = ['João Silva', 'Maria Souza', 'Pedro Costa', 'Ana Lima', 'Lucas Alves', 'Beatriz Rocha', 'Rafael Dias', 'Camila Nunes', 'Gustavo Reis', 'Larissa Freitas', 'Thiago Moura', 'Fernanda Melo'];

const customers = NAMES.map((name, i) => ({
  id: `cust-${i}`,
  name,
  email: `${name.toLowerCase().replace(/\s+/g, '.')}@exemplo.com`,
  orders: 1 + Math.floor(rnd() * 14),
  spent: Math.round(150 + rnd() * 4200),
  since: new Date(Date.now() - Math.floor(rnd() * 700) * 86400000).toISOString(),
  tier: ['Bronze', 'Prata', 'Ouro', 'Diamante'][Math.floor(rnd() * 4)],
}));

export default function AdminCustomers() {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => customers.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.email.includes(query.toLowerCase())), [query]);

  return (
    <>
      <Seo title="Clientes — Admin" noindex canonical="/admin/clientes" />
      <AdminHeader title="Clientes" subtitle={`${customers.length} clientes cadastrados`} />
      <DemoNotice />

      <Panel>
        <div className="relative mb-3 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar cliente…" className="field h-9 pl-8 text-[12px]" />
        </div>
        <DataTable
          rowKey={(c) => c.id}
          rows={filtered}
          columns={[
            { key: 'name', label: 'Cliente', render: (c) => <div><p className="font-medium">{c.name}</p><p className="text-[10.5px] text-dim">{c.email}</p></div> },
            { key: 'tier', label: 'Nível', render: (c) => <Badge tone="brand">{c.tier}</Badge> },
            { key: 'orders', label: 'Pedidos', render: (c) => c.orders },
            { key: 'spent', label: 'Total gasto', render: (c) => <span className="font-semibold">{brl(c.spent)}</span> },
            { key: 'since', label: 'Cliente desde', render: (c) => date(c.since) },
          ]}
        />
      </Panel>
    </>
  );
}
