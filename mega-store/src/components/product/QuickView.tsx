import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Scale, ShoppingCart, Truck } from 'lucide-react';
import { useCart, useCompare, useStore, useWishlist } from '@/state/store';
import { Modal } from '@/components/ui/Modal';
import { Badge, Button, QtyStepper, Rating } from '@/components/ui/primitives';
import { ProductMedia } from './ProductMedia';
import { brl, discountPercent, installment } from '@/lib/format';
import { PALETTE_LABEL, paletteColor, productArt } from '@/lib/art';
import { cn } from '@/lib/utils';
import { flyToCart } from '@/lib/flyToCart';

export function QuickView() {
  const { ui, setUi, cartIconRef } = useStore();
  const product = ui.quickView;
  const { add } = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();
  const [qty, setQty] = useState(1);
  const [variantId, setVariantId] = useState<string | undefined>();
  const [storage, setStorage] = useState<string | undefined>();
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!product) return;
    setQty(1);
    setVariantId(product.variants[0]?.id);
    setStorage(product.storages?.[0]?.label);
  }, [product]);

  if (!product) return null;

  const variant = product.variants.find((v) => v.id === variantId);
  const storageDelta = product.storages?.find((s) => s.label === storage)?.priceDelta ?? 0;
  const price = product.price + storageDelta;
  const off = discountPercent(product.price, product.oldPrice);
  const parcel = installment(price, product.installments);
  const close = () => setUi({ quickView: null });

  return (
    <Modal open onClose={close} size="lg" title="Visualização rápida">
      <div className="grid gap-5 p-5 sm:grid-cols-2">
        <div>
          <div ref={mediaRef} className="grid aspect-square place-items-center overflow-hidden rounded-xl border border-line bg-gradient-to-br from-panel-2 to-ink-900">
            <ProductMedia product={product} palette={variant?.palette} className="size-full object-contain p-8" eager />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {off > 0 && <Badge tone="discount">-{off}% OFF</Badge>}
            {product.tags.includes('mais-vendido') && <Badge tone="brand">Mais vendido</Badge>}
            {product.tags.includes('frete-gratis') && <Badge tone="success">Frete grátis</Badge>}
          </div>
        </div>

        <div className="flex flex-col">
          <p className="text-[11px] uppercase tracking-wider text-dim">{product.brand}</p>
          <h3 className="mt-0.5 text-lg font-bold leading-snug">{product.name}</h3>
          <Rating value={product.rating} count={product.reviewCount} className="mt-1.5" />

          <div className="mt-3">
            {product.oldPrice && <p className="price-old text-[12px]">{brl(product.oldPrice)}</p>}
            <p className="text-2xl font-extrabold tnum">{brl(price)}</p>
            <p className="text-[12px] text-dim">{parcel.label}</p>
            <p className="text-[12px] font-semibold text-pix">
              {brl(Math.round(price * 0.95 * 100) / 100)} à vista no Pix <span className="text-dim">(5% OFF)</span>
            </p>
          </div>

          {product.variants.length > 1 && (
            <fieldset className="mt-3">
              <legend className="label">Cor: {variant ? PALETTE_LABEL[variant.palette] ?? variant.label : ''}</legend>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setVariantId(v.id)}
                    aria-pressed={v.id === variantId}
                    aria-label={v.label}
                    title={v.label}
                    className={cn(
                      'size-7 rounded-full border-2 transition',
                      v.id === variantId ? 'border-brand-400 ring-2 ring-brand-500/30' : 'border-line hover:border-mute',
                    )}
                    style={{ background: paletteColor(v.palette) }}
                  />
                ))}
              </div>
            </fieldset>
          )}

          {product.storages && product.storages.length > 1 && (
            <fieldset className="mt-3">
              <legend className="label">Opção</legend>
              <div className="flex flex-wrap gap-2">
                {product.storages.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => setStorage(s.label)}
                    aria-pressed={s.label === storage}
                    className={cn(
                      'rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition',
                      s.label === storage ? 'border-brand-500 bg-brand-600/15 text-brand-200' : 'border-line text-mute hover:border-mute',
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <p className={cn('mt-3 text-[12px]', product.stock > 10 ? 'text-success' : 'text-warning')}>
            {product.stock > 10 ? '✓ Em estoque' : `Apenas ${product.stock} unidades em estoque`}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[12px] text-mute">
            <Truck size={13} className="text-brand-400" /> Frete grátis acima de R$ 199 · entrega para todo o Brasil
          </p>

          <div className="mt-4 flex items-center gap-2">
            <QtyStepper value={qty} onChange={setQty} max={Math.min(20, product.stock)} />
            <Button
              block
              onClick={() => {
                flyToCart(mediaRef.current, cartIconRef.current, productArt(product.art, variant?.palette, Number(product.id.slice(1))));
                add(product, { qty, variantId, storage });
                close();
              }}
            >
              <ShoppingCart size={15} /> Adicionar ao carrinho
            </Button>
          </div>

          <div className="mt-2 flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={() => wishlist.toggle(product)}>
              <Heart size={13} className={cn(wishlist.has(product.id) && 'fill-brand-400 text-brand-400')} />
              {wishlist.has(product.id) ? 'Nos favoritos' : 'Favoritar'}
            </Button>
            <Button variant="outline" size="sm" className="flex-1" onClick={() => compare.toggle(product)}>
              <Scale size={13} /> {compare.has(product.id) ? 'No comparador' : 'Comparar'}
            </Button>
          </div>

          <Link to={`/produto/${product.slug}`} onClick={close} className="mt-3 text-center text-[12.5px] font-semibold text-brand-400 hover:text-brand-300">
            Ver página completa do produto →
          </Link>
        </div>
      </div>
    </Modal>
  );
}
