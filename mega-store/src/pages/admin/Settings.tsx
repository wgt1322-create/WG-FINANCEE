import { useState } from 'react';
import { CheckCircle2, Globe, Palette, Plug, Truck, XCircle } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AdminHeader, Panel } from '@/components/admin/common';
import { integrations } from '@/services/config';
import { Button, Switch } from '@/components/ui/primitives';
import { SITE } from '@/data/site';

const INTEGRATIONS = [
  { key: 'catalog', label: 'Catálogo (API / Supabase)', desc: 'VITE_API_BASE_URL ou VITE_SUPABASE_URL', on: integrations.catalog },
  { key: 'ai', label: 'IA de compras', desc: 'VITE_AI_ENDPOINT', on: integrations.ai },
  { key: 'imageSearch', label: 'Busca por imagem', desc: 'VITE_IMAGE_SEARCH_ENDPOINT', on: integrations.imageSearch },
  { key: 'humanSupport', label: 'Atendimento humano', desc: 'VITE_SUPPORT_WS_URL', on: integrations.humanSupport },
  { key: 'shipping', label: 'Frete (transportadora)', desc: 'VITE_SHIPPING_ENDPOINT', on: integrations.shipping },
  { key: 'payments', label: 'Pagamentos', desc: 'VITE_PAYMENTS_ENDPOINT', on: integrations.payments },
  { key: 'analytics', label: 'Analytics externo', desc: 'VITE_ANALYTICS_ENDPOINT', on: integrations.analytics },
];

export default function AdminSettings() {
  const [storeName, setStoreName] = useState(SITE.name);
  const [freeShipping, setFreeShipping] = useState(String(SITE.freeShippingFrom));
  const [maintenance, setMaintenance] = useState(false);

  return (
    <>
      <Seo title="Configurações — Admin" noindex canonical="/admin/configuracoes" />
      <AdminHeader title="Configurações" subtitle="Preferências gerais da loja e integrações" />

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="Loja" action={<Globe size={15} className="text-brand-400" />}>
          <div className="space-y-3">
            <div><label className="label">Nome da loja</label><input value={storeName} onChange={(e) => setStoreName(e.target.value)} className="field" /></div>
            <div><label className="label">Frete grátis a partir de (R$)</label><input type="number" value={freeShipping} onChange={(e) => setFreeShipping(e.target.value)} className="field" /></div>
            <label className="flex items-center justify-between rounded-lg border border-line bg-panel px-3 py-2.5">
              <span className="text-[12.5px]">Modo manutenção</span>
              <Switch checked={maintenance} onChange={setMaintenance} label="Modo manutenção" />
            </label>
            <Button size="sm">Salvar alterações</Button>
          </div>
        </Panel>

        <Panel title="Aparência" action={<Palette size={15} className="text-brand-400" />}>
          <div className="space-y-3">
            <div>
              <label className="label">Cor de destaque</label>
              <div className="flex gap-2">
                {['#7c3aed', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444'].map((c) => (
                  <button key={c} className="size-8 rounded-full border-2 border-transparent transition hover:border-white/40" style={{ background: c }} aria-label={`Cor ${c}`} />
                ))}
              </div>
            </div>
            <p className="text-[11.5px] text-dim">O tema escuro é o padrão da Mega Store, alinhado à identidade premium da marca.</p>
          </div>
        </Panel>
      </div>

      <Panel title="Integrações" className="mt-3" action={<Plug size={15} className="text-brand-400" />}>
        <div className="grid gap-2 sm:grid-cols-2">
          {INTEGRATIONS.map((i) => (
            <div key={i.key} className="flex items-center gap-3 rounded-lg border border-line bg-panel px-3 py-2.5">
              {i.on ? <CheckCircle2 size={16} className="shrink-0 text-success" /> : <XCircle size={16} className="shrink-0 text-dim" />}
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold">{i.label}</p>
                <p className="truncate text-[10.5px] text-dim">{i.desc}</p>
              </div>
              <span className={`text-[10.5px] font-semibold ${i.on ? 'text-success' : 'text-dim'}`}>{i.on ? 'Conectado' : 'Não configurado'}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-dim">Configure as variáveis de ambiente descritas em <code>.env.example</code> para ativar cada integração.</p>
      </Panel>

      <Panel title="Frete" className="mt-3" action={<Truck size={15} className="text-brand-400" />}>
        <p className="text-[12.5px] text-mute">Sem transportadora conectada, o site usa uma estimativa de frete por região. Configure <code>VITE_SHIPPING_ENDPOINT</code> para cotações reais.</p>
      </Panel>
    </>
  );
}
