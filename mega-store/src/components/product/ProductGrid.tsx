import type { Product } from '@/types';
import { cn } from '@/lib/utils';
import { ProductCard } from './ProductCard';
import { ProductCardSkeleton } from '@/components/ui/primitives';
import { Reveal } from '@/components/common/Reveal';

export function ProductGrid({
  products, loading, cols = 'auto', showStock, className, eagerCount = 6,
}: {
  products: Product[];
  loading?: boolean;
  cols?: 'auto' | 'tight' | 'wide';
  showStock?: boolean;
  className?: string;
  eagerCount?: number;
}) {
  const grid =
    cols === 'tight'
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6'
      : cols === 'wide'
        ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
        : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6';

  if (loading) {
    return (
      <div className={cn('grid gap-3', grid, className)}>
        {Array.from({ length: 12 }, (_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    );
  }

  return (
    <div className={cn('grid gap-3', grid, className)}>
      {products.map((product, i) => (
        <Reveal key={product.id} delay={Math.min(i, 11) * 45}>
          <ProductCard product={product} showStock={showStock} eager={i < eagerCount} />
        </Reveal>
      ))}
    </div>
  );
}
