import { useState } from 'react';
import { Bell, Mail, MessageSquare, Percent, Truck } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AccountShell } from '@/components/account/AccountShell';
import { Switch } from '@/components/ui/primitives';

const ITEMS = [
  { key: 'orders', icon: Truck, title: 'Atualizações de pedidos', desc: 'Status de envio, entrega e pagamento', defaultOn: true },
  { key: 'offers', icon: Percent, title: 'Ofertas e promoções', desc: 'Cupons e ofertas relâmpago', defaultOn: true },
  { key: 'price', icon: Bell, title: 'Alertas de preço e estoque', desc: 'Quando um produto salvo baixar de preço', defaultOn: true },
  { key: 'chat', icon: MessageSquare, title: 'Mensagens do atendimento', desc: 'Respostas do chat e do assistente', defaultOn: true },
  { key: 'news', icon: Mail, title: 'Novidades por e-mail', desc: 'Newsletter semanal', defaultOn: false },
];

export default function Notifications() {
  const [state, setState] = useState(() => Object.fromEntries(ITEMS.map((i) => [i.key, i.defaultOn])));

  return (
    <>
      <Seo title="Notificações" noindex canonical="/minha-conta/notificacoes" />
      <AccountShell title="Preferências de notificação">
        <div className="surface divide-y divide-line-soft">
          {ITEMS.map((item) => (
            <label key={item.key} className="flex items-center gap-3 px-4 py-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-panel-3 text-brand-400"><item.icon size={16} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12.5px] font-semibold">{item.title}</span>
                <span className="block text-[11px] text-dim">{item.desc}</span>
              </span>
              <Switch checked={state[item.key]} onChange={(v) => setState((s) => ({ ...s, [item.key]: v }))} label={item.title} />
            </label>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-dim">Preferências salvas localmente nesta demonstração — conecte um backend para persistir por conta.</p>
      </AccountShell>
    </>
  );
}
