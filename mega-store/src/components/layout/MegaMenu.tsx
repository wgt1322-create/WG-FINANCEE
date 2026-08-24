import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Flame } from 'lucide-react';
import { categories } from '@/data/categories';
import { productsByCategory } from '@/data/products';
import { Icon } from '@/components/ui/Icon';
import { ProductMedia } from '@/components/product/ProductMedia';
import { brl, discountPercent } from '@/lib/format';
import { Badge } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';

/** Painel do mega menu — colunas de subcategorias + destaques da categoria ativa. */
export function MegaMenu({ onNavigate }: { onNavigate: () => void }) {
  const [active, setActive] = useState(categories[0].slug);
  const category = categories.find((c) => c.slug === active) ?? categories[0];
  const featured = productsByCategory(category.slug).slice(0, 3);

  return (
    <div className="grid max-h-[70vh] grid-cols-1 overflow-hidden rounded-xl border border-line bg-panel/98 shadow-pop backdrop-blur-xl md:grid-cols-[230px_1fr]">
      <ul className="max-h-[70vh] overflow-y-auto border-line py-2 md:border-r" role="menu">
        {categories.map((c) => (
          <li key={c.slug} role="none">
            <Link
              to={`/categoria/${c.slug}`}
              role="menuitem"
              onMouseEnter={() => setActive(c.slug)}
              onFocus={() => setActive(c.slug)}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2 text-[12.5px] transition',
                c.slug === active ? 'bg-brand-600/14 text-fg' : 'text-mute hover:bg-panel-3 hover:text-fg',
              )}
            >
              <Icon name={c.icon} size={15} className={c.slug === active ? 'text-brand-400' : 'text-dim'} />
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
              <ChevronRight size={13} className="text-dim" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="max-h-[70vh] overflow-y-auto p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold">{category.name}</h3>
          <Link to={`/categoria/${category.slug}`} onClick={onNavigate} className="link-more">
            Ver tudo <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {category.children.map((sub) => (
            <Link
              key={sub.slug}
              to={`/categoria/${category.slug}?sub=${sub.slug}`}
              onClick={onNavigate}
              className="rounded-md px-2 py-1.5 text-[12.5px] text-mute transition hover:bg-panel-3 hover:text-brand-300"
            >
              {sub.name}
            </Link>
          ))}
        </div>

        <div className="mt-4 border-t border-line-soft pt-3">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-dim">
            <Flame size={12} className="text-brand-400" /> Destaques em {category.name}
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {featured.map((p) => {
              const off = discountPercent(p.price, p.oldPrice);
              return (
                <Link
                  key={p.id}
                  to={`/produto/${p.slug}`}
                  onClick={onNavigate}
                  className="group flex gap-2 rounded-lg border border-line bg-ink-900 p-2 transition hover:border-brand-600/50"
                >
                  <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-panel">
                    <ProductMedia product={p} className="size-full object-contain p-1 transition group-hover:scale-110" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="clamp-2 text-[11.5px] leading-snug">{p.name}</span>
                    <span className="mt-0.5 flex items-center gap-1.5">
                      <span className="text-[12px] font-bold">{brl(p.price)}</span>
                      {off > 0 && <Badge tone="discount">-{off}%</Badge>}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
