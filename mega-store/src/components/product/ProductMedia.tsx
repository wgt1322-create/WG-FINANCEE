import { useMemo } from 'react';
import { productArt } from '@/lib/art';
import type { Product } from '@/types';
import { cn } from '@/lib/utils';

/**
 * Imagem do produto. As ilustrações são SVG geradas localmente (data URI):
 * não há request de rede, o layout nunca "pula" e o peso é mínimo.
 */
export function ProductMedia({
  product, palette, className, sizes: _sizes, eager,
}: { product: Product; palette?: string; className?: string; sizes?: string; eager?: boolean }) {
  const src = useMemo(
    () => productArt(product.art, palette ?? product.variants[0]?.palette, Number(product.id.slice(1))),
    [product, palette],
  );
  return (
    <img
      src={src}
      alt={product.name}
      width={200}
      height={200}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : 'auto'}
      draggable={false}
      className={cn('select-none', className)}
    />
  );
}
