import { useState } from 'react';
import { MapPin, Plus, Star, Trash2 } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AccountShell } from '@/components/account/AccountShell';
import { useSession, useStore } from '@/state/store';
import { Button, EmptyState } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { maskCep } from '@/lib/format';
import { uid } from '@/lib/utils';
import type { Address } from '@/types';

const empty: Omit<Address, 'id'> = { label: '', recipient: '', cep: '', street: '', number: '', district: '', city: '', state: '' };

export default function Addresses() {
  const { addresses, saveAddress, removeAddress } = useSession();
  const { toast } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    saveAddress({ ...form, id: uid(), isDefault: addresses.length === 0 });
    toast({ variant: 'success', title: 'Endereço salvo ✓' });
    setForm(empty);
    setOpen(false);
  };

  return (
    <>
      <Seo title="Meus endereços" noindex canonical="/minha-conta/enderecos" />
      <AccountShell title="Meus endereços">
        <div className="mb-4 flex justify-end">
          <Button size="sm" onClick={() => setOpen(true)}><Plus size={14} /> Novo endereço</Button>
        </div>

        {addresses.length === 0 ? (
          <EmptyState icon={<MapPin size={22} />} title="Nenhum endereço cadastrado" description="Adicione um endereço para agilizar suas compras." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {addresses.map((a) => (
              <div key={a.id} className="surface p-4">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-[13px] font-bold">{a.label} {a.isDefault && <Star size={12} className="fill-star text-star" />}</p>
                  <button onClick={() => removeAddress(a.id)} className="text-dim hover:text-danger" aria-label={`Remover ${a.label}`}><Trash2 size={14} /></button>
                </div>
                <p className="mt-1.5 text-[12.5px] text-mute">{a.recipient}</p>
                <p className="text-[12.5px] text-mute">{a.street}, {a.number}{a.complement ? ` — ${a.complement}` : ''}</p>
                <p className="text-[12.5px] text-mute">{a.district}, {a.city}/{a.state} · {a.cep}</p>
                {!a.isDefault && (
                  <button onClick={() => saveAddress({ ...a, isDefault: true })} className="mt-2 text-[11.5px] text-brand-400 hover:underline">Tornar padrão</button>
                )}
              </div>
            ))}
          </div>
        )}
      </AccountShell>

      <Modal open={open} onClose={() => setOpen(false)} title="Novo endereço" size="md">
        <form onSubmit={submit} className="grid gap-3 p-5 sm:grid-cols-2">
          <TField label="Identificação" value={form.label} onChange={(v) => setForm((f) => ({ ...f, label: v }))} placeholder="Casa, trabalho…" className="sm:col-span-2" />
          <TField label="Destinatário" value={form.recipient} onChange={(v) => setForm((f) => ({ ...f, recipient: v }))} className="sm:col-span-2" />
          <TField label="CEP" value={form.cep} onChange={(v) => setForm((f) => ({ ...f, cep: maskCep(v) }))} />
          <TField label="Número" value={form.number} onChange={(v) => setForm((f) => ({ ...f, number: v }))} />
          <TField label="Rua" value={form.street} onChange={(v) => setForm((f) => ({ ...f, street: v }))} className="sm:col-span-2" />
          <TField label="Bairro" value={form.district} onChange={(v) => setForm((f) => ({ ...f, district: v }))} />
          <TField label="Cidade" value={form.city} onChange={(v) => setForm((f) => ({ ...f, city: v }))} />
          <TField label="UF" value={form.state} onChange={(v) => setForm((f) => ({ ...f, state: v.toUpperCase().slice(0, 2) }))} />
          <div className="sm:col-span-2"><Button type="submit" block>Salvar endereço</Button></div>
        </form>
      </Modal>
    </>
  );
}

function TField({ label, value, onChange, placeholder, className }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      <input required value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="field" />
    </div>
  );
}
