import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Lock, Mail, Phone, Youtube } from 'lucide-react';
import { SITE } from '@/data/site';
import { categories } from '@/data/categories';
import { useStore } from '@/state/store';
import { Button } from '@/components/ui/primitives';

const COLUMNS = [
  {
    title: 'Institucional',
    links: [['/faq', 'Central de ajuda'], ['/contato', 'Fale conosco'], ['/termos', 'Termos de uso'],
      ['/politica-de-privacidade', 'Política de privacidade'], ['/trocas-e-devolucoes', 'Trocas e devoluções']],
  },
  {
    title: 'Minha conta',
    links: [['/minha-conta', 'Meus dados'], ['/pedidos', 'Meus pedidos'], ['/favoritos', 'Favoritos'],
      ['/rastreamento', 'Rastrear pedido'], ['/comparar', 'Comparador']],
  },
  {
    title: 'Comprar',
    links: [['/ofertas', 'Ofertas do dia'], ['/produtos?ordem=vendidos', 'Mais vendidos'],
      ['/produtos?ordem=novidades', 'Novidades'], ['/produtos', 'Todos os produtos'], ['/admin', 'Painel do lojista']],
  },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const { toast } = useStore();

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      toast({ variant: 'error', title: 'E-mail inválido', description: 'Confira o endereço digitado.' });
      return;
    }
    setEmail('');
    toast({ variant: 'success', title: 'Inscrição registrada ✓', description: 'Você receberá as ofertas assim que o envio estiver ativo.' });
  };

  return (
    <footer className="relative z-10 mt-12 border-t border-line bg-ink-900">
      <div className="mx-auto max-w-[1600px] px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_repeat(3,1fr)_1.2fr]">
          <div>
            <p className="text-[15px] font-extrabold tracking-[0.14em]">MEGA<span className="font-normal text-brand-300">STORE</span></p>
            <p className="mt-2 max-w-xs text-[12.5px] leading-relaxed text-mute">
              {SITE.tagline}. Frete grátis acima de R$ {SITE.freeShippingFrom}, parcelamento em até {SITE.maxInstallments}x e atendimento 24h.
            </p>
            <div className="mt-4 space-y-1.5 text-[12px] text-mute">
              <a href={`tel:${SITE.phone.replace(/\D/g, '')}`} className="flex items-center gap-2 transition hover:text-fg">
                <Phone size={13} className="text-brand-400" /> {SITE.phone}
              </a>
              <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 transition hover:text-fg">
                <Mail size={13} className="text-brand-400" /> {SITE.email}
              </a>
            </div>
            <div className="mt-4 flex gap-2">
              {[Instagram, Facebook, Youtube, Linkedin].map((Ico, i) => (
                <span key={i} className="grid size-8 cursor-default place-items-center rounded-lg border border-line bg-panel text-dim" title="Perfil social (demonstração)">
                  <Ico size={15} />
                </span>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="mb-3 text-[12px] font-bold uppercase tracking-wider">{col.title}</p>
              <ul className="space-y-2">
                {col.links.map(([to, label]) => (
                  <li key={to}>
                    <Link to={to} className="text-[12.5px] text-mute transition hover:text-brand-300">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className="mb-3 text-[12px] font-bold uppercase tracking-wider">Receba as ofertas</p>
            <form onSubmit={subscribe} className="flex gap-2">
              <label htmlFor="newsletter-footer" className="sr-only">Seu e-mail</label>
              <input
                id="newsletter-footer"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Digite seu e-mail"
                className="field h-9 flex-1"
              />
              <Button size="sm" type="submit">Quero</Button>
            </form>
            <p className="mt-2 text-[11px] leading-relaxed text-dim">
              Ao assinar você concorda com a nossa{' '}
              <Link to="/politica-de-privacidade" className="underline hover:text-mute">política de privacidade</Link>.
            </p>

            <p className="mb-2 mt-5 text-[12px] font-bold uppercase tracking-wider">Formas de pagamento</p>
            <div className="flex flex-wrap gap-1.5">
              {['Pix', 'Visa', 'Master', 'Elo', 'Amex', 'Boleto'].map((m) => (
                <span key={m} className="rounded border border-line bg-panel px-2 py-1 text-[10px] font-semibold text-mute">{m}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-line-soft pt-5">
          <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1.5">
            {categories.map((c) => (
              <Link key={c.slug} to={`/categoria/${c.slug}`} className="text-[11px] text-dim transition hover:text-mute">{c.name}</Link>
            ))}
          </div>
          <div className="flex flex-col gap-2 text-[11px] text-dim sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5">
              <Lock size={11} className="text-success" />
              Ambiente seguro · CNPJ {SITE.cnpj} · © {new Date().getFullYear()} {SITE.name}
            </p>
            <p>
              Projeto de demonstração — marcas, produtos, preços e avaliações são fictícios.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
