import { Award, Star } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AccountShell } from '@/components/account/AccountShell';
import { useSession } from '@/state/store';
import { loyaltyRules, tiers } from '@/data/site';
import { Icon } from '@/components/ui/Icon';
import { Progress } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';

export default function Loyalty() {
  const { user } = useSession();
  const points = user?.points ?? 0;
  const tierIndex = tiers.findIndex((t) => t.name === user?.tier);

  return (
    <>
      <Seo title="Pontos e fidelidade" noindex canonical="/minha-conta/fidelidade" />
      <AccountShell title="Programa de fidelidade">
        <div className="surface-2 flex items-center gap-4 p-5">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand-600/20 text-brand-300"><Star size={24} className="fill-current" /></span>
          <div>
            <p className="text-[12px] text-mute">Meus pontos</p>
            <p className="text-3xl font-extrabold tnum">⭐ {points.toLocaleString('pt-BR')}</p>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-4">
          {tiers.map((t, i) => (
            <div key={t.name} className={cn('surface p-3 text-center', i === tierIndex && 'border-brand-500 bg-brand-600/8')}>
              <Award size={18} className={cn('mx-auto', i <= tierIndex ? 'text-brand-400' : 'text-dim')} />
              <p className="mt-1.5 text-[12.5px] font-bold">{t.name}</p>
              <p className="text-[10.5px] text-dim">a partir de {t.from} pts</p>
            </div>
          ))}
        </div>
        <Progress value={((points % 3000) / 3000) * 100} className="mt-3" label="Progresso de nível" />

        <h2 className="mb-2 mt-6 text-[13px] font-bold uppercase tracking-wider text-dim">Como ganhar pontos</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {loyaltyRules.map((r) => (
            <div key={r.title} className="surface flex items-center gap-3 p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-panel-3 text-brand-400"><Icon name={r.icon} size={16} /></span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold">{r.title}</p>
                <p className="text-[11px] text-dim">{r.points} · {r.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-5 rounded-xl border border-line bg-panel p-3 text-[11.5px] text-mute">
          Em breve: troque seus pontos por cupons de desconto direto no carrinho. A estrutura de resgate já está pronta para ser conectada ao backend de fidelidade.
        </p>
      </AccountShell>
    </>
  );
}
