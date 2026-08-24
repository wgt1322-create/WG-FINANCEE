import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Gift, ShoppingCart, Tag, Trash2, Truck, X } from 'lucide-react';
import { useCart, useRecommended, useStore } from '@/state/store';
import { Drawer } from '@/components/ui/Drawer';
import { Button, EmptyState, Progress, QtyStepper } from '@/components/ui/primitives';
import { ProductMedia } from '@/components/product/ProductMedia';
import { brl, installment } from '@/lib/format';
import { PALETTE_LABEL } from '@/lib/art';
import { SITE } from '@/data/site';
import { cn } from '@/lib/utils';

export function CartDrawer() {
  const { ui, setUi, toast } = useStore();
  const cart = useCart();
  const recommended = useRecommended(4);
  const [coupon, setCoupon] = useState('');
  const close = () => setUi({ cartOpen: false });

  const applyCoupon = () => {
    const result = cart.applyCoupon(coupon);
    toast({ variant: result.ok ? 'success' : 'error', title: result.ok ? 'Cupom aplicado ✓' : 'Não foi possível aplicar', description: result.message });
    if (result.ok) setCoupon('');
  };

  const parcel = installment(cart.total, SITE.maxInstallments);

  return (
    <Drawer
      open={ui.cartOpen}
      onClose={close}
      title={
        <>
          <ShoppingCart size={16} className="text-brand-400" />
          <span>Meu carrinho ({cart.count})</span>
        </>
      }
      footer={
        cart.items.length > 0 ? (
          <div className="space-y-2.5">
            <dl className="space-y-1 text-[12.5px]">
              <Row label="Subtotal" value={brl(cart.subtotal)} />
              {cart.discount > 0 && <Row label={`Desconto${cart.coupon ? ` (${cart.coupon.code})` : ''}`} value={`- ${brl(cart.discount)}`} tone="success" />}
              <Row label="Frete" value={cart.shipping === 0 ? 'Grátis' : brl(cart.shipping)} tone={cart.shipping === 0 ? 'success' : undefined} />
              <div className="my-1.5 divider" />
              <div className="flex items-baseline justify-between">
                <dt className="text-[13px] font-bold">Total</dt>
                <dd className="text-lg font-extrabold tnum">{brl(cart.total)}</dd>
              </div>
              <p className="text-right text-[11px] text-dim">{parcel.label}</p>
              <p className="text-right text-[11px] font-semibold text-pix">ou {brl(cart.pixTotal)} no Pix (5% OFF)</p>
            </dl>
            <Link to="/checkout" onClick={close} className="btn btn-primary btn-lg w-full">FINALIZAR COMPRA</Link>
            <button onClick={close} className="btn btn-ghost btn-sm w-full">Continuar comprando</button>
          </div>
        ) : undefined
      }
    >
      {cart.items.length === 0 ? (
        <div className="p-4">
          <EmptyState
            icon={<ShoppingCart size={22} />}
            title="Seu carrinho está vazio"
            description="Explore as ofertas do dia e encontre algo que combine com você."
            action={<Link to="/ofertas" onClick={close} className="btn btn-primary btn-md">Ver ofertas do dia</Link>}
          />
          {recommended.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-[12px] font-bold uppercase tracking-wider text-dim">Recomendados para você</p>
              <div className="space-y-2">
                {recommended.map((p) => (
                  <Link key={p.id} to={`/produto/${p.slug}`} onClick={close} className="flex items-center gap-3 rounded-lg border border-line bg-panel p-2 transition hover:border-brand-600/50">
                    <span className="grid size-12 place-items-center overflow-hidden rounded-md bg-ink-900">
                      <ProductMedia product={p} className="size-full object-contain p-1" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="clamp-1 text-[12.5px]">{p.name}</span>
                      <span className="text-[12px] font-bold">{brl(p.price)}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3 p-3">
          <div className="flex items-center justify-between px-1">
            <p className="text-[11.5px] text-dim">{cart.count} {cart.count === 1 ? 'item' : 'itens'}</p>
            <button onClick={cart.clear} className="flex items-center gap-1 text-[11.5px] text-dim transition hover:text-danger">
              <Trash2 size={12} /> Limpar carrinho
            </button>
          </div>

          <ul className="space-y-2">
            {cart.items.map(({ line, product, unitPrice, total }) => (
              <li key={`${line.productId}-${line.variantId ?? ''}`} className="surface flex gap-3 p-2.5">
                <Link to={`/produto/${product.slug}`} onClick={close} className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-ink-900">
                  <ProductMedia product={product} palette={product.variants.find((v) => v.id === line.variantId)?.palette} className="size-full object-contain p-1.5" />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/produto/${product.slug}`} onClick={close} className="clamp-2 text-[12.5px] font-medium leading-snug hover:text-brand-300">
                      {product.name}
                    </Link>
                    <button
                      onClick={() => cart.remove(line.productId, line.variantId)}
                      className="btn btn-ghost size-6 shrink-0 rounded-md p-0"
                      aria-label={`Remover ${product.name} do carrinho`}
                    >
                      <X size={13} />
                    </button>
                  </div>
                  <p className="mt-0.5 text-[11px] text-dim">
                    {[line.storage, PALETTE_LABEL[product.variants.find((v) => v.id === line.variantId)?.palette ?? '']].filter(Boolean).join(' · ') || product.brand}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <QtyStepper value={line.qty} size="sm" onChange={(qty) => cart.setQty(line.productId, qty, line.variantId)} />
                    <div className="text-right">
                      <p className="text-[13px] font-bold tnum">{brl(total)}</p>
                      {line.qty > 1 && <p className="text-[10.5px] text-dim tnum">{brl(unitPrice)} cada</p>}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Progresso do frete grátis */}
          <div className={cn('rounded-xl border p-3', cart.missingForFreeShipping > 0 ? 'border-line bg-panel' : 'border-success/35 bg-success/8')}>
            <p className="mb-2 flex items-center gap-1.5 text-[12px]">
              <Truck size={13} className={cart.missingForFreeShipping > 0 ? 'text-brand-400' : 'text-success'} />
              {cart.missingForFreeShipping > 0 ? (
                <>Faltam <b className="text-fg">{brl(cart.missingForFreeShipping)}</b> para ganhar <b className="text-success">FRETE GRÁTIS</b></>
              ) : (
                <b className="text-success">Você ganhou frete grátis! 🎉</b>
              )}
            </p>
            <Progress value={cart.freeShippingProgress} tone={cart.missingForFreeShipping > 0 ? 'brand' : 'success'} label="Progresso para frete grátis" />
          </div>

          {/* Cupom */}
          <div className="surface p-3">
            <label htmlFor="cart-coupon" className="label flex items-center gap-1.5"><Tag size={12} /> Cupom de desconto</label>
            <div className="flex gap-2">
              <input
                id="cart-coupon"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && applyCoupon()}
                placeholder="Digite o cupom"
                className="field h-9 flex-1"
                autoComplete="off"
              />
              <Button size="sm" variant="soft" onClick={applyCoupon} disabled={!coupon.trim()}>APLICAR</Button>
            </div>
            {cart.coupon && (
              <p className="mt-2 flex items-center justify-between text-[11.5px] text-success">
                <span>✓ {cart.coupon.code} — {cart.coupon.description}</span>
                <button onClick={cart.removeCoupon} className="text-dim underline hover:text-danger">remover</button>
              </p>
            )}
          </div>

          {/* Cupom de boas-vindas */}
          {!cart.coupon && (
            <div className="relative overflow-hidden rounded-xl border border-brand-600/40 bg-gradient-to-r from-brand-700/35 to-brand-600/12 p-3">
              <p className="text-[12.5px] font-bold">Primeira compra?</p>
              <p className="mt-0.5 text-[11.5px] text-mute">Use o cupom</p>
              <div className="mt-2 flex items-center gap-2">
                <code className="rounded-md border border-brand-500/50 bg-ink-950/60 px-2 py-1 text-[12px] font-bold tracking-wider text-brand-200">BEMVINDO10</code>
                <button
                  onClick={() => { setCoupon('BEMVINDO10'); }}
                  className="btn btn-soft btn-sm"
                >
                  Usar cupom
                </button>
              </div>
              <Gift size={64} className="pointer-events-none absolute -bottom-3 -right-2 text-brand-500/20" aria-hidden="true" />
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: 'success' }) {
  return (
    <div className="flex justify-between">
      <dt className="text-mute">{label}</dt>
      <dd className={cn('font-semibold tnum', tone === 'success' ? 'text-success' : 'text-fg')}>{value}</dd>
    </div>
  );
}
