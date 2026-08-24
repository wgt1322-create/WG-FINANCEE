import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface Crumb { label: string; to?: string; }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Você está aqui" className="flex flex-wrap items-center gap-1 text-[11.5px] text-dim">
      <Link to="/" className="transition hover:text-brand-300">Início</Link>
      {items.map((item, i) => (
        <Fragment key={i}>
          <ChevronRight size={12} className="text-line" aria-hidden="true" />
          {item.to && i < items.length - 1 ? (
            <Link to={item.to} className="transition hover:text-brand-300">{item.label}</Link>
          ) : (
            <span className="text-mute" aria-current="page">{item.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

/** JSON-LD de breadcrumb para o Google. */
export const breadcrumbJsonLd = (items: Crumb[], origin: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ label: 'Início', to: '/' }, ...items].map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.label,
    item: item.to ? `${origin}${item.to}` : undefined,
  })),
});
