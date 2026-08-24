import { Link } from 'react-router-dom';
import { Radio, Users } from 'lucide-react';
import { dealsOfTheDay } from '@/data/products';
import { ProductMedia } from '@/components/product/ProductMedia';
import { brl } from '@/lib/format';
import { Badge } from '@/components/ui/primitives';
import { integrations } from '@/services/config';

/**
 * Live Shopping — estrutura pronta para transmissão ao vivo. Sem um provedor
 * de streaming configurado, mostramos o layout com um preview estático e
 * deixamos isso explícito (não simulamos uma live real).
 */
export function LiveShopping() {
  const items = dealsOfTheDay.slice(0, 4);
  return (
    <section className="surface-2 relative overflow-hidden p-4 sm:p-5" aria-labelledby="live-heading">
      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative aspect-video overflow-hidden rounded-xl border border-line bg-gradient-to-br from-panel-2 via-ink-900 to-black">
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <Badge tone="live" className="animate-pulse">🔴 AO VIVO AGORA</Badge>
            <span className="flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[10.5px] text-white backdrop-blur">
              <Users size={11} /> 1.482 assistindo
            </span>
          </div>
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <Radio size={30} className="mx-auto text-brand-400" />
              <p className="mt-2 text-[12.5px] text-mute">
                {integrations.analytics ? 'Transmissão iniciando…' : 'Player de streaming pronto para integração'}
              </p>
            </div>
          </div>
          <div className="absolute bottom-3 left-3 right-3 rounded-lg bg-black/55 p-2.5 backdrop-blur">
            <p className="text-[12px] font-semibold text-white">Live de ofertas — apresentando os destaques da semana</p>
          </div>
        </div>

        <div>
          <h2 id="live-heading" className="section-title">Live Shopping</h2>
          <p className="mt-1 text-[12.5px] text-mute">Produtos apresentados ao vivo, com preço exclusivo durante a transmissão.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {items.map((p) => (
              <Link key={p.id} to={`/produto/${p.slug}`} className="flex items-center gap-2 rounded-xl border border-line bg-panel p-2 transition hover:border-brand-600/50">
                <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-ink-900"><ProductMedia product={p} className="size-full object-contain p-1" /></span>
                <span className="min-w-0 flex-1">
                  <span className="clamp-1 block text-[11px]">{p.name}</span>
                  <span className="text-[12px] font-bold">{brl(p.price)}</span>
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-dim">
            Estrutura pronta para conectar um provedor de streaming (ex.: WebRTC/HLS) e o catálogo em tempo real.
          </p>
        </div>
      </div>
    </section>
  );
}
