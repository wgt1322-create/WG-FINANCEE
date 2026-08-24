import { useMemo, useState } from 'react';
import { Copy, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AdminHeader, DataTable, DemoNotice, Panel } from '@/components/admin/common';
import { products as sourceProducts } from '@/data/products';
import { Badge, Button } from '@/components/ui/primitives';
import { ProductMedia } from '@/components/product/ProductMedia';
import { Modal } from '@/components/ui/Modal';
import { brl } from '@/lib/format';
import { useStore } from '@/state/store';
import type { Product } from '@/types';

export default function AdminProducts() {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<Product[]>(sourceProducts);
  const [editing, setEditing] = useState<Product | null>(null);
  const { toast } = useStore();

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return items.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.id.includes(q));
  }, [items, query]);

  const duplicate = (p: Product) => {
    const copy: Product = { ...p, id: `${p.id}-copy-${Date.now()}`, name: `${p.name} (cópia)`, slug: `${p.slug}-copia-${Date.now()}` };
    setItems((prev) => [copy, ...prev]);
    toast({ variant: 'success', title: 'Produto duplicado ✓', description: copy.name });
  };

  const remove = (p: Product) => {
    setItems((prev) => prev.filter((x) => x.id !== p.id));
    toast({ variant: 'info', title: 'Produto removido (local)', description: p.name });
  };

  const save = (patch: Partial<Product>) => {
    if (!editing) return;
    setItems((prev) => prev.map((p) => (p.id === editing.id ? { ...p, ...patch } : p)));
    toast({ variant: 'success', title: 'Produto atualizado ✓' });
    setEditing(null);
  };

  return (
    <>
      <Seo title="Produtos — Admin" noindex canonical="/admin/produtos" />
      <AdminHeader
        title="Produtos"
        subtitle={`${items.length} produtos no catálogo`}
        action={<Button size="sm" onClick={() => setEditing({ ...items[0] })}><Plus size={14} /> Novo produto</Button>}
      />
      <DemoNotice text="Alterações abaixo são aplicadas apenas nesta sessão do navegador (sem backend conectado)." />

      <Panel>
        <div className="relative mb-3 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar produto, marca ou SKU…" className="field h-9 pl-8 text-[12px]" />
        </div>

        <DataTable
          rowKey={(p) => p.id}
          rows={filtered.slice(0, 40)}
          columns={[
            {
              key: 'product', label: 'Produto',
              render: (p) => (
                <div className="flex items-center gap-2.5">
                  <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-ink-900"><ProductMedia product={p} className="size-full object-contain p-1" /></span>
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium">{p.name}</p>
                    <p className="text-[10.5px] text-dim">SKU {p.id.toUpperCase()} · {p.brand}</p>
                  </div>
                </div>
              ),
            },
            { key: 'price', label: 'Preço', render: (p) => <span className="font-semibold">{brl(p.price)}</span> },
            { key: 'stock', label: 'Estoque', render: (p) => <Badge tone={p.stock <= 10 ? 'warning' : 'success'}>{p.stock} un.</Badge> },
            { key: 'status', label: 'Status', render: (p) => <Badge tone={p.stock > 0 ? 'success' : 'neutral'}>{p.stock > 0 ? 'Ativo' : 'Sem estoque'}</Badge> },
            {
              key: 'actions', label: '', className: 'text-right',
              render: (p) => (
                <div className="flex justify-end gap-1">
                  <IconBtn onClick={() => setEditing(p)} label="Editar"><Edit3 size={13} /></IconBtn>
                  <IconBtn onClick={() => duplicate(p)} label="Duplicar"><Copy size={13} /></IconBtn>
                  <IconBtn onClick={() => remove(p)} label="Excluir" danger><Trash2 size={13} /></IconBtn>
                </div>
              ),
            },
          ]}
        />
      </Panel>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing ? `Editar: ${editing.name}` : ''} size="lg">
        {editing && <ProductForm product={editing} onSave={save} onCancel={() => setEditing(null)} />}
      </Modal>
    </>
  );
}

function ProductForm({ product, onSave, onCancel }: { product: Product; onSave: (patch: Partial<Product>) => void; onCancel: () => void }) {
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(String(product.price));
  const [oldPrice, setOldPrice] = useState(String(product.oldPrice ?? ''));
  const [stock, setStock] = useState(String(product.stock));
  const [brand, setBrand] = useState(product.brand);

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSave({ name, brand, price: Number(price), oldPrice: oldPrice ? Number(oldPrice) : undefined, stock: Number(stock) }); }}
      className="space-y-4 p-5"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-16 place-items-center overflow-hidden rounded-lg bg-ink-900"><ProductMedia product={product} className="size-full object-contain p-2" /></span>
        <Button type="button" variant="outline" size="sm">Alterar imagens</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label">Nome do produto</label><input value={name} onChange={(e) => setName(e.target.value)} className="field" /></div>
        <div><label className="label">Marca</label><input value={brand} onChange={(e) => setBrand(e.target.value)} className="field" /></div>
        <div><label className="label">Categoria</label><input value={product.categorySlug} disabled className="field opacity-60" /></div>
        <div><label className="label">Preço (R$)</label><input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="field" /></div>
        <div><label className="label">Preço "de" (promoção)</label><input type="number" step="0.01" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} className="field" /></div>
        <div><label className="label">Estoque</label><input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="field" /></div>
        <div><label className="label">SKU</label><input value={product.id.toUpperCase()} disabled className="field opacity-60" /></div>
      </div>
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit">Salvar alterações</Button>
      </div>
    </form>
  );
}

function IconBtn({ children, onClick, label, danger }: { children: React.ReactNode; onClick: () => void; label: string; danger?: boolean }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className={`grid size-7 place-items-center rounded-md border border-line transition hover:bg-panel-3 ${danger ? 'text-danger hover:border-danger/40' : 'text-mute hover:text-fg'}`}>
      {children}
    </button>
  );
}
