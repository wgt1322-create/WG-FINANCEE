import { useMemo } from 'react';
import { productArt } from '@/lib/art';
import type { Product } from '@/types';
import { cn } from '@/lib/utils';
import { useStore } from '@/state/store';

/**
 * Imagem do produto. Por padrão usa a ilustração SVG gerada localmente
 * (data URI — sem request de rede, layout nunca "pula", peso mínimo).
 * Quando o admin envia fotos reais (ver ProductImageManager), elas têm
 * prioridade automaticamente em toda a loja — nenhum outro componente
 * precisa saber a diferença.
 */
export function ProductMedia({
  product, palette, className, sizes: _sizes, eager, index = 0,
}: { product: Product; palette?: string; className?: string; sizes?: string; eager?: boolean; index?: number }) {
  const { state } = useStore();
  const uploaded = state.productImages[product.id];

  const art = useMemo(
    () => productArt(product.art, palette ?? product.variants[0]?.palette, Number(product.id.slice(1))),
    [product, palette],
  );

  const src = uploaded?.[index] ?? uploaded?.[0] ?? art;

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
