import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Button } from '@/components/ui/primitives';
import { useSession } from '@/state/store';
import { Logo } from '@/components/layout/Logo';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useSession();
  const navigate = useNavigate();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    window.setTimeout(() => {
      login(email || 'cliente@exemplo.com');
      setLoading(false);
      navigate('/minha-conta');
    }, 600);
  };

  return (
    <>
      <Seo title="Entrar" noindex canonical="/login" />
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-10">
        <Logo className="mx-auto mb-6" />
        <div className="surface p-6">
          <h1 className="text-lg font-extrabold">Entrar na sua conta</h1>
          <p className="mt-1 text-[12.5px] text-mute">Ambiente de demonstração — qualquer e-mail e senha entram na conta de exemplo.</p>

          <form onSubmit={submit} className="mt-5 space-y-3">
            <div>
              <label htmlFor="email" className="label flex items-center gap-1.5"><Mail size={12} /> E-mail</label>
              <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" className="field" autoComplete="email" />
            </div>
            <div>
              <label htmlFor="password" className="label flex items-center gap-1.5"><Lock size={12} /> Senha</label>
              <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="field" autoComplete="current-password" />
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <label className="flex items-center gap-1.5 text-mute">
                <input type="checkbox" className="accent-brand-600" /> Lembrar de mim
              </label>
              <Link to="/faq" className="text-brand-400 hover:underline">Esqueci minha senha</Link>
            </div>
            <Button type="submit" block loading={loading}><LogIn size={15} /> Entrar</Button>
          </form>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-dim"><ShieldCheck size={12} className="text-success" /> Conexão segura e dados protegidos</p>
        </div>
        <p className="mt-4 text-center text-[12.5px] text-mute">
          Não tem conta? <Link to="/cadastro" className="font-semibold text-brand-400 hover:underline">Criar conta grátis</Link>
        </p>
      </div>
    </>
  );
}
