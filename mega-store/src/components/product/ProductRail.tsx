import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '@/types';
import { ProductCard } from './ProductCard';

/** Carrossel horizontal com scroll-snap e setas (teclado e swipe funcionam). */
export function ProductRail({ products, showStock, label }: { products: Product[]; showStock?: boolean; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div ref={ref} className="rail" role="region" aria-label={label} tabIndex={0}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} variant="rail" showStock={showStock} />
        ))}
      </div>
      <button
        type="button"
        onClick={() => scrollBy(-1)}
        className="absolute -left-3 top-1/3 hidden size-8 place-items-center rounded-full border border-line bg-ink-900/92 text-mute shadow-pop backdrop-blur transition hover:text-fg lg:grid"
        aria-label="Anterior"
      >
        <ChevronLeft size={16} />
      </button>
      <button
        type="button"
        onClick={() => scrollBy(1)}
        className="absolute -right-3 top-1/3 hidden size-8 place-items-center rounded-full border border-line bg-ink-900/92 text-mute shadow-pop backdrop-blur transition hover:text-fg lg:grid"
        aria-label="Próximo"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
