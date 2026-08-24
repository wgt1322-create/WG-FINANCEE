import { useMemo, useState } from 'react';
import { Search, MessageCircle } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Accordion } from '@/components/ui/Accordion';
import { faq, SITE } from '@/data/site';
import { useStore } from '@/state/store';
import { Button } from '@/components/ui/primitives';
import { normalize } from '@/lib/utils';

export default function Faq() {
  const [query, setQuery] = useState('');
  const { setUi } = useStore();

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return faq;
    return faq
      .map((group) => ({ ...group, items: group.items.filter((i) => normalize(i.q).includes(q) || normalize(i.a).includes(q)) }))
      .filter((group) => group.items.length > 0);
  }, [query]);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.flatMap((g) => g.items).map((i) => ({
      '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
  };

  return (
    <>
      <Seo title="Central de ajuda" description="Tire dúvidas sobre pedidos, pagamento, entrega, trocas e devoluções." canonical="/faq" jsonLd={faqJsonLd} />
      <div className="mx-auto max-w-3xl px-4 py-6">
        <Breadcrumbs items={[{ label: 'Central de ajuda' }]} />
        <h1 className="mt-2 text-xl font-extrabold">Central de ajuda</h1>
        <p className="mt-1 text-[13px] text-mute">Encontre respostas rápidas sobre pedidos, pagamento, entrega e mais.</p>

        <div className="relative mt-4">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar na central de ajuda…" className="field h-11 pl-9" />
        </div>

        <div className="mt-6 space-y-6">
          {filtered.map((group) => (
            <div key={group.group}>
              <h2 className="mb-2 text-[12px] font-bold uppercase tracking-wider text-dim">{group.group}</h2>
              <Accordion items={group.items.map((i) => ({ q: i.q, a: i.a }))} />
            </div>
          ))}
          {filtered.length === 0 && <p className="text-[13px] text-mute">Nenhum resultado para "{query}".</p>}
        </div>

        <div className="surface-2 mt-8 flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="text-[13px] font-bold">Não encontrou o que procurava?</p>
            <p className="text-[12px] text-mute">{SITE.supportHours}</p>
          </div>
          <Button onClick={() => setUi({ chatOpen: true })}><MessageCircle size={14} /> Falar com o assistente</Button>
        </div>
      </div>
    </>
  );
}
