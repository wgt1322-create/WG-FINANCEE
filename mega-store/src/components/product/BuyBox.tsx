import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Heart, Scale, Share2, ShieldCheck, ShoppingCart, Truck, Zap } from 'lucide-react';
import type { Product } from '@/types';
import { useAlerts, useCart, useCompare, useStore, useWishlist } from '@/state/store';
import { Button, Progress, QtyStepper } from '@/components/ui/primitives';
import { brl, discountPercent, installment } from '@/lib/format';
import { PALETTE_LABEL, paletteColor, productArt } from '@/lib/art';
import { flyToCart } from '@/lib/flyToCart';
import { cn } from '@/lib/utils';

export function BuyBox({
  product, variantId, onVariantChange, storage, onStorageChange, mediaRef,
}: {
  product: Product;
  variantId?: string;
  onVariantChange: (id: string) => void;
  storage?: string;
  onStorageChange: (label: string) => void;
  mediaRef: React.RefObject<HTMLElement | null>;
}) {
  const [qty, setQty] = useState(1);
  const [alertTarget, setAlertTarget] = useState('');
  const { add } = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();
  const alerts = useAlerts();
  const { cartIconRef, toast } = useStore();
  const navigate = useNavigate();

  const variant = product.variants.find((v) => v.id === variantId);
  const storageDelta = product.storages?.find((s) => s.label === storage)?.priceDelta ?? 0;
  const price = product.price + storageDelta;
  const oldPrice = product.oldPrice ? product.oldPrice + storageDelta : undefined;
  const off = discountPercent(price, oldPrice);
  const parcel = installment(price, product.installments);
  const pix = Math.round(price * 0.95 * 100) / 100;
  const soldRatio = Math.min(97, Math.round((product.sold / (product.sold + product.stock)) * 100));
  const existingAlert = alerts.priceTargetFor(product.id);

  const buyNow = () => {
    add(product, { qty, variantId, storage, silent: true });
    navigate('/checkout');
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: product.name, url }); return; } catch { /* usuário cancelou */ }
    }
    await navigator.clipboard?.writeText(url).catch(() => {});
    toast({ variant: 'info', title: 'Link copiado ✓', description: 'Cole para compartilhar este produto.' });
  };

  return (
    <div className="surface space-y-4 p-4">
      {off > 0 && <p className="badge badge-discount w-fit text-[11px]">-{off}% OFF</p>}
      {oldPrice && <p className="price-old text-[13px]">{brl(oldPrice)}</p>}
      <div>
        <p className="text-[28px] font-extrabold leading-none tnum">{brl(price)}</p>
        <p className="mt-1.5 text-[12.5px] text-mute">{parcel.label}</p>
        <p className="text-[12.5px] font-semibold text-pix">{brl(pix)} no Pix <span className="font-normal text-dim">(5% OFF)</span></p>
      </div>

      {product.variants.length > 1 && (
        <fieldset>
          <legend className="label">Cor: <span className="text-fg">{variant ? PALETTE_LABEL[variant.palette] ?? variant.label : ''}</span></legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <button
                key={v.id}
                onClick={() => onVariantChange(v.id)}
                aria-pressed={v.id === variantId}
                title={v.label}
                className={cn('size-8 rounded-full border-2 transition', v.id === variantId ? 'border-brand-400 ring-2 ring-brand-500/30' : 'border-line hover:border-mute')}
                style={{ background: paletteColor(v.palette) }}
              />
            ))}
          </div>
        </fieldset>
      )}

      {product.storages && product.storages.length > 1 && (
        <fieldset>
          <legend className="label">Armazenamento / opção</legend>
          <div className="flex flex-wrap gap-2">
            {product.storages.map((s) => (
              <button
                key={s.label}
                onClick={() => onStorageChange(s.label)}
                aria-pressed={s.label === storage}
                className={cn('rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition', s.label === storage ? 'border-brand-500 bg-brand-600/15 text-brand-200' : 'border-line text-mute hover:border-mute')}
              >
                {s.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="rounded-xl border border-line bg-ink-900 p-3">
        <label htmlFor="cep" className="label flex items-center gap-1.5"><Truck size={13} /> Calcular frete e prazo</label>
        <ShippingMiniCalc />
      </div>

      <div>
        <p className={cn('text-[12.5px] font-semibold', product.stock > 10 ? 'text-success' : product.stock > 0 ? 'text-warning' : 'text-danger')}>
          {product.stock === 0 ? 'Fora de estoque' : product.stock > 10 ? '✓ Em estoque' : `Restam apenas ${product.stock} unidades`}
        </p>
        {product.stock > 0 && product.stock <= 15 && (
          <div className="mt-1.5"><Progress value={soldRatio} tone="danger" label="Estoque vendido" /></div>
        )}
      </div>

      {product.stock > 0 ? (
        <div className="flex items-center gap-2">
          <QtyStepper value={qty} onChange={setQty} max={Math.min(20, product.stock)} />
          <Button block onClick={buyNow}><Zap size={15} /> COMPRAR AGORA</Button>
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-panel-2 p-3">
          <p className="mb-2 text-[12.5px] text-mute">🔔 Avise-me quando voltar ao estoque</p>
          <Button variant="outline" block onClick={() => alerts.setStockAlert(product.id)}>Quero ser avisado</Button>
        </div>
      )}

      {product.stock > 0 && (
        <Button
          variant="outline"
          block
          onClick={() => {
            flyToCart(mediaRef.current as HTMLElement | null, cartIconRef.current, productArt(product.art, variant?.palette, Number(product.id.slice(1))));
            add(product, { qty, variantId, storage });
          }}
        >
          <ShoppingCart size={15} /> Adicionar ao carrinho
        </Button>
      )}

      <div className="grid grid-cols-3 gap-2">
        <Button variant="soft" size="sm" onClick={() => wishlist.toggle(product)}>
          <Heart size={13} className={cn(wishlist.has(product.id) && 'fill-brand-400 text-brand-400')} /> Salvar
        </Button>
        <Button variant="soft" size="sm" onClick={() => compare.toggle(product)}>
          <Scale size={13} /> Comparar
        </Button>
        <Button variant="soft" size="sm" onClick={share}>
          <Share2 size={13} /> Compartilhar
        </Button>
      </div>

      {/* Alerta de preço */}
      <div className="rounded-xl border border-line bg-ink-900 p-3">
        {existingAlert ? (
          <p className="flex items-center justify-between text-[12px] text-brand-300">
            <span>🔔 Avisaremos em {brl(existingAlert)}</span>
            <button onClick={() => alerts.removePriceAlert(product.id)} className="text-dim underline hover:text-danger">remover</button>
          </p>
        ) : (
          <>
            <label htmlFor="price-alert" className="label flex items-center gap-1.5"><Bell size={12} /> Avise-me quando chegar a</label>
            <div className="flex gap-2">
              <input
                id="price-alert"
                type="number"
                inputMode="decimal"
                placeholder={`${Math.round(price * 0.85)}`}
                value={alertTarget}
                onChange={(e) => setAlertTarget(e.target.value)}
                className="field h-8 flex-1 text-[12px]"
              />
              <Button size="sm" variant="soft" disabled={!alertTarget} onClick={() => { alerts.setPriceAlert(product.id, Number(alertTarget)); setAlertTarget(''); }}>Ativar</Button>
            </div>
          </>
        )}
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-dim">
        <ShieldCheck size={13} className="text-success" /> Compra 100% segura · Vendido e entregue por Mega Store
      </p>
    </div>
  );
}

function ShippingMiniCalc() {
  const [cep, setCep] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const calc = async () => {
    if (cep.replace(/\D/g, '').length !== 8) { setResult('CEP inválido.'); return; }
    setLoading(true);
    const { quoteShipping } = await import('@/services/shipping');
    try {
      const quote = await quoteShipping(cep, 0);
      const cheapest = quote.options.find((o) => o.id === 'padrao');
      setResult(cheapest ? `Chega em ${cheapest.eta} · ${cheapest.price === 0 ? 'Grátis' : brl(cheapest.price)}` : 'Frete calculado.');
    } catch {
      setResult('Não foi possível calcular. Verifique o CEP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex gap-2">
        <input
          id="cep"
          value={cep}
          onChange={(e) => setCep(e.target.value)}
          placeholder="00000-000"
          className="field h-8 flex-1 text-[12px]"
          inputMode="numeric"
          maxLength={9}
        />
        <Button size="sm" variant="soft" onClick={calc} loading={loading}>CALCULAR</Button>
      </div>
      {result && <p className="mt-1.5 text-[11.5px] text-mute">{result}</p>}
      <a href="https://buscacepinter.correios.com.br/app/endereco/index.php" target="_blank" rel="noreferrer" className="mt-1 inline-block text-[11px] text-brand-400 hover:underline">
        Não sei meu CEP
      </a>
    </div>
  );
}
