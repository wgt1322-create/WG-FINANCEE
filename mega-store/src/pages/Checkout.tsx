import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Banknote, Check, CheckCircle2, ChevronLeft, CreditCard, Loader2, Lock, MapPin, Package, QrCode, ShieldCheck, Wallet,
} from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Stepper } from '@/components/checkout/Stepper';
import { useCart, useSession, useStore } from '@/state/store';
import { Button } from '@/components/ui/primitives';
import { ProductMedia } from '@/components/product/ProductMedia';
import { brl, installment, maskCard, maskCep, maskCpf, maskExpiry, maskPhone } from '@/lib/format';
import { SITE, paymentMethods } from '@/data/site';
import { demoAddresses } from '@/data/account';
import type { Address, Order } from '@/types';
import { quoteShipping } from '@/services/shipping';
import type { ShippingQuote } from '@/services/shipping';
import { uid } from '@/lib/utils';
import { track } from '@/services/analytics';
import { cn } from '@/lib/utils';

const STEPS = ['Identificação', 'Endereço', 'Entrega', 'Pagamento', 'Revisão'];

export default function Checkout() {
  const cart = useCart();
  const { user, addresses, createOrder } = useSession();
  const { toast } = useStore();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');

  const [addressList] = useState<Address[]>(addresses.length ? addresses : demoAddresses);
  const [addressId, setAddressId] = useState(addressList.find((a) => a.isDefault)?.id ?? addressList[0]?.id);
  const [newAddress, setNewAddress] = useState(false);
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');

  const [quote, setQuote] = useState<ShippingQuote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [shippingId, setShippingId] = useState('padrao');

  const [payment, setPayment] = useState<'pix' | 'cartao' | 'boleto' | 'carteira'>('pix');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [installments, setInstallments] = useState(1);

  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (cart.items.length === 0 && !order) navigate('/carrinho', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (step === 2) void beginQuote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const selectedAddress = addressList.find((a) => a.id === addressId);

  const beginQuote = async () => {
    const targetCep = newAddress ? cep : selectedAddress?.cep ?? '';
    if (!targetCep) return;
    setQuoting(true);
    try {
      const q = await quoteShipping(targetCep, cart.subtotal - cart.discount);
      setQuote(q);
    } catch {
      toast({ variant: 'error', title: 'Não foi possível calcular o frete', description: 'Verifique o CEP informado.' });
    } finally {
      setQuoting(false);
    }
  };

  const shippingOption = quote?.options.find((o) => o.id === shippingId);
  const shippingPrice = shippingOption?.price ?? cart.shipping;
  const total = Math.round((cart.subtotal - cart.discount + shippingPrice) * 100) / 100;
  const pixTotal = Math.round(total * 0.95 * 100) / 100;
  const parcel = installment(total, SITE.maxInstallments);

  const canNext = useMemo(() => {
    if (step === 0) return name.trim().length > 2 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && cpf.replace(/\D/g, '').length === 11;
    if (step === 1) return newAddress ? Boolean(cep && street && number && city && state) : Boolean(addressId);
    if (step === 2) return Boolean(shippingOption);
    if (step === 3) return payment !== 'cartao' || (cardNumber.replace(/\s/g, '').length >= 15 && cardName.trim().length > 2 && cardExpiry.length === 5 && cardCvv.length >= 3);
    return true;
  }, [step, name, email, cpf, newAddress, cep, street, number, city, state, addressId, shippingOption, payment, cardNumber, cardName, cardExpiry, cardCvv]);

  const next = () => {
    if (step === 0) track({ type: 'begin_checkout', value: cart.total, items: cart.count });
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const placeOrder = () => {
    setPlacing(true);
    window.setTimeout(() => {
      const addressLabel = newAddress
        ? `${street}, ${number} — ${district}, ${city}/${state}`
        : selectedAddress
          ? `${selectedAddress.street}, ${selectedAddress.number} — ${selectedAddress.district}, ${selectedAddress.city}/${selectedAddress.state}`
          : '';

      const newOrder: Order = {
        id: uid(),
        code: `MG-${Math.floor(100000 + Math.random() * 899999)}`,
        createdAt: new Date().toISOString(),
        status: 'pago',
        items: cart.items.map((i) => ({ productId: i.product.id, name: i.product.name, art: i.product.art, palette: i.product.variants.find((v) => v.id === i.line.variantId)?.palette, qty: i.line.qty, price: i.unitPrice })),
        subtotal: cart.subtotal,
        discount: cart.discount,
        shipping: shippingPrice,
        total,
        payment,
        address: addressLabel,
        tracking: [
          { status: 'aguardando', label: 'Pedido realizado', at: new Date().toISOString() },
          { status: 'pago', label: 'Pagamento aprovado', at: new Date().toISOString() },
          { status: 'preparando', label: 'Preparando o envio', at: null },
          { status: 'enviado', label: 'Pedido enviado', at: null },
          { status: 'transporte', label: 'Em transporte', at: null },
          { status: 'entregue', label: 'Entregue', at: null },
        ],
        estimatedDelivery: new Date(Date.now() + 6 * 86400000).toISOString(),
      };

      createOrder(newOrder);
      track({ type: 'purchase', orderId: newOrder.id, value: newOrder.total });
      setOrder(newOrder);
      setPlacing(false);
    }, 1400);
  };

  if (order) return <OrderConfirmation order={order} />;

  return (
    <>
      <Seo title="Finalizar compra" noindex canonical="/checkout" />
      <div className="mx-auto max-w-[1200px] px-3 py-5 sm:px-4">
        <Link to="/carrinho" className="mb-3 inline-flex items-center gap-1 text-[12.5px] text-mute hover:text-fg"><ChevronLeft size={14} /> Voltar ao carrinho</Link>

        <div className="surface mb-5 p-4">
          <Stepper steps={STEPS} current={step} />
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="surface p-4 sm:p-6">
            {step === 0 && (
              <StepBlock title="Identificação" icon={<Package size={16} />}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Nome completo" value={name} onChange={setName} placeholder="Seu nome completo" className="sm:col-span-2" />
                  <Field label="E-mail" type="email" value={email} onChange={setEmail} placeholder="voce@email.com" />
                  <Field label="CPF" value={cpf} onChange={(v) => setCpf(maskCpf(v))} placeholder="000.000.000-00" />
                  <Field label="Telefone" value={phone} onChange={(v) => setPhone(maskPhone(v))} placeholder="(11) 90000-0000" className="sm:col-span-2" />
                </div>
              </StepBlock>
            )}

            {step === 1 && (
              <StepBlock title="Endereço de entrega" icon={<MapPin size={16} />}>
                <div className="space-y-2.5">
                  {addressList.map((a) => (
                    <label key={a.id} className={cn('flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition', addressId === a.id && !newAddress ? 'border-brand-500 bg-brand-600/8' : 'border-line hover:border-mute')}>
                      <input type="radio" name="address" checked={addressId === a.id && !newAddress} onChange={() => { setAddressId(a.id); setNewAddress(false); }} className="mt-0.5 accent-brand-600" />
                      <div className="text-[12.5px]">
                        <p className="font-semibold">{a.label} {a.isDefault && <span className="badge badge-brand ml-1">Padrão</span>}</p>
                        <p className="text-mute">{a.street}, {a.number}{a.complement ? ` — ${a.complement}` : ''} · {a.district}, {a.city}/{a.state} · {a.cep}</p>
                      </div>
                    </label>
                  ))}
                  <button onClick={() => setNewAddress((v) => !v)} className={cn('flex w-full items-center gap-3 rounded-xl border p-3 text-left text-[12.5px] font-semibold transition', newAddress ? 'border-brand-500 bg-brand-600/8' : 'border-dashed border-line text-mute hover:border-mute')}>
                    + Usar um novo endereço
                  </button>
                  {newAddress && (
                    <div className="grid gap-3 rounded-xl border border-line bg-panel p-3 sm:grid-cols-2">
                      <Field label="CEP" value={cep} onChange={(v) => setCep(maskCep(v))} placeholder="00000-000" />
                      <Field label="Número" value={number} onChange={setNumber} placeholder="Nº" />
                      <Field label="Rua" value={street} onChange={setStreet} placeholder="Nome da rua" className="sm:col-span-2" />
                      <Field label="Bairro" value={district} onChange={setDistrict} placeholder="Bairro" />
                      <Field label="Cidade" value={city} onChange={setCity} placeholder="Cidade" />
                      <Field label="Estado (UF)" value={state} onChange={(v) => setState(v.toUpperCase().slice(0, 2))} placeholder="SP" />
                    </div>
                  )}
                </div>
              </StepBlock>
            )}

            {step === 2 && (
              <StepBlock title="Forma de entrega" icon={<Package size={16} />}>
                {quoting ? (
                  <p className="flex items-center gap-2 text-[13px] text-mute"><Loader2 size={15} className="animate-spin" /> Calculando opções de frete…</p>
                ) : (
                  <div className="space-y-2.5">
                    {(quote?.options ?? []).map((o) => (
                      <label key={o.id} className={cn('flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition', shippingId === o.id ? 'border-brand-500 bg-brand-600/8' : 'border-line hover:border-mute')}>
                        <span className="flex items-center gap-3">
                          <input type="radio" name="shipping" checked={shippingId === o.id} onChange={() => setShippingId(o.id)} className="accent-brand-600" />
                          <span>
                            <span className="block text-[13px] font-semibold">{o.label}</span>
                            <span className="block text-[11.5px] text-dim">{o.eta}{o.note ? ` · ${o.note}` : ''}</span>
                          </span>
                        </span>
                        <span className="text-[13px] font-bold">{o.price === 0 ? 'Grátis' : brl(o.price)}</span>
                      </label>
                    ))}
                    {!quote && <p className="text-[12.5px] text-mute">Volte à etapa de endereço para calcular o frete.</p>}
                    {quote && !quote.remote && <p className="text-[11px] text-dim">Estimativa por região — sem transportadora integrada neste ambiente.</p>}
                  </div>
                )}
              </StepBlock>
            )}

            {step === 3 && (
              <StepBlock title="Pagamento" icon={<CreditCard size={16} />}>
                <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {paymentMethods.map((m) => (
                    <button key={m.id} onClick={() => setPayment(m.id)} className={cn('flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition', payment === m.id ? 'border-brand-500 bg-brand-600/10' : 'border-line hover:border-mute')}>
                      {m.id === 'pix' && <QrCode size={18} className="text-pix" />}
                      {m.id === 'cartao' && <CreditCard size={18} className="text-brand-400" />}
                      {m.id === 'boleto' && <Banknote size={18} className="text-warning" />}
                      {m.id === 'carteira' && <Wallet size={18} className="text-success" />}
                      <span className="text-[11.5px] font-semibold">{m.label}</span>
                      <span className="text-[10px] text-dim">{m.note}</span>
                    </button>
                  ))}
                </div>

                {payment === 'pix' && (
                  <div className="rounded-xl border border-pix/30 bg-pix/8 p-4 text-center">
                    <QrCode size={64} className="mx-auto text-pix" />
                    <p className="mt-2 text-[13px] font-semibold text-pix">{brl(pixTotal)} à vista no Pix</p>
                    <p className="text-[11.5px] text-mute">O QR Code será gerado após a confirmação — nenhum pagamento é processado nesta demonstração.</p>
                  </div>
                )}

                {payment === 'cartao' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Número do cartão" value={cardNumber} onChange={(v) => setCardNumber(maskCard(v))} placeholder="0000 0000 0000 0000" className="sm:col-span-2" inputMode="numeric" />
                    <Field label="Nome impresso no cartão" value={cardName} onChange={setCardName} placeholder="Como está no cartão" className="sm:col-span-2" />
                    <Field label="Validade" value={cardExpiry} onChange={(v) => setCardExpiry(maskExpiry(v))} placeholder="MM/AA" inputMode="numeric" />
                    <Field label="CVV" value={cardCvv} onChange={(v) => setCardCvv(v.replace(/\D/g, '').slice(0, 4))} placeholder="000" inputMode="numeric" />
                    <div className="sm:col-span-2">
                      <label className="label" htmlFor="installments">Parcelamento</label>
                      <select id="installments" value={installments} onChange={(e) => setInstallments(Number(e.target.value))} className="field">
                        {Array.from({ length: SITE.maxInstallments }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>{n}x de {brl(total / n)} {n === 1 ? 'à vista' : 'sem juros'}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {payment === 'boleto' && (
                  <div className="rounded-xl border border-warning/30 bg-warning/8 p-4 text-[12.5px] text-mute">
                    <p>O boleto será gerado na confirmação, com vencimento em 2 dias úteis. O pedido é reservado após a emissão.</p>
                  </div>
                )}

                {payment === 'carteira' && (
                  <div className="rounded-xl border border-success/30 bg-success/8 p-4 text-[12.5px] text-mute">
                    <p>Pague com o saldo da sua carteira digital Mega Store. Estrutura pronta — conecte seu provedor de carteira para ativar.</p>
                  </div>
                )}

                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-dim"><Lock size={11} /> Nenhum dado de pagamento é processado ou armazenado nesta demonstração.</p>
              </StepBlock>
            )}

            {step === 4 && (
              <StepBlock title="Revisão do pedido" icon={<CheckCircle2 size={16} />}>
                <div className="space-y-3">
                  {cart.items.map(({ line, product, total: lineTotal }) => (
                    <div key={`${line.productId}-${line.variantId ?? ''}`} className="flex items-center gap-3 border-b border-line-soft pb-3 last:border-0">
                      <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-ink-900"><ProductMedia product={product} className="size-full object-contain p-1" /></span>
                      <span className="min-w-0 flex-1 text-[12.5px]">{product.name} <span className="text-dim">× {line.qty}</span></span>
                      <span className="text-[13px] font-bold">{brl(lineTotal)}</span>
                    </div>
                  ))}
                  <div className="grid gap-3 pt-2 sm:grid-cols-3">
                    <ReviewCard title="Entrega" text={newAddress ? `${street}, ${number} — ${city}/${state}` : selectedAddress ? `${selectedAddress.street}, ${selectedAddress.number} — ${selectedAddress.city}/${selectedAddress.state}` : '—'} />
                    <ReviewCard title="Frete" text={`${shippingOption?.label ?? '—'} · ${shippingOption ? (shippingOption.price === 0 ? 'Grátis' : brl(shippingOption.price)) : ''}`} />
                    <ReviewCard title="Pagamento" text={paymentMethods.find((m) => m.id === payment)?.label ?? '—'} />
                  </div>
                </div>
              </StepBlock>
            )}

            <div className="mt-6 flex items-center justify-between gap-3">
              <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
                <ChevronLeft size={14} /> Voltar
              </Button>
              {step < STEPS.length - 1 ? (
                <Button onClick={next} disabled={!canNext}>Continuar</Button>
              ) : (
                <Button onClick={placeOrder} loading={placing}>{placing ? 'Processando…' : 'Confirmar pedido'}</Button>
              )}
            </div>
          </div>

          {/* Resumo lateral */}
          <aside className="surface h-fit space-y-2.5 p-4 lg:sticky lg:top-[70px]">
            <p className="mb-1 text-[12px] font-bold uppercase tracking-wider text-dim">{cart.count} {cart.count === 1 ? 'item' : 'itens'}</p>
            <Row label="Subtotal" value={brl(cart.subtotal)} />
            {cart.discount > 0 && <Row label="Desconto" value={`- ${brl(cart.discount)}`} tone="success" />}
            <Row label="Frete" value={step >= 2 && shippingOption ? (shippingOption.price === 0 ? 'Grátis' : brl(shippingOption.price)) : 'A calcular'} />
            <div className="divider my-2" />
            <div className="flex items-baseline justify-between">
              <p className="text-[14px] font-bold">Total</p>
              <p className="text-xl font-extrabold tnum">{brl(total)}</p>
            </div>
            <p className="text-right text-[11px] text-dim">{parcel.label}</p>
            <p className="text-right text-[11.5px] font-semibold text-pix">ou {brl(pixTotal)} no Pix</p>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-dim"><ShieldCheck size={12} className="text-success" /> Ambiente seguro · dados protegidos</p>
          </aside>
        </div>
      </div>
    </>
  );
}

function StepBlock({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="anim-fade-up">
      <h2 className="mb-4 flex items-center gap-2 text-[15px] font-bold">{icon} {title}</h2>
      {children}
    </div>
  );
}

function Field({
  label, value, onChange, placeholder, type = 'text', className, inputMode,
}: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; className?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'] }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="field" inputMode={inputMode} autoComplete="off" />
    </div>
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

function ReviewCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-lg border border-line bg-panel p-3">
      <p className="text-[11px] font-bold uppercase tracking-wider text-dim">{title}</p>
      <p className="mt-1 text-[12px] text-mute">{text}</p>
    </div>
  );
}

function OrderConfirmation({ order }: { order: Order }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-success/15 text-success anim-pop"><Check size={30} /></div>
      <h1 className="mt-4 text-xl font-extrabold">Pedido confirmado!</h1>
      <p className="mt-1.5 text-[13.5px] text-mute">Seu pedido <b className="text-fg">{order.code}</b> foi realizado com sucesso. Acompanhe o status a qualquer momento.</p>
      <div className="surface mt-6 space-y-1.5 p-4 text-left text-[13px]">
        <Row label="Total pago" value={brl(order.total)} />
        <Row label="Forma de pagamento" value={paymentMethods.find((m) => m.id === order.payment)?.label ?? order.payment} />
        <Row label="Previsão de entrega" value={new Date(order.estimatedDelivery).toLocaleDateString('pt-BR')} />
      </div>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link to={`/rastreamento?pedido=${order.code}`} className="btn btn-primary btn-md flex-1">Rastrear pedido</Link>
        <Link to="/produtos" className="btn btn-outline btn-md flex-1">Continuar comprando</Link>
      </div>
    </div>
  );
}
