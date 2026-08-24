import { Link } from 'react-router-dom';
import {
  AlertTriangle, Clock, Eye, MousePointerClick, Percent, Repeat, Search, ShoppingCart,
  TicketPercent, TrendingUp, Users, Wallet,
} from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AdminHeader, DataTable, DemoNotice, KpiCard, Panel } from '@/components/admin/common';
import { LineChart } from '@/components/admin/charts/LineChart';
import { DonutChart } from '@/components/admin/charts/DonutChart';
import { BarSpark } from '@/components/admin/charts/BarSpark';
import {
  abandonedCarts, kpis, lowStock, mostSold, mostViewed, noResultSearches,
  ordersByStatus, recentOrdersAdmin, revenueByDay, salesByHour, topCategories,
} from '@/data/admin/mock';
import { Badge, Progress } from '@/components/ui/primitives';
import { brl, brlCompact, num } from '@/lib/format';
import { STATUS_LABEL, STATUS_TONE } from '@/lib/orderStatus';
import { ProductMedia } from '@/components/product/ProductMedia';

export default function AdminDashboard() {
  const peakHour = salesByHour.reduce((a, b) => (b.value > a.value ? b : a));

  return (
    <>
      <Seo title="Painel administrativo" noindex canonical="/admin" />
      <AdminHeader title="Dashboard" subtitle="Visão geral da loja em tempo real" />
      <DemoNotice />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard icon={<Wallet size={17} />} label="Faturamento (mês)" value={brl(kpis.revenueMonth)} growth={kpis.revenueGrowth} spark={<BarSpark data={revenueByDay.map((d) => d.revenue)} height={36} />} />
        <KpiCard icon={<ShoppingCart size={17} />} label="Pedidos" value={num(kpis.orders)} growth={kpis.ordersGrowth} spark={<BarSpark data={revenueByDay.map((d) => d.orders)} color="#3b82f6" height={36} />} />
        <KpiCard icon={<Users size={17} />} label="Clientes" value={num(kpis.customers)} growth={kpis.customersGrowth} />
        <KpiCard icon={<Percent size={17} />} label="Conversão" value={`${kpis.conversion}%`} growth={kpis.conversionGrowth} />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Vendas dos últimos 14 dias" action={<Badge tone="brand">Receita</Badge>}>
          <LineChart data={revenueByDay.map((d) => ({ label: d.label, value: d.revenue }))} formatValue={(v) => brlCompact(v)} />
        </Panel>
        <Panel title="Pedidos por status">
          <DonutChart data={ordersByStatus.map((s) => ({ status: s.status, value: s.value, tone: s.tone }))} />
        </Panel>
      </div>

      {/* Central de inteligência */}
      <Panel title="🧠 O que está acontecendo agora?" className="mt-3" action={<Badge tone="neutral">Atualizado agora</Badge>}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MiniStat icon={<Eye size={14} />} label="Ticket médio" value={brl(kpis.avgTicket)} />
          <MiniStat icon={<Repeat size={14} />} label="Clientes recorrentes" value={`${kpis.recurringCustomerRate}%`} />
          <MiniStat icon={<AlertTriangle size={14} />} label="Abandono de carrinho" value={`${kpis.cartAbandonmentRate}%`} tone="warning" />
          <MiniStat icon={<Clock size={14} />} label="Horário de pico" value={`${peakHour.hour}h`} />
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-dim"><TrendingUp size={12} /> Produto mais visto / vendido</p>
            <div className="space-y-1.5">
              <ProductRow product={mostViewed[0]} meta={`${num(mostViewed[0].views)} visualizações`} />
              <ProductRow product={mostSold[0]} meta={`${num(mostSold[0].sold)} vendidos`} />
            </div>

            <p className="mb-2 mt-4 flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-dim"><MousePointerClick size={12} /> Categorias mais procuradas</p>
            <div className="space-y-1.5">
              {topCategories.map((c) => (
                <div key={c.name} className="flex items-center gap-2 text-[12px]">
                  <span className="w-24 shrink-0 text-mute">{c.name}</span>
                  <Progress value={c.value} className="flex-1" label={c.name} />
                  <span className="w-8 shrink-0 text-right tnum">{c.value}%</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-dim"><ShoppingCart size={12} /> Carrinhos abandonados recentes</p>
            <div className="space-y-1.5">
              {abandonedCarts.slice(0, 4).map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-lg border border-line bg-panel px-2.5 py-1.5 text-[11.5px]">
                  <span className="min-w-0 truncate">{c.customer} · <span className="text-mute">{c.product}</span></span>
                  <span className="shrink-0 font-semibold">{brl(c.value)}</span>
                </div>
              ))}
            </div>

            <p className="mb-2 mt-4 flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-dim"><Search size={12} /> Pesquisas sem resultado</p>
            <div className="flex flex-wrap gap-1.5">
              {noResultSearches.map((q) => <Badge key={q} tone="warning">{q}</Badge>)}
            </div>
          </div>
        </div>
      </Panel>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Pedidos recentes" action={<Link to="/admin/pedidos" className="link-more">Ver todos →</Link>}>
          <DataTable
            rowKey={(r) => r.id}
            rows={recentOrdersAdmin}
            columns={[
              { key: 'code', label: 'Pedido', render: (r) => <span className="font-semibold">{r.code}</span> },
              { key: 'customer', label: 'Cliente', render: (r) => r.customer },
              { key: 'status', label: 'Status', render: (r) => <Badge tone={STATUS_TONE[r.status]}>{STATUS_LABEL[r.status]}</Badge> },
              { key: 'total', label: 'Total', className: 'text-right', render: (r) => <span className="font-bold">{brl(r.total)}</span> },
            ]}
          />
        </Panel>

        <Panel title="Estoque baixo" action={<Link to="/admin/estoque" className="link-more">Ver estoque →</Link>}>
          <div className="space-y-2">
            {lowStock.map((p) => (
              <div key={p.id} className="flex items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-ink-900"><ProductMedia product={p} className="size-full object-contain p-1" /></span>
                <span className="min-w-0 flex-1 truncate text-[12px]">{p.shortName}</span>
                <Badge tone={p.stock <= 3 ? 'discount' : 'warning'}>{p.stock} un.</Badge>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Cupons ativos" className="mt-3" action={<TicketPercent size={16} className="text-brand-400" />}>
        <p className="text-[12.5px] text-mute">Gerencie descontos e campanhas na página de <Link to="/admin/cupons" className="text-brand-400 hover:underline">Cupons</Link>.</p>
      </Panel>
    </>
  );
}

function MiniStat({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone?: 'warning' }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-3">
      <span className={tone === 'warning' ? 'text-warning' : 'text-brand-400'}>{icon}</span>
      <p className="mt-1.5 text-[15px] font-extrabold tnum">{value}</p>
      <p className="text-[10.5px] text-dim">{label}</p>
    </div>
  );
}

function ProductRow({ product, meta }: { product: (typeof mostViewed)[number]; meta: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-line bg-panel px-2.5 py-1.5">
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-ink-900"><ProductMedia product={product} className="size-full object-contain p-1" /></span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12px]">{product.shortName}</span>
        <span className="block text-[10.5px] text-dim">{meta}</span>
      </span>
    </div>
  );
}
