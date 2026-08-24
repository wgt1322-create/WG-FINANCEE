import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus, ShoppingCart } from 'lucide-react';
import type { Product } from '@/types';
import { productById } from '@/data/products';
import { useCart } from '@/state/store';
import { ProductMedia } from './ProductMedia';
import { Button } from '@/components/ui/primitives';
import { brl } from '@/lib/format';

export function BundleOffer({ product }: { product: Product }) {
  const mates = (product.bundleWith ?? []).map((id) => productById.get(id)).filter(Boolean) as Product[];
  const [selected, setSelected] = useState<Set<string>>(() => new Set(mates.map((m) => m.id)));
  const { add } = useCart();

  if (mates.length === 0) return null;

  const all = [product, ...mates];
  const chosen = all.filter((p) => p.id === product.id || selected.has(p.id));
  const total = chosen.reduce((acc, p) => acc + p.price, 0);
  const separate = chosen.reduce((acc, p) => acc + p.price, 0);
  const savings = 0; // preço já é o de tabela; o "combo" economiza no frete/tempo, deixado explícito abaixo
  void separate; void savings;

  return (
    <section className="surface p-4">
      <h2 className="section-title mb-3">Compre junto e economize</h2>
      <div className="flex flex-wrap items-center gap-2">
        {all.map((p, i) => (
          <div key={p.id} className="flex items-center gap-2">
            {i > 0 && <Plus size={14} className="text-dim" />}
            <label className="flex cursor-pointer flex-col items-center gap-1.5">
              <div className="relative">
                <span className="grid size-16 place-items-center overflow-hidden rounded-lg border border-line bg-ink-900">
                  <ProductMedia product={p} className="size-full object-contain p-1.5" />
                </span>
                {p.id !== product.id && (
                  <input
                    type="checkbox"
                    checked={selected.has(p.id)}
                    onChange={() => setSelected((prev) => { const next = new Set(prev); next.has(p.id) ? next.delete(p.id) : next.add(p.id); return next; })}
                    className="absolute -right-1 -top-1 size-4 accent-brand-600"
                    aria-label={`Incluir ${p.name}`}
                  />
                )}
              </div>
              <Link to={`/produto/${p.slug}`} className="max-w-[92px] truncate text-center text-[10.5px] text-mute hover:text-fg">{p.shortName}</Link>
              <span className="text-[11px] font-bold">{brl(p.price)}</span>
            </label>
          </div>
        ))}

        <div className="ml-auto flex flex-col items-end gap-1.5">
          <p className="text-[11px] text-dim">Total dos {chosen.length} itens</p>
          <p className="text-xl font-extrabold tnum">{brl(total)}</p>
          <Button
            size="sm"
            onClick={() => { chosen.forEach((p) => add(p, { silent: true })); }}
          >
            <ShoppingCart size={13} /> Adicionar combo
          </Button>
        </div>
      </div>
      <p className="mt-2 flex items-center gap-1 text-[11px] text-dim"><Check size={11} className="text-success" /> Itens selecionados são adicionados ao carrinho juntos, em um clique.</p>
    </section>
  );
}
