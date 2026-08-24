import { useMemo, useState } from 'react';
import { AlertTriangle, Search } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AdminHeader, DataTable, DemoNotice, Panel } from '@/components/admin/common';
import { products } from '@/data/products';
import { ProductMedia } from '@/components/product/ProductMedia';
import { Badge, Progress } from '@/components/ui/primitives';
import { Chip } from '@/components/ui/primitives';

export default function AdminInventory() {
  const [query, setQuery] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);

  const filtered = useMemo(() => {
    let list = products;
    if (query) list = list.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
    if (onlyLow) list = list.filter((p) => p.stock <= 10);
    return [...list].sort((a, b) => a.stock - b.stock);
  }, [query, onlyLow]);

  const lowCount = products.filter((p) => p.stock <= 10).length;

  return (
    <>
      <Seo title="Estoque — Admin" noindex canonical="/admin/estoque" />
      <AdminHeader title="Estoque" subtitle={`${products.length} SKUs · ${lowCount} com estoque baixo`} />
      <DemoNotice />

      {lowCount > 0 && (
        <div className="mb-3 flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/8 px-3 py-2 text-[12px] text-warning">
          <AlertTriangle size={14} /> {lowCount} produtos estão com estoque igual ou abaixo de 10 unidades.
        </div>
      )}

      <Panel>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar produto…" className="field h-9 pl-8 text-[12px]" />
          </div>
          <Chip active={onlyLow} onClick={() => setOnlyLow((v) => !v)}>Somente estoque baixo</Chip>
        </div>

        <DataTable
          rowKey={(p) => p.id}
          rows={filtered.slice(0, 50)}
          columns={[
            {
              key: 'product', label: 'Produto',
              render: (p) => (
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-ink-900"><ProductMedia product={p} className="size-full object-contain p-1" /></span>
                  <span className="truncate text-[12.5px]">{p.shortName}</span>
                </div>
              ),
            },
            { key: 'sku', label: 'SKU', render: (p) => p.id.toUpperCase() },
            { key: 'sold', label: 'Vendidos', render: (p) => p.sold },
            {
              key: 'stock', label: 'Estoque',
              render: (p) => (
                <div className="w-32">
                  <div className="flex items-center justify-between text-[11px]"><span>{p.stock} un.</span></div>
                  <Progress value={Math.min(100, (p.stock / 60) * 100)} tone={p.stock <= 5 ? 'danger' : p.stock <= 15 ? 'brand' : 'success'} label="Nível de estoque" className="mt-1" />
                </div>
              ),
            },
            { key: 'status', label: 'Status', render: (p) => <Badge tone={p.stock === 0 ? 'discount' : p.stock <= 10 ? 'warning' : 'success'}>{p.stock === 0 ? 'Esgotado' : p.stock <= 10 ? 'Baixo' : 'Saudável'}</Badge> },
          ]}
        />
      </Panel>
    </>
  );
}
