import { memo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, Scale, ShoppingCart, Truck } from 'lucide-react';
import type { Product } from '@/types';
import { brl, discountPercent, installment } from '@/lib/format';
import { cn } from '@/lib/utils';
import { flyToCart } from '@/lib/flyToCart';
import { productArt } from '@/lib/art';
import { useCart, useCompare, useStore, useWishlist } from '@/state/store';
import { Badge, Progress, Rating } from '@/components/ui/primitives';
import { ProductMedia } from './ProductMedia';

export interface ProductCardProps {
  product: Product;
  /** 'grid' é o padrão da referência; 'rail' encolhe para carrosséis. */
  variant?: 'grid' | 'rail' | 'list';
  showStock?: boolean;
  eager?: boolean;
  className?: string;
}

function ProductCardBase({ product, variant = 'grid', showStock, eager, className }: ProductCardProps) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const { add } = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();
  const { setUi, cartIconRef } = useStore();

  const off = discountPercent(product.price, product.oldPrice);
  const parcel = installment(product.price, product.installments);
  const isFavorite = wishlist.has(product.id);
  const inCompare = compare.has(product.id);
  const soldRatio = Math.min(96, Math.round((product.sold / (product.sold + product.stock)) * 100));

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    flyToCart(mediaRef.current, cartIconRef.current, productArt(product.art, product.variants[0]?.palette, Number(product.id.slice(1))));
    add(product);
  };

  if (variant === 'list') {
    return (
      <article className={cn('surface flex gap-3 p-3 transition hover:border-brand-600/40', className)}>
        <Link to={`/produto/${product.slug}`} className="shrink-0">
          <div className="grid size-24 place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-panel-2 to-ink-900">
            <ProductMedia product={product} className="size-full object-contain p-2" />
          </div>
        </Link>
        <div className="min-w-0 flex-1">
          <Link to={`/produto/${product.slug}`} className="line-clamp-2 text-[13px] font-medium leading-snug hover:text-brand-300">
            {product.name}
          </Link>
          <Rating value={product.rating} count={product.reviewCount} className="mt-1" />
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
            {product.oldPrice && <span className="price-old text-[11px]">{brl(product.oldPrice)}</span>}
            <span className="price-now text-[15px]">{brl(product.price)}</span>
            {off > 0 && <Badge tone="discount">-{off}%</Badge>}
          </div>
          <p className="price-installment mt-0.5 text-[11px]">{parcel.label}</p>
        </div>
        <div className="flex flex-col justify-center gap-1.5">
          <button onClick={handleAdd} className="btn btn-primary btn-sm" aria-label={`Adicionar ${product.name} ao carrinho`}>
            <ShoppingCart size={13} /> Comprar
          </button>
          <button
            onClick={() => wishlist.toggle(product)}
            className={cn('btn btn-outline btn-sm', isFavorite && 'border-brand-500 text-brand-300')}
            aria-pressed={isFavorite}
            aria-label="Favoritar"
          >
            <Heart size={13} className={cn(isFavorite && 'fill-brand-400 text-brand-400')} /> Salvar
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className={cn('product-card group', variant === 'rail' && 'w-[168px] sm:w-[186px]', className)}>
      {/* Selos */}
      <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex items-start justify-between gap-2">
        <div className="flex flex-col items-start gap-1">
          {off > 0 && <Badge tone="discount">-{off}%</Badge>}
          {product.tags.includes('novidade') && off === 0 && <Badge tone="brand">Novo</Badge>}
          {product.tags.includes('ultimas-unidades') && <Badge tone="warning">Últimas unidades</Badge>}
        </div>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); wishlist.toggle(product); }}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Remover ${product.name} dos favoritos` : `Adicionar ${product.name} aos favoritos`}
          className={cn(
            'pointer-events-auto grid size-7 place-items-center rounded-full border border-line bg-ink-900/85 backdrop-blur transition',
            'opacity-0 group-hover:opacity-100 focus-visible:opacity-100 max-sm:opacity-100',
            isFavorite && 'border-brand-500/60 opacity-100',
          )}
        >
          <Heart size={13} className={cn('transition', isFavorite ? 'fill-brand-400 text-brand-400' : 'text-mute')} />
        </button>
      </div>

      <Link to={`/produto/${product.slug}`} className="block" aria-label={product.name}>
        <div className="product-media" ref={mediaRef}>
          <ProductMedia product={product} eager={eager} />
          {/* Ações rápidas no hover */}
          <div className="product-actions">
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); setUi({ quickView: product }); }}
              className="btn btn-soft btn-sm flex-1 bg-ink-900/92 backdrop-blur"
              aria-label={`Visualização rápida de ${product.name}`}
            >
              <Eye size={13} /> Ver
            </button>
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); compare.toggle(product); }}
              className={cn('btn btn-soft btn-sm size-8 bg-ink-900/92 p-0 backdrop-blur', inCompare && 'border-brand-500 text-brand-300')}
              aria-pressed={inCompare}
              aria-label="Comparar"
            >
              <Scale size={13} />
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className="btn btn-primary btn-sm size-8 p-0"
              aria-label={`Adicionar ${product.name} ao carrinho`}
            >
              <ShoppingCart size={13} />
            </button>
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-2.5 pt-2">
        <Link to={`/produto/${product.slug}`} className="clamp-2 text-[12.5px] font-medium leading-snug transition-colors hover:text-brand-300">
          {product.name}
        </Link>

        <Rating value={product.rating} count={product.reviewCount} />

        <div className="mt-auto pt-1">
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="price-now text-[15px]">{brl(product.price)}</span>
            {product.oldPrice && <span className="price-old text-[11px]">{brl(product.oldPrice)}</span>}
          </div>
          <p className="price-installment mt-0.5 text-[11px] tnum">{parcel.times}x de {brl(parcel.value)}</p>
          {product.tags.includes('frete-gratis') && (
            <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-semibold text-success">
              <Truck size={11} /> Frete grátis
            </p>
          )}
          {showStock && (
            <div className="mt-1.5 space-y-1">
              <Progress value={soldRatio} tone={soldRatio > 80 ? 'danger' : 'brand'} label="Estoque vendido" />
              <p className="text-[10px] text-dim">
                {soldRatio > 80 ? 'Últimas unidades!' : `${product.stock} unidades disponíveis`}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export const ProductCard = memo(ProductCardBase);
