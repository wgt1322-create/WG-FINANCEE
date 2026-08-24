import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Award, Bell, Gift, LogOut, MapPin, Package, Heart, Shield, Ticket, User,
} from 'lucide-react';
import { useSession } from '@/state/store';

const NAV = [
  { to: '/minha-conta', label: 'Visão geral', icon: User, exact: true },
  { to: '/pedidos', label: 'Meus pedidos', icon: Package },
  { to: '/favoritos', label: 'Favoritos', icon: Heart },
  { to: '/minha-conta/enderecos', label: 'Endereços', icon: MapPin },
  { to: '/minha-conta/cupons', label: 'Cupons', icon: Ticket },
  { to: '/minha-conta/fidelidade', label: 'Pontos e fidelidade', icon: Award },
  { to: '/minha-conta/indicacao', label: 'Indique e ganhe', icon: Gift },
  { to: '/minha-conta/notificacoes', label: 'Notificações', icon: Bell },
  { to: '/minha-conta/seguranca', label: 'Segurança', icon: Shield },
];

export function AccountShell({ title, children }: { title: string; children: ReactNode }) {
  const { user, logout } = useSession();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-[1200px] px-3 py-5 sm:px-4">
      <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-[70px] lg:self-start">
          <div className="surface mb-3 flex items-center gap-3 p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-600/20 text-brand-300"><User size={18} /></span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold">{user?.name ?? 'Visitante'}</p>
              <p className="truncate text-[11px] text-dim">{user?.email ?? 'faça login'}</p>
            </div>
          </div>
          <nav className="surface overflow-hidden" aria-label="Menu da conta">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 border-b border-line-soft px-3.5 py-2.5 text-[12.5px] transition last:border-0 ${isActive ? 'bg-brand-600/12 text-brand-200' : 'text-mute hover:bg-panel-3 hover:text-fg'}`
                }
              >
                <item.icon size={15} /> {item.label}
              </NavLink>
            ))}
            <button
              onClick={() => { logout(); navigate('/'); }}
              className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[12.5px] text-danger transition hover:bg-danger/10"
            >
              <LogOut size={15} /> Sair
            </button>
          </nav>
        </aside>

        <div>
          <h1 className="mb-4 text-xl font-extrabold">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}
