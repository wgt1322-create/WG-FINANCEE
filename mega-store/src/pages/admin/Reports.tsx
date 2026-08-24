import { Download } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AdminHeader, DemoNotice, Panel } from '@/components/admin/common';
import { LineChart } from '@/components/admin/charts/LineChart';
import { DonutChart } from '@/components/admin/charts/DonutChart';
import { revenueByDay, salesByHour, topCategories, ordersByStatus } from '@/data/admin/mock';
import { Button, Progress } from '@/components/ui/primitives';
import { brlCompact } from '@/lib/format';

export default function AdminReports() {
  const peak = Math.max(...salesByHour.map((h) => h.value));

  return (
    <>
      <Seo title="Relatórios — Admin" noindex canonical="/admin/relatorios" />
      <AdminHeader title="Relatórios" subtitle="Análises de vendas, categorias e horários" action={<Button size="sm" variant="outline"><Download size={13} /> Exportar CSV</Button>} />
      <DemoNotice />

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="Receita — 14 dias">
          <LineChart data={revenueByDay.map((d) => ({ label: d.label, value: d.revenue }))} formatValue={(v) => brlCompact(v)} />
        </Panel>
        <Panel title="Pedidos por status">
          <DonutChart data={ordersByStatus.map((s) => ({ status: s.status, value: s.value, tone: s.tone }))} />
        </Panel>
      </div>

      <Panel title="Vendas por horário do dia" className="mt-3">
        <div className="flex items-end gap-1" style={{ height: 140 }}>
          {salesByHour.map((h) => (
            <div key={h.hour} className="group relative flex-1">
              <div
                className="w-full rounded-t-sm bg-gradient-to-t from-brand-700 to-brand-400 transition-all duration-700"
                style={{ height: `${(h.value / peak) * 100}%` }}
                title={`${h.hour}h — ${h.value} vendas`}
              />
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[9.5px] text-dim">
          <span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span>
        </div>
      </Panel>

      <Panel title="Categorias mais procuradas" className="mt-3">
        <div className="space-y-2">
          {topCategories.map((c) => (
            <div key={c.name} className="flex items-center gap-3">
              <span className="w-28 shrink-0 text-[12px] text-mute">{c.name}</span>
              <Progress value={c.value} className="flex-1" label={c.name} />
              <span className="w-10 shrink-0 text-right text-[12px] font-semibold tnum">{c.value}%</span>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}
