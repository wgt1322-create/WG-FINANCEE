import { Link } from 'react-router-dom';
import { Flame, Gift, Sparkles, Star } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Hero } from '@/components/home/Hero';
import { BenefitsStrip } from '@/components/home/BenefitsStrip';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { CategorySidebar } from '@/components/layout/CategorySidebar';
import { DealsCountdown } from '@/components/home/DealsCountdown';
import { LiveShopping } from '@/components/home/LiveShopping';
import { PersonalizedRow } from '@/components/home/PersonalizedRow';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ProductRail } from '@/components/product/ProductRail';
import { SectionHeader } from '@/components/ui/primitives';
import { dealsOfTheDay, bestSellers, newArrivals } from '@/data/products';
import { coupons } from '@/data/site';
import { useRecentlyViewed, useStore } from '@/state/store';
import { Reveal } from '@/components/common/Reveal';

export default function Home() {
  const { toast } = useStore();
  const recent = useRecentlyViewed();

  const copyCoupon = (code: string) => {
    void navigator.clipboard?.writeText(code).catch(() => {});
    toast({ variant: 'brand', title: 'Cupom copiado ✓', description: `${code} está pronto para colar no carrinho.` });
  };

  return (
    <>
      <Seo
        title="Mega Store — tecnologia, casa e moda com entrega rápida"
        description="Eletrônicos, celulares, informática, casa e moda com frete grátis acima de R$ 199, parcelamento em até 12x e atendimento 24h."
      />

      <div className="mx-auto max-w-[1600px] space-y-8 px-3 py-4 sm:px-4 sm:py-5">
        <div className="grid gap-4 lg:grid-cols-[230px_1fr]">
          <aside className="hidden lg:block" data-intro-step style={{ '--step': 2 } as React.CSSProperties}>
            <CategorySidebar className="sticky top-[70px]" />
          </aside>
          <div data-intro-step style={{ '--step': 2 } as React.CSSProperties}>
            <Hero />
          </div>
        </div>

        <div data-intro-step style={{ '--step': 3 } as React.CSSProperties}>
          <BenefitsStrip />
        </div>

        <div data-intro-step style={{ '--step': 4 } as React.CSSProperties}>
          <CategoryGrid />
        </div>

        {/* Ofertas do dia */}
        <Reveal as="section">
          <SectionHeader title="OFERTAS DO DIA" action="Ver todas" actionTo="/ofertas" icon={<Flame size={17} className="text-danger" />}>
            <DealsCountdown compact />
          </SectionHeader>
          <ProductGrid products={dealsOfTheDay.slice(0, 12)} showStock cols="tight" />
        </Reveal>

        {/* Newsletter / cupom de boas-vindas */}
        <Reveal as="section" className="grid gap-3 sm:grid-cols-2">
          <div className="surface-2 relative overflow-hidden p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-300">Primeira compra?</p>
            <h3 className="mt-1 text-lg font-extrabold">10% OFF com o cupom BEMVINDO10</h3>
            <p className="mt-1 text-[12.5px] text-mute">Use no carrinho e garanta desconto na primeira compra.</p>
            <button onClick={() => copyCoupon('BEMVINDO10')} className="btn btn-primary btn-md mt-3">
              <Gift size={14} /> COPIAR CUPOM
            </button>
            <Gift size={110} className="pointer-events-none absolute -bottom-6 -right-4 text-brand-500/10" aria-hidden="true" />
          </div>
          <div className="surface-2 grid grid-cols-2 gap-2 p-4 sm:grid-cols-2">
            {coupons.slice(1, 3).map((c) => (
              <div key={c.code} className="flex flex-col justify-between rounded-xl border border-line bg-panel p-3">
                <div>
                  <p className="text-[11px] font-bold text-brand-300">🎁 {c.code}</p>
                  <p className="mt-0.5 text-[12px] font-semibold">{c.label}</p>
                  <p className="text-[10.5px] text-dim">{c.description}</p>
                </div>
                <button onClick={() => copyCoupon(c.code)} className="btn btn-soft btn-sm mt-2">Copiar</button>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Mais vendidos */}
        <Reveal as="section">
          <SectionHeader title="Mais vendidos" action="Ver todos" actionTo="/produtos?ordem=vendidos" icon={<Star size={16} className="fill-star text-star" />} />
          <ProductRail products={bestSellers} label="Produtos mais vendidos" />
        </Reveal>

        <Reveal as="section"><LiveShopping /></Reveal>

        {/* Novidades */}
        <Reveal as="section">
          <SectionHeader title="Novidades" action="Ver todas" actionTo="/produtos?ordem=novidades" icon={<Sparkles size={16} className="text-brand-400" />} />
          <ProductGrid products={newArrivals.slice(0, 12)} cols="tight" />
        </Reveal>

        <PersonalizedRow />

        {recent.items.length > 0 && (
          <Reveal as="section">
            <SectionHeader title="Você viu estes produtos recentemente" actionTo="/produtos" action="Continuar comprando" />
            <ProductRail products={recent.items} label="Vistos recentemente" />
          </Reveal>
        )}

        {/* Marcas */}
        <Reveal as="section" className="surface flex flex-wrap items-center justify-center gap-x-10 gap-y-4 px-6 py-6">
          {['Zentro', 'Aurex', 'Vantek', 'Nyxa', 'Lumina', 'Solum', 'Brava', 'Pulsar'].map((b) => (
            <span key={b} className="text-sm font-extrabold tracking-wide text-dim opacity-70 transition hover:opacity-100">{b}</span>
          ))}
          <Link to="/produtos" className="link-more">Ver todas marcas →</Link>
        </Reveal>
      </div>
    </>
  );
}
