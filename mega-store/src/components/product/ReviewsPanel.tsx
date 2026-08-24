import { useMemo, useState } from 'react';
import { Camera, CheckCircle2, ThumbsUp } from 'lucide-react';
import type { Product, Review } from '@/types';
import { Rating, Progress, Button } from '@/components/ui/primitives';
import { date, num } from '@/lib/format';

export function ReviewsPanel({ product }: { product: Product }) {
  const [filter, setFilter] = useState<number | null>(null);
  const [helpfulSet, setHelpfulSet] = useState<Set<string>>(new Set());
  const [writeOpen, setWriteOpen] = useState(false);

  const distribution = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    for (const r of product.reviews) counts[5 - r.rating]++;
    const total = product.reviews.length || 1;
    return counts.map((c, i) => ({ stars: 5 - i, count: c, pct: (c / total) * 100 }));
  }, [product.reviews]);

  const visible = filter ? product.reviews.filter((r) => r.rating === filter) : product.reviews;

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <div>
        <div className="flex items-baseline gap-2">
          <p className="text-4xl font-extrabold tnum">{product.rating.toFixed(1)}</p>
          <div>
            <Rating value={product.rating} size={14} showValue={false} />
            <p className="text-[11.5px] text-dim">{num(product.reviewCount)} avaliações</p>
          </div>
        </div>
        <div className="mt-3 space-y-1.5">
          {distribution.map((d) => (
            <button key={d.stars} onClick={() => setFilter(filter === d.stars ? null : d.stars)} className="flex w-full items-center gap-2 text-left" aria-pressed={filter === d.stars}>
              <span className="w-6 shrink-0 text-[11px] text-mute">{d.stars}★</span>
              <Progress value={d.pct} className="flex-1" label={`${d.stars} estrelas`} />
              <span className="w-7 shrink-0 text-right text-[11px] text-dim">{d.count}</span>
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" block className="mt-4" onClick={() => setWriteOpen((v) => !v)}>
          Avaliar produto
        </Button>
        {writeOpen && <WriteReviewForm onDone={() => setWriteOpen(false)} />}
      </div>

      <div className="space-y-4">
        {filter && (
          <button onClick={() => setFilter(null)} className="text-[11.5px] text-brand-400 hover:underline">
            Mostrando avaliações de {filter} estrelas · limpar filtro
          </button>
        )}
        {visible.length === 0 ? (
          <p className="text-[13px] text-mute">Nenhuma avaliação com esse filtro ainda.</p>
        ) : (
          visible.map((r) => (
            <ReviewCard
              key={r.id}
              review={r}
              markedHelpful={helpfulSet.has(r.id)}
              onHelpful={() => setHelpfulSet((prev) => new Set(prev).add(r.id))}
            />
          ))
        )}
        <p className="text-[11px] text-dim">
          Avaliações de demonstração — geradas para exemplificar a interface, sem descrever compras reais.
        </p>
      </div>
    </div>
  );
}

function ReviewCard({ review, onHelpful, markedHelpful }: { review: Review; onHelpful: () => void; markedHelpful: boolean }) {
  return (
    <article className="border-b border-line-soft pb-4 last:border-0">
      <div className="flex items-center justify-between gap-2">
        <Rating value={review.rating} showValue={false} size={12} />
        <span className="text-[11px] text-dim">{date(review.date)}</span>
      </div>
      <p className="mt-1.5 text-[13px] font-semibold">{review.title}</p>
      <p className="mt-1 text-[12.5px] leading-relaxed text-mute text-pretty">{review.body}</p>

      {(review.pros?.length || review.cons?.length) && (
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[11.5px]">
          {review.pros?.map((p) => <span key={p} className="text-success">+ {p}</span>)}
          {review.cons?.map((c) => <span key={c} className="text-danger">− {c}</span>)}
        </div>
      )}

      {review.media ? (
        <div className="mt-2 flex gap-1.5">
          {Array.from({ length: review.media }, (_, i) => (
            <span key={i} className="grid size-12 place-items-center rounded-lg border border-dashed border-line text-dim"><Camera size={14} /></span>
          ))}
        </div>
      ) : null}

      <div className="mt-2 flex items-center gap-3 text-[11px] text-dim">
        <span>{review.author}</span>
        {review.verified && <span className="flex items-center gap-1 text-success"><CheckCircle2 size={11} /> Compra verificada</span>}
        <button onClick={onHelpful} disabled={markedHelpful} className="ml-auto flex items-center gap-1 transition hover:text-fg disabled:text-brand-400">
          <ThumbsUp size={11} /> Útil ({review.helpful + (markedHelpful ? 1 : 0)})
        </button>
      </div>
    </article>
  );
}

function WriteReviewForm({ onDone }: { onDone: () => void }) {
  const [stars, setStars] = useState(5);
  const [sent, setSent] = useState(false);

  if (sent) {
    return <p className="mt-3 rounded-lg border border-success/30 bg-success/8 p-3 text-[12px] text-success">Obrigado! Sua avaliação de demonstração foi registrada localmente.</p>;
  }

  return (
    <form
      className="mt-3 space-y-2 rounded-lg border border-line bg-panel p-3"
      onSubmit={(e) => { e.preventDefault(); setSent(true); window.setTimeout(onDone, 1400); }}
    >
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }, (_, i) => (
          <button key={i} type="button" onClick={() => setStars(i + 1)} aria-label={`${i + 1} estrelas`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill={i < stars ? '#fbbf24' : 'none'} stroke={i < stars ? '#fbbf24' : '#3f3f4a'} strokeWidth="1.5">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01z" />
            </svg>
          </button>
        ))}
      </div>
      <textarea required placeholder="Conte como foi sua experiência" className="field h-20 w-full resize-none py-2" />
      <Button size="sm" type="submit">Enviar avaliação</Button>
    </form>
  );
}
