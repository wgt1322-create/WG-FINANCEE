import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Bell, Boxes, ClipboardList, LayoutDashboard, LifeBuoy, LogOut, Megaphone, Menu, Package,
  Search, Settings, ShoppingBag, Ticket, Users, X,
} from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { cn } from '@/lib/utils';
import { Toasts } from '@/components/ui/Toasts';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/pedidos', label: 'Pedidos', icon: ShoppingBag },
  { to: '/admin/produtos', label: 'Produtos', icon: Package },
  { to: '/admin/clientes', label: 'Clientes', icon: Users },
  { to: '/admin/estoque', label: 'Estoque', icon: Boxes },
  { to: '/admin/cupons', label: 'Cupons', icon: Ticket },
  { to: '/admin/marketing', label: 'Marketing', icon: Megaphone },
  { to: '/admin/atendimento', label: 'Atendimento', icon: LifeBuoy },
  { to: '/admin/relatorios', label: 'Relatórios', icon: ClipboardList },
  { to: '/admin/configuracoes', label: 'Configurações', icon: Settings },
];

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-ink-950 lg:grid-cols-[220px_1fr]">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-ink-900 lg:flex">
        <div className="flex h-[58px] items-center border-b border-line px-4"><Logo /></div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-2" aria-label="Navegação do painel">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] font-medium transition',
                  isActive ? 'bg-brand-600/16 text-brand-200' : 'text-mute hover:bg-panel-3 hover:text-fg',
                )
              }
            >
              <item.icon size={16} /> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-line p-2">
          <Link to="/" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] text-mute transition hover:bg-panel-3 hover:text-fg">
            <LogOut size={16} /> Voltar à loja
          </Link>
        </div>
      </aside>

      {/* Sidebar mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[95] lg:hidden">
          <div className="absolute inset-0 bg-black/70 anim-fade-in" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[78vw] max-w-[280px] flex-col border-r border-line bg-ink-900 anim-slide-right" style={{ animationName: 'none' }}>
            <div className="flex h-[58px] items-center justify-between border-b border-line px-4">
              <Logo />
              <button onClick={() => setMobileOpen(false)} className="btn btn-ghost size-8 rounded-lg p-0" aria-label="Fechar menu"><X size={16} /></button>
            </div>
            <nav className="flex-1 space-y-0.5 overflow-y-auto p-2" aria-label="Navegação do painel">
              {NAV.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => cn('flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] font-medium transition', isActive ? 'bg-brand-600/16 text-brand-200' : 'text-mute hover:bg-panel-3 hover:text-fg')}>
                  <item.icon size={16} /> {item.label}
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[58px] items-center gap-3 border-b border-line bg-ink-950/92 px-3 backdrop-blur-xl sm:px-5">
          <button onClick={() => setMobileOpen(true)} className="btn btn-ghost size-9 rounded-lg p-0 lg:hidden" aria-label="Abrir menu"><Menu size={18} /></button>
          <div className="relative hidden max-w-xs flex-1 sm:block">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
            <input placeholder="Buscar no painel…" className="field h-9 pl-8 text-[12px]" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <p className="hidden text-[12.5px] text-mute sm:block">Olá, <b className="text-fg">Administrador!</b></p>
            <button className="btn btn-ghost relative size-9 rounded-lg p-0" aria-label="Notificações">
              <Bell size={16} />
              <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-danger" />
            </button>
            <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-[12px] font-bold text-white">A</span>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-3 sm:p-5">
          <Outlet />
        </main>
      </div>
      <Toasts />
    </div>
  );
}
