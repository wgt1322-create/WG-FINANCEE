import { Link } from 'react-router-dom';
import { Scale, ShoppingCart, Trash2 } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useCart, useCompare } from '@/state/store';
import { ProductMedia } from '@/components/product/ProductMedia';
import { Rating, EmptyState, Button } from '@/components/ui/primitives';
import { brl } from '@/lib/format';
import { unique } from '@/lib/utils';

export default function Compare() {
  const compare = useCompare();
  const cart = useCart();
  const items = compare.items;

  const specGroups = unique(items.flatMap((p) => p.specs.map((s) => s.label)));

  return (
    <>
      <Seo title="Comparar produtos" noindex canonical="/comparar" />
      <div className="mx-auto max-w-[1200px] px-3 py-5 sm:px-4">
        <Breadcrumbs items={[{ label: 'Comparar produtos' }]} />
        <h1 className="mt-2 flex items-center gap-2 text-xl font-extrabold"><Scale size={20} className="text-brand-400" /> Comparador de produtos</h1>
        <p className="mt-1 text-[13px] text-mute">Compare até 4 produtos lado a lado: preço, avaliação e especificações.</p>

        {items.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={<Scale size={22} />}
              title="Nenhum produto no comparador"
              description="Adicione produtos pelo botão de comparar em qualquer card ou página de produto."
              action={<Link to="/produtos" className="btn btn-primary btn-md">Explorar produtos</Link>}
            />
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] border-separate border-spacing-0">
              <thead>
                <tr>
                  <th className="w-40 text-left text-[11px] font-bold uppercase tracking-wider text-dim">Produto</th>
                  {items.map((p) => (
                    <th key={p.id} className="w-56 border-b border-line px-3 pb-4 text-left align-top">
                      <div className="surface relative p-3">
                        <button onClick={() => compare.toggle(p)} className="absolute right-2 top-2 text-dim hover:text-danger" aria-label={`Remover ${p.name}`}>
                          <Trash2 size={13} />
                        </button>
                        <Link to={`/produto/${p.slug}`} className="grid aspect-square place-items-center overflow-hidden rounded-lg bg-ink-900">
                          <ProductMedia product={p} className="size-full object-contain p-4" />
                        </Link>
                        <Link to={`/produto/${p.slug}`} className="mt-2 block clamp-2 text-[12px] font-medium hover:text-brand-300">{p.name}</Link>
                        <Rating value={p.rating} count={p.reviewCount} className="mt-1" />
                        <p className="mt-1.5 text-[15px] font-extrabold">{brl(p.price)}</p>
                        <Button size="sm" block className="mt-2" onClick={() => cart.add(p)}><ShoppingCart size={12} /> Adicionar</Button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {specGroups.map((label, i) => (
                  <tr key={label} className={i % 2 === 0 ? 'bg-panel/40' : ''}>
                    <td className="px-2 py-2.5 text-[12px] font-semibold text-mute">{label}</td>
                    {items.map((p) => (
                      <td key={p.id} className="px-3 py-2.5 text-[12.5px]">{p.specs.find((s) => s.label === label)?.value ?? '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
