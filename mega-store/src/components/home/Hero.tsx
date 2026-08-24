import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { dealsOfTheDay } from '@/data/products';
import { categoryBySlug } from '@/data/categories';
import { ProductMedia } from '@/components/product/ProductMedia';
import { brl, discountPercent, installment } from '@/lib/format';
import { heroBenefits } from '@/data/site';
import { Icon } from '@/components/ui/Icon';
import { cn, prefersReducedMotion } from '@/lib/utils';
import type { Product } from '@/types';

/** Selo do slide — derivado das tags reais do produto, nunca de um índice fixo. */
function eyebrowFor(product: Product): string {
  if (product.tags.includes('ultimas-unidades')) return 'ÚLTIMAS UNIDADES';
  if (product.tags.includes('novidade')) return 'LANÇAMENTO';
  if (product.tags.includes('mais-vendido')) return 'MAIS VENDIDO';
  if (discountPercent(product.price, product.oldPrice) >= 30) return 'OFERTA RELÂMPAGO';
  return (categoryBySlug.get(product.categorySlug)?.name ?? 'OFERTA DO DIA').toUpperCase();
}

const SLIDES = dealsOfTheDay.slice(0, 5).map((p) => ({
  product: p,
  eyebrow: eyebrowFor(p),
  title: p.name,
  subtitle: p.highlights[0] ?? 'Qualidade e desempenho para o seu dia a dia.',
}));

const AUTOPLAY_MS = 6000;

export function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const go = useCallback((next: number) => setIndex((next + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const id = window.setInterval(() => go(index + 1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [index, paused, go]);

  const slide = SLIDES[index];
  const off = discountPercent(slide.product.price, slide.product.oldPrice);
  const parcel = installment(slide.product.price, slide.product.installments);

  return (
    <section
      className="surface-2 group relative overflow-hidden"
      aria-roledescription="carrossel"
      aria-label="Destaques da loja"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchStartX.current = null;
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_320px_at_78%_20%,rgba(139,92,246,.22),transparent_65%)]" />

      <div className="relative grid min-h-[300px] items-center gap-6 px-5 py-8 sm:min-h-[360px] sm:px-9 lg:grid-cols-[1.1fr_0.9fr] lg:py-0">
        <div key={index} className="anim-fade-up">
          <span className="badge badge-brand">{slide.eyebrow}</span>
          <h1 className="mt-3 text-2xl font-extrabold leading-[1.12] text-balance sm:text-3xl lg:text-[2.35rem]">{slide.title}</h1>
          <p className="mt-2 max-w-md text-[13px] leading-relaxed text-mute text-pretty">{slide.subtitle}</p>

          <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
            {off > 0 && <span className="badge badge-discount text-[11px]">-{off}%</span>}
            <span className="text-3xl font-extrabold tnum">{brl(slide.product.price)}</span>
            {slide.product.oldPrice && <span className="price-old text-sm">{brl(slide.product.oldPrice)}</span>}
          </div>
          <p className="mt-1 text-[12.5px] text-dim">{parcel.label}</p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link to={`/produto/${slide.product.slug}`} className="btn btn-primary btn-lg">COMPRAR AGORA</Link>
            <Link to="/ofertas" className="btn btn-outline btn-lg">Ver detalhes</Link>
          </div>
        </div>

        <div key={`media-${index}`} className="relative mx-auto grid aspect-square w-full max-w-[300px] place-items-center anim-scale-in lg:max-w-[360px]">
          <div className="absolute inset-6 rounded-full bg-brand-600/18 blur-3xl" aria-hidden="true" />
          <ProductMedia product={slide.product} className="relative size-full object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,.55)] anim-float" eager />
        </div>
      </div>

      {/* Faixa de benefícios do hero */}
      <div className="relative grid grid-cols-2 gap-px overflow-hidden border-t border-line-soft bg-line-soft sm:grid-cols-3 lg:grid-cols-6">
        {heroBenefits.map((b) => (
          <div key={b.title} className="flex items-center gap-2 bg-panel px-3 py-2.5">
            <Icon name={b.icon} size={15} className="shrink-0 text-brand-400" />
            <span className="min-w-0">
              <span className="block truncate text-[10.5px] font-semibold leading-tight">{b.title}</span>
              <span className="block truncate text-[9.5px] leading-tight text-dim">{b.text}</span>
            </span>
          </div>
        ))}
      </div>

      {/* Controles */}
      <button onClick={() => go(index - 1)} className="absolute left-2 top-[38%] hidden size-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-ink-900/85 text-mute opacity-0 backdrop-blur transition group-hover:opacity-100 hover:text-fg sm:grid" aria-label="Slide anterior">
        <ChevronLeft size={18} />
      </button>
      <button onClick={() => go(index + 1)} className="absolute right-2 top-[38%] hidden size-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-ink-900/85 text-mute opacity-0 backdrop-blur transition group-hover:opacity-100 hover:text-fg sm:grid" aria-label="Próximo slide">
        <ChevronRight size={18} />
      </button>

      <div className="absolute left-1/2 top-[38%] flex -translate-x-1/2 -translate-y-1/2 gap-1.5 sm:hidden" role="tablist" aria-label="Slides">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => go(i)} aria-selected={i === index} role="tab" aria-label={`Slide ${i + 1}`} className={cn('h-1.5 rounded-full transition-all', i === index ? 'w-5 bg-brand-400' : 'w-1.5 bg-white/25')} />
        ))}
      </div>

      <div className="absolute right-4 top-4 hidden gap-1.5 sm:flex" role="tablist" aria-label="Slides">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => go(i)} aria-selected={i === index} role="tab" aria-label={`Slide ${i + 1}`} className={cn('h-1.5 rounded-full transition-all', i === index ? 'w-6 bg-brand-400' : 'w-1.5 bg-white/25 hover:bg-white/45')} />
        ))}
      </div>
    </section>
  );
}
