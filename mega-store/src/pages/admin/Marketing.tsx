import { useState } from 'react';
import { Bell, Image as ImageIcon, Megaphone, MousePointerClick, Newspaper, Star } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AdminHeader, DataTable, DemoNotice, Panel } from '@/components/admin/common';
import { marketingBanners } from '@/data/admin/mock';
import { Badge, Switch } from '@/components/ui/primitives';
import { bestSellers } from '@/data/products';
import { ProductMedia } from '@/components/product/ProductMedia';

const BANNER_TONE = { ativo: 'success', agendado: 'brand', pausado: 'neutral' } as const;

export default function AdminMarketing() {
  const [popup, setPopup] = useState(true);
  const [newsletter, setNewsletter] = useState(true);
  const [pushNotif, setPushNotif] = useState(false);

  return (
    <>
      <Seo title="Marketing — Admin" noindex canonical="/admin/marketing" />
      <AdminHeader title="Marketing" subtitle="Banners, promoções e comunicação com clientes" />
      <DemoNotice />

      <div className="grid gap-3 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Banners" action={<Megaphone size={15} className="text-brand-400" />}>
          <DataTable
            rowKey={(b) => b.id}
            rows={marketingBanners}
            columns={[
              { key: 'title', label: 'Banner', render: (b) => <div className="flex items-center gap-2"><ImageIcon size={14} className="text-dim" /> {b.title}</div> },
              { key: 'place', label: 'Local', render: (b) => <span className="text-mute">{b.place}</span> },
              { key: 'clicks', label: 'Cliques', render: (b) => <span className="flex items-center gap-1"><MousePointerClick size={11} /> {b.clicks.toLocaleString('pt-BR')}</span> },
              { key: 'status', label: 'Status', render: (b) => <Badge tone={BANNER_TONE[b.status]}>{b.status}</Badge> },
            ]}
          />
        </Panel>

        <Panel title="Pop-ups e comunicação">
          <div className="space-y-3">
            <ToggleRow icon={<ImageIcon size={15} />} title="Pop-up de boas-vindas" desc="Cupom PRIMEIRA10 para novos visitantes" checked={popup} onChange={setPopup} />
            <ToggleRow icon={<Newspaper size={15} />} title="Newsletter semanal" desc="Envio de ofertas por e-mail" checked={newsletter} onChange={setNewsletter} />
            <ToggleRow icon={<Bell size={15} />} title="Notificações push" desc="Requer configuração do provedor push" checked={pushNotif} onChange={setPushNotif} />
          </div>
        </Panel>
      </div>

      <Panel title="Produtos em destaque" className="mt-3" action={<Star size={15} className="fill-star text-star" />}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {bestSellers.slice(0, 6).map((p) => (
            <div key={p.id} className="rounded-lg border border-line bg-panel p-2 text-center">
              <span className="mx-auto grid size-12 place-items-center overflow-hidden rounded-lg bg-ink-900"><ProductMedia product={p} className="size-full object-contain p-1" /></span>
              <p className="mt-1.5 clamp-1 text-[10.5px]">{p.shortName}</p>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}

function ToggleRow({ icon, title, desc, checked, onChange }: { icon: React.ReactNode; title: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 rounded-lg border border-line bg-panel px-3 py-2.5">
      <span className="text-brand-400">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12.5px] font-semibold">{title}</span>
        <span className="block text-[11px] text-dim">{desc}</span>
      </span>
      <Switch checked={checked} onChange={onChange} label={title} />
    </label>
  );
}
