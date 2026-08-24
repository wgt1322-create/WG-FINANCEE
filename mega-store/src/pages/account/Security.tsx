import { useState } from 'react';
import { AlertTriangle, KeyRound, Shield, Smartphone, Trash2 } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AccountShell } from '@/components/account/AccountShell';
import { useSession, useStore } from '@/state/store';
import { Button, Switch } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useNavigate } from 'react-router-dom';

export default function Security() {
  const { user, update, logout } = useSession();
  const { toast } = useStore();
  const navigate = useNavigate();
  const [twoFa, setTwoFa] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    update({ name, phone });
    toast({ variant: 'success', title: 'Dados atualizados ✓' });
  };

  const deleteAccount = () => {
    setConfirmOpen(false);
    logout();
    toast({ variant: 'info', title: 'Conta removida', description: 'Seus dados de demonstração foram apagados deste dispositivo.' });
    navigate('/');
  };

  return (
    <>
      <Seo title="Segurança e dados pessoais" noindex canonical="/minha-conta/seguranca" />
      <AccountShell title="Segurança e privacidade">
        <form onSubmit={saveProfile} className="surface space-y-3 p-4">
          <p className="text-[13px] font-bold">Dados pessoais</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">Nome completo</label><input value={name} onChange={(e) => setName(e.target.value)} className="field" /></div>
            <div><label className="label">Telefone</label><input value={phone} onChange={(e) => setPhone(e.target.value)} className="field" /></div>
            <div className="sm:col-span-2"><label className="label">E-mail</label><input value={user?.email ?? ''} disabled className="field opacity-60" /></div>
          </div>
          <Button type="submit" size="sm">Salvar alterações</Button>
        </form>

        <div className="surface mt-3 space-y-3 p-4">
          <p className="flex items-center gap-1.5 text-[13px] font-bold"><KeyRound size={14} /> Senha</p>
          <Button variant="outline" size="sm">Alterar senha</Button>
        </div>

        <div className="surface mt-3 p-4">
          <label className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-panel-3 text-brand-400"><Smartphone size={16} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-semibold">Verificação em duas etapas</span>
              <span className="block text-[11px] text-dim">Camada extra de segurança no login</span>
            </span>
            <Switch checked={twoFa} onChange={setTwoFa} label="Verificação em duas etapas" />
          </label>
        </div>

        <div className="mt-3 rounded-xl border border-danger/30 bg-danger/6 p-4">
          <p className="flex items-center gap-1.5 text-[13px] font-bold text-danger"><AlertTriangle size={14} /> Zona de risco</p>
          <p className="mt-1 text-[12px] text-mute">Excluir sua conta remove seus dados deste dispositivo, conforme a LGPD. Essa ação não pode ser desfeita.</p>
          <Button variant="danger" size="sm" className="mt-2" onClick={() => setConfirmOpen(true)}><Trash2 size={13} /> Excluir minha conta</Button>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-dim"><Shield size={12} className="text-success" /> Não compartilhamos seus dados com terceiros sem consentimento.</p>
      </AccountShell>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Excluir conta" size="sm">
        <div className="space-y-3 p-5">
          <p className="text-[13px] text-mute">Tem certeza? Todos os seus dados de demonstração (pedidos, favoritos, endereços) serão apagados deste dispositivo.</p>
          <div className="flex gap-2">
            <Button variant="outline" block onClick={() => setConfirmOpen(false)}>Cancelar</Button>
            <Button variant="danger" block onClick={deleteAccount}>Excluir</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
