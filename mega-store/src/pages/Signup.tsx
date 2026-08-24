import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, User as UserIcon, ShieldCheck, UserPlus } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Button } from '@/components/ui/primitives';
import { useSession, useStore } from '@/state/store';
import { Logo } from '@/components/layout/Logo';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useSession();
  const { toast } = useStore();
  const navigate = useNavigate();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    window.setTimeout(() => {
      login(email, name);
      toast({ variant: 'brand', title: '+100 pontos de boas-vindas! 🎉', description: 'Você ganhou pontos por criar sua conta.' });
      setLoading(false);
      navigate('/minha-conta');
    }, 700);
  };

  return (
    <>
      <Seo title="Criar conta" noindex canonical="/cadastro" />
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-10">
        <Logo className="mx-auto mb-6" />
        <div className="surface p-6">
          <h1 className="text-lg font-extrabold">Criar sua conta</h1>
          <p className="mt-1 text-[12.5px] text-mute">Leva menos de um minuto — e você ganha 100 pontos de bônus.</p>

          <form onSubmit={submit} className="mt-5 space-y-3">
            <div>
              <label htmlFor="name" className="label flex items-center gap-1.5"><UserIcon size={12} /> Nome completo</label>
              <input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" className="field" autoComplete="name" />
            </div>
            <div>
              <label htmlFor="email2" className="label flex items-center gap-1.5"><Mail size={12} /> E-mail</label>
              <input id="email2" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" className="field" autoComplete="email" />
            </div>
            <div>
              <label htmlFor="password2" className="label">Senha</label>
              <input id="password2" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" className="field" autoComplete="new-password" />
            </div>
            <label className="flex items-start gap-2 text-[11.5px] text-mute">
              <input type="checkbox" required className="mt-0.5 accent-brand-600" />
              Concordo com os <Link to="/termos" className="text-brand-400 hover:underline">termos de uso</Link> e a{' '}
              <Link to="/politica-de-privacidade" className="text-brand-400 hover:underline">política de privacidade</Link>.
            </label>
            <Button type="submit" block loading={loading}><UserPlus size={15} /> Criar conta</Button>
          </form>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-dim"><ShieldCheck size={12} className="text-success" /> Seus dados nunca são compartilhados sem consentimento</p>
        </div>
        <p className="mt-4 text-center text-[12.5px] text-mute">
          Já tem conta? <Link to="/login" className="font-semibold text-brand-400 hover:underline">Entrar</Link>
        </p>
      </div>
    </>
  );
}
