import { useState } from 'react';
import { Copy, Gift, Share2 } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AccountShell } from '@/components/account/AccountShell';
import { useSession, useStore } from '@/state/store';
import { Button } from '@/components/ui/primitives';
import { SITE } from '@/data/site';

export default function Referral() {
  const { user } = useSession();
  const { toast } = useStore();
  const [copied, setCopied] = useState(false);
  const code = user?.referralCode ?? 'MEGA-CONVITE';
  const link = `${SITE.url}/cadastro?ref=${code}`;

  const copy = async () => {
    await navigator.clipboard?.writeText(link).catch(() => {});
    setCopied(true);
    toast({ variant: 'brand', title: 'Link copiado ✓' });
    window.setTimeout(() => setCopied(false), 2000);
  };

  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: 'Mega Store', text: 'Use meu código e ganhe desconto!', url: link }); return; } catch { /* cancelado */ } }
    await copy();
  };

  return (
    <>
      <Seo title="Indique e ganhe" noindex canonical="/minha-conta/indicacao" />
      <AccountShell title="Indique e ganhe">
        <div className="surface-2 relative overflow-hidden p-6 text-center">
          <Gift size={36} className="mx-auto text-brand-400" />
          <h2 className="mt-3 text-lg font-extrabold">Indique um amigo e ganhe R$ 20</h2>
          <p className="mx-auto mt-1 max-w-sm text-[12.5px] text-mute">Seu amigo ganha 10% de desconto na primeira compra e você recebe R$ 20 em créditos quando o pedido dele for concluído.</p>

          <div className="mx-auto mt-5 flex max-w-sm items-center gap-2 rounded-xl border border-line bg-ink-900 p-1.5">
            <code className="flex-1 truncate px-2 text-[12px] text-mute">{link}</code>
            <Button size="sm" onClick={copy}><Copy size={13} /> {copied ? 'Copiado' : 'Copiar'}</Button>
          </div>
          <div className="mt-3 flex justify-center gap-2">
            <Button variant="outline" size="sm" onClick={share}><Share2 size={13} /> Compartilhar</Button>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {[['1', 'Compartilhe seu código', 'Envie o link para amigos e família'], ['2', 'Eles compram com desconto', '10% OFF na primeira compra'], ['3', 'Você ganha crédito', 'R$ 20 após a entrega do pedido']].map(([n, t, d]) => (
            <div key={n} className="surface p-3.5 text-center">
              <span className="mx-auto grid size-8 place-items-center rounded-full bg-brand-600/18 text-[13px] font-bold text-brand-300">{n}</span>
              <p className="mt-2 text-[12.5px] font-semibold">{t}</p>
              <p className="text-[11px] text-dim">{d}</p>
            </div>
          ))}
        </div>
      </AccountShell>
    </>
  );
}
