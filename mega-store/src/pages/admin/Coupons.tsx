import { useState } from 'react';
import { Plus, Ticket, Trash2 } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AdminHeader, DemoNotice } from '@/components/admin/common';
import { coupons as initial } from '@/data/site';
import { Badge, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/state/store';
import type { Coupon } from '@/types';

export default function AdminCoupons() {
  const [items, setItems] = useState<Coupon[]>(initial);
  const [open, setOpen] = useState(false);
  const { toast } = useStore();

  const remove = (code: string) => {
    setItems((prev) => prev.filter((c) => c.code !== code));
    toast({ variant: 'info', title: 'Cupom removido (local)' });
  };

  const create = (coupon: Coupon) => {
    setItems((prev) => [coupon, ...prev]);
    toast({ variant: 'success', title: 'Cupom criado ✓', description: coupon.code });
    setOpen(false);
  };

  return (
    <>
      <Seo title="Cupons — Admin" noindex canonical="/admin/cupons" />
      <AdminHeader title="Cupons" subtitle={`${items.length} cupons ativos`} action={<Button size="sm" onClick={() => setOpen(true)}><Plus size={14} /> Novo cupom</Button>} />
      <DemoNotice text="Cupons criados aqui existem apenas nesta sessão do navegador." />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((c) => (
          <div key={c.code} className="surface p-4">
            <div className="flex items-start justify-between">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-300"><Ticket size={13} /> {c.code}</p>
              <button onClick={() => remove(c.code)} className="text-dim hover:text-danger" aria-label={`Remover ${c.code}`}><Trash2 size={13} /></button>
            </div>
            <p className="mt-1 text-[15px] font-extrabold">{c.label}</p>
            <p className="text-[12px] text-mute">{c.description}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge tone="neutral">{c.type === 'percent' ? 'Percentual' : c.type === 'fixed' ? 'Valor fixo' : 'Frete'}</Badge>
              {c.minSubtotal && <Badge tone="neutral">Mín. R$ {c.minSubtotal}</Badge>}
              {c.firstPurchaseOnly && <Badge tone="brand">1ª compra</Badge>}
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Novo cupom" size="sm">
        <CouponForm onCreate={create} />
      </Modal>
    </>
  );
}

function CouponForm({ onCreate }: { onCreate: (c: Coupon) => void }) {
  const [code, setCode] = useState('');
  const [type, setType] = useState<Coupon['type']>('percent');
  const [value, setValue] = useState('10');

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onCreate({ code: code.toUpperCase(), label: type === 'shipping' ? 'Frete grátis' : `${value}${type === 'percent' ? '%' : ' R$'} OFF`, description: 'Cupom criado no painel', type, value: Number(value) }); }}
      className="space-y-3 p-5"
    >
      <div><label className="label">Código</label><input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="field" placeholder="EX: VERAO20" /></div>
      <div><label className="label">Tipo</label>
        <select value={type} onChange={(e) => setType(e.target.value as Coupon['type'])} className="field">
          <option value="percent">Percentual (%)</option>
          <option value="fixed">Valor fixo (R$)</option>
          <option value="shipping">Frete grátis</option>
        </select>
      </div>
      {type !== 'shipping' && <div><label className="label">Valor</label><input type="number" value={value} onChange={(e) => setValue(e.target.value)} className="field" /></div>}
      <Button type="submit" block>Criar cupom</Button>
    </form>
  );
}
