import { Link } from 'react-router-dom';
import { ShoppingCart, Tag, Trash2, Truck } from 'lucide-react';
import { useState } from 'react';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useCart, useRecommended, useStore } from '@/state/store';
import { ProductMedia } from '@/components/product/ProductMedia';
import { ProductRail } from '@/components/product/ProductRail';
import { Button, EmptyState, Progress, QtyStepper } from '@/components/ui/primitives';
import { brl, installment } from '@/lib/format';
import { PALETTE_LABEL } from '@/lib/art';
import { SITE } from '@/data/site';

export default function Cart() {
  const cart = useCart();
  const recommended = useRecommended(6);
  const { toast } = useStore();
  const [coupon, setCoupon] = useState('');

  const applyCoupon = () => {
    const result = cart.applyCoupon(coupon);
    toast({ variant: result.ok ? 'success' : 'error', title: result.ok ? 'Cupom aplicado ✓' : 'Não foi possível aplicar', description: result.message });
    if (result.ok) setCoupon('');
  };

  return (
    <>
      <Seo title="Meu carrinho" noindex canonical="/carrinho" />
      <div className="mx-auto max-w-[1200px] px-3 py-5 sm:px-4">
        <Breadcrumbs items={[{ label: 'Carrinho' }]} />
        <h1 className="mt-2 flex items-center gap-2 text-xl font-extrabold"><ShoppingCart size={20} className="text-brand-400" /> Meu carrinho</h1>

        {cart.items.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={<ShoppingCart size={24} />}
              title="Seu carrinho está vazio"
              description="Adicione produtos para continuar sua compra."
              action={<Link to="/ofertas" className="btn btn-primary btn-md">Ver ofertas do dia</Link>}
            />
            {recommended.length > 0 && (
              <section className="mt-8">
                <h2 className="section-title mb-3">Recomendados para você</h2>
                <ProductRail products={recommended} label="Recomendados" />
              </section>
            )}
          </div>
        ) : (
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[12.5px] text-mute">{cart.count} {cart.count === 1 ? 'item' : 'itens'}</p>
                <button onClick={cart.clear} className="flex items-center gap-1 text-[12px] text-dim transition hover:text-danger"><Trash2 size={13} /> Limpar carrinho</button>
              </div>

              <ul className="space-y-2.5">
                {cart.items.map(({ line, product, unitPrice, total }) => (
                  <li key={`${line.productId}-${line.variantId ?? ''}`} className="surface flex gap-3 p-3 sm:p-4">
                    <Link to={`/produto/${product.slug}`} className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-ink-900 sm:size-24">
                      <ProductMedia product={product} palette={product.variants.find((v) => v.id === line.variantId)?.palette} className="size-full object-contain p-2" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link to={`/produto/${product.slug}`} className="text-[13.5px] font-medium hover:text-brand-300">{product.name}</Link>
                          <p className="mt-0.5 text-[11.5px] text-dim">
                            {[line.storage, PALETTE_LABEL[product.variants.find((v) => v.id === line.variantId)?.palette ?? '']].filter(Boolean).join(' · ') || product.brand}
                          </p>
                        </div>
                        <button onClick={() => cart.remove(line.productId, line.variantId)} className="btn btn-ghost size-7 shrink-0 rounded-md p-0" aria-label={`Remover ${product.name}`}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <QtyStepper value={line.qty} onChange={(qty) => cart.setQty(line.productId, qty, line.variantId)} />
                        <div className="text-right">
                          <p className="text-[15px] font-bold tnum">{brl(total)}</p>
                          {line.qty > 1 && <p className="text-[10.5px] text-dim tnum">{brl(unitPrice)} cada</p>}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {recommended.length > 0 && (
                <section className="pt-4">
                  <h2 className="section-title mb-3">Compre também</h2>
                  <ProductRail products={recommended} label="Compre também" />
                </section>
              )}
            </div>

            <aside className="space-y-3 lg:sticky lg:top-[70px] lg:self-start">
              <div className={cart.missingForFreeShipping > 0 ? 'surface p-4' : 'rounded-xl border border-success/35 bg-success/8 p-4'}>
                <p className="mb-2 flex items-center gap-1.5 text-[12.5px]">
                  <Truck size={14} className={cart.missingForFreeShipping > 0 ? 'text-brand-400' : 'text-success'} />
                  {cart.missingForFreeShipping > 0 ? (
                    <>Faltam <b className="text-fg">{brl(cart.missingForFreeShipping)}</b> para <b className="text-success">FRETE GRÁTIS</b></>
                  ) : (
                    <b className="text-success">Frete grátis garantido 🎉</b>
                  )}
                </p>
                <Progress value={cart.freeShippingProgress} tone={cart.missingForFreeShipping > 0 ? 'brand' : 'success'} label="Progresso para frete grátis" />
              </div>

              <div className="surface p-4">
                <label htmlFor="cart-coupon-page" className="label flex items-center gap-1.5"><Tag size={12} /> Cupom de desconto</label>
                <div className="flex gap-2">
                  <input id="cart-coupon-page" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} onKeyDown={(e) => e.key === 'Enter' && applyCoupon()} placeholder="Digite o cupom" className="field h-9 flex-1" />
                  <Button size="sm" variant="soft" onClick={applyCoupon} disabled={!coupon.trim()}>APLICAR</Button>
                </div>
                {cart.coupon && (
                  <p className="mt-2 flex items-center justify-between text-[11.5px] text-success">
                    <span>✓ {cart.coupon.code} aplicado</span>
                    <button onClick={cart.removeCoupon} className="text-dim underline hover:text-danger">remover</button>
                  </p>
                )}
              </div>

              <div className="surface space-y-2 p-4">
                <p className="mb-1 text-[12px] font-bold uppercase tracking-wider text-dim">Resumo do pedido</p>
                <Row label="Subtotal" value={brl(cart.subtotal)} />
                {cart.discount > 0 && <Row label="Desconto" value={`- ${brl(cart.discount)}`} tone="success" />}
                <Row label="Frete" value={cart.shipping === 0 ? 'Grátis' : brl(cart.shipping)} tone={cart.shipping === 0 ? 'success' : undefined} />
                <div className="divider my-2" />
                <div className="flex items-baseline justify-between">
                  <p className="text-[14px] font-bold">Total</p>
                  <p className="text-xl font-extrabold tnum">{brl(cart.total)}</p>
                </div>
                <p className="text-right text-[11px] text-dim">{installment(cart.total, SITE.maxInstallments).label}</p>
                <p className="text-right text-[11.5px] font-semibold text-pix">ou {brl(cart.pixTotal)} no Pix</p>
                <Link to="/checkout" className="btn btn-primary btn-lg mt-2 w-full">FINALIZAR COMPRA</Link>
                <Link to="/produtos" className="btn btn-ghost btn-sm w-full">Continuar comprando</Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: 'success' }) {
  return (
    <div className="flex justify-between text-[13px]">
      <span className="text-mute">{label}</span>
      <span className={tone === 'success' ? 'font-semibold text-success' : 'font-semibold'}>{value}</span>
    </div>
  );
}
