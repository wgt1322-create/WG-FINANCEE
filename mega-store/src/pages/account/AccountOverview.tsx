import { Link } from 'react-router-dom';
import { Award, ChevronRight, Gift, Heart, MapPin, Package, ShieldCheck, Star } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AccountShell } from '@/components/account/AccountShell';
import { useSession, useWishlist } from '@/state/store';
import { tiers } from '@/data/site';
import { brl, date } from '@/lib/format';
import { STATUS_LABEL } from '@/lib/orderStatus';
import { Progress } from '@/components/ui/primitives';

export default function AccountOverview() {
  const { user, orders, addresses } = useSession();
  const wishlist = useWishlist();

  const currentTier = tiers.find((t) => t.name === user?.tier) ?? tiers[0];
  const tierIndex = tiers.findIndex((t) => t.name === currentTier.name);
  const nextTier = tiers[tierIndex + 1];
  const progress = nextTier ? Math.min(100, ((user?.points ?? 0) / nextTier.from) * 100) : 100;

  return (
    <>
      <Seo title="Minha conta" noindex canonical="/minha-conta" />
      <AccountShell title={`Olá, ${user?.name.split(' ')[0] ?? 'visitante'} 👋`}>
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard icon={<Package size={16} />} label="Pedidos" value={String(orders.length)} to="/pedidos" />
          <StatCard icon={<Heart size={16} />} label="Favoritos" value={String(wishlist.items.length)} to="/favoritos" />
          <StatCard icon={<Star size={16} />} label="Pontos" value={String(user?.points ?? 0)} to="/minha-conta/fidelidade" />
        </div>

        <div className="surface-2 mt-4 p-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[13px] font-bold"><Award size={15} className="text-brand-400" /> Nível {currentTier.name}</p>
            {nextTier && <span className="text-[11.5px] text-dim">{user?.points ?? 0} / {nextTier.from} pts para {nextTier.name}</span>}
          </div>
          <Progress value={progress} className="mt-2" label="Progresso de nível" />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {currentTier.perks.map((p) => <span key={p} className="badge badge-brand">{p}</span>)}
          </div>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <div className="surface p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[13px] font-bold">Últimos pedidos</p>
              <Link to="/pedidos" className="link-more">Ver todos <ChevronRight size={12} /></Link>
            </div>
            {orders.slice(0, 3).map((o) => (
              <Link key={o.id} to={`/pedidos?id=${o.id}`} className="flex items-center justify-between border-b border-line-soft py-2.5 text-[12.5px] last:border-0">
                <span>
                  <span className="block font-semibold">{o.code}</span>
                  <span className="text-dim">{date(o.createdAt)} · {STATUS_LABEL[o.status]}</span>
                </span>
                <span className="font-bold">{brl(o.total)}</span>
              </Link>
            ))}
            {orders.length === 0 && <p className="py-2 text-[12.5px] text-mute">Nenhum pedido ainda.</p>}
          </div>

          <div className="surface p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[13px] font-bold"><MapPin size={14} /> Endereços</p>
              <Link to="/minha-conta/enderecos" className="link-more">Gerenciar <ChevronRight size={12} /></Link>
            </div>
            {addresses.slice(0, 2).map((a) => (
              <div key={a.id} className="border-b border-line-soft py-2.5 text-[12.5px] last:border-0">
                <p className="font-semibold">{a.label}</p>
                <p className="text-mute">{a.street}, {a.number} — {a.city}/{a.state}</p>
              </div>
            ))}
            {addresses.length === 0 && <p className="py-2 text-[12.5px] text-mute">Nenhum endereço cadastrado.</p>}
          </div>
        </div>

        <div className="surface-2 mt-4 flex items-center gap-3 p-4">
          <Gift size={22} className="shrink-0 text-brand-400" />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold">Indique e ganhe R$ 20</p>
            <p className="text-[11.5px] text-mute">Compartilhe seu código e ganhe quando seu amigo comprar.</p>
          </div>
          <Link to="/minha-conta/indicacao" className="btn btn-soft btn-sm shrink-0">Ver código</Link>
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-[11px] text-dim"><ShieldCheck size={12} className="text-success" /> Conta protegida — revise seus dados em Segurança.</p>
      </AccountShell>
    </>
  );
}

function StatCard({ icon, label, value, to }: { icon: React.ReactNode; label: string; value: string; to: string }) {
  return (
    <Link to={to} className="surface flex items-center gap-3 p-3.5 transition hover:border-brand-600/50">
      <span className="grid size-10 place-items-center rounded-lg bg-brand-600/15 text-brand-300">{icon}</span>
      <span>
        <span className="block text-lg font-extrabold tnum">{value}</span>
        <span className="block text-[11px] text-dim">{label}</span>
      </span>
    </Link>
  );
}
