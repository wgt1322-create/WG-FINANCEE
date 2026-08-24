import { Gift } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AccountShell } from '@/components/account/AccountShell';
import { coupons } from '@/data/site';
import { useStore } from '@/state/store';
import { Button } from '@/components/ui/primitives';

export default function Coupons() {
  const { toast } = useStore();

  const copy = (code: string) => {
    void navigator.clipboard?.writeText(code).catch(() => {});
    toast({ variant: 'brand', title: 'Cupom copiado ✓', description: code });
  };

  return (
    <>
      <Seo title="Meus cupons" noindex canonical="/minha-conta/cupons" />
      <AccountShell title="Cupons disponíveis">
        <div className="grid gap-3 sm:grid-cols-2">
          {coupons.map((c) => (
            <div key={c.code} className="surface relative overflow-hidden p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-300"><Gift size={13} /> {c.code}</p>
              <p className="mt-1 text-[15px] font-extrabold">{c.label}</p>
              <p className="mt-0.5 text-[12px] text-mute">{c.description}</p>
              {c.minSubtotal && <p className="mt-1 text-[11px] text-dim">Válido a partir de R$ {c.minSubtotal.toLocaleString('pt-BR')}</p>}
              <Button size="sm" variant="soft" className="mt-3" onClick={() => copy(c.code)}>Copiar cupom</Button>
              <Gift size={90} className="pointer-events-none absolute -bottom-6 -right-4 text-brand-500/8" aria-hidden="true" />
            </div>
          ))}
        </div>
      </AccountShell>
    </>
  );
}
