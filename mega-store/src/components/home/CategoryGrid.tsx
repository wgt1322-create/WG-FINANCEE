import { Link } from 'react-router-dom';
import { categories } from '@/data/categories';
import { Icon } from '@/components/ui/Icon';
import { num } from '@/lib/format';
import { SectionHeader } from '@/components/ui/primitives';
import { Reveal } from '@/components/common/Reveal';

export function CategoryGrid() {
  const featured = categories.filter((c) => c.featured);
  return (
    <section aria-labelledby="cat-heading">
      <SectionHeader title="Categorias em destaque" action="Ver todas" actionTo="/produtos" id="cat-heading" />
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
        {featured.map((c, i) => (
          <Reveal key={c.slug} delay={i * 40}>
            <Link
              to={`/categoria/${c.slug}`}
              className="group surface flex flex-col items-center gap-2 px-2 py-4 text-center transition hover:-translate-y-1 hover:border-brand-600/50 hover:shadow-lift"
            >
              <span className="grid size-11 place-items-center rounded-full bg-panel-3 text-brand-400 transition-transform duration-300 group-hover:scale-110 group-hover:bg-brand-600/20">
                <Icon name={c.icon} size={19} />
              </span>
              <span className="text-[11.5px] font-semibold leading-tight">{c.name}</span>
              <span className="text-[10px] text-dim">{num(c.productCount)} produtos</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
