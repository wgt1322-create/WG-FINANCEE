import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Grid3x3 } from 'lucide-react';
import { categories } from '@/data/categories';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/utils';
import { num } from '@/lib/format';

/** Sidebar de categorias da home (com flyout de subcategorias no hover). */
export function CategorySidebar({ className }: { className?: string }) {
  const [hover, setHover] = useState<string | null>(null);

  return (
    <nav className={cn('surface relative overflow-visible', className)} aria-label="Categorias">
      <div className="flex items-center gap-2 rounded-t-xl bg-gradient-to-r from-brand-600 to-brand-700 px-3 py-2.5 text-[12.5px] font-bold text-white">
        <Grid3x3 size={15} />
        Todas as categorias
      </div>

      <ul className="py-1">
        {categories.map((category) => (
          <li
            key={category.slug}
            className="relative"
            onMouseEnter={() => setHover(category.slug)}
            onMouseLeave={() => setHover(null)}
          >
            <Link
              to={`/categoria/${category.slug}`}
              className={cn(
                'flex items-center gap-2.5 px-3 py-[7px] text-[12px] transition',
                hover === category.slug ? 'bg-panel-3 text-fg' : 'text-mute hover:text-fg',
              )}
            >
              <Icon name={category.icon} size={14} className={hover === category.slug ? 'text-brand-400' : 'text-dim'} />
              <span className="min-w-0 flex-1 truncate">{category.name}</span>
              <ChevronRight size={12} className="shrink-0 text-dim" />
            </Link>

            {hover === category.slug && (
              <div className="absolute left-full top-0 z-30 hidden w-[420px] rounded-xl border border-line bg-panel/98 p-3 shadow-pop backdrop-blur-xl anim-fade-in lg:block">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[12.5px] font-bold">{category.name}</p>
                  <span className="text-[11px] text-dim">{num(category.productCount)} produtos</span>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                  {category.children.map((sub) => (
                    <Link
                      key={sub.slug}
                      to={`/categoria/${category.slug}?sub=${sub.slug}`}
                      className="rounded px-1.5 py-1 text-[12px] text-mute transition hover:bg-panel-3 hover:text-brand-300"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </li>
        ))}
        <li>
          <Link to="/produtos" className="flex items-center gap-2.5 px-3 py-[7px] text-[12px] font-semibold text-brand-400 transition hover:text-brand-300">
            <Icon name="Sparkles" size={14} />
            Ver todas categorias
            <ChevronRight size={12} className="ml-auto" />
          </Link>
        </li>
      </ul>
    </nav>
  );
}
