import { Link, NavLink, useLocation } from 'react-router-dom';
import { Grid3x3, Home, ShoppingCart, User, Zap } from 'lucide-react';
import { categories } from '@/data/categories';
import { useCart, useSession, useStore } from '@/state/store';
import { Drawer } from '@/components/ui/Drawer';
import { Icon } from '@/components/ui/Icon';
import { Logo } from './Logo';
import { cn } from '@/lib/utils';

const TABS = [
  { to: '/', label: 'Início', icon: Home, exact: true },
  { to: '/produtos', label: 'Categorias', icon: Grid3x3 },
  { to: '/ofertas', label: 'Ofertas', icon: Zap },
  { to: '__cart', label: 'Carrinho', icon: ShoppingCart },
  { to: '/minha-conta', label: 'Conta', icon: User },
];

/** Barra inferior fixa — experiência de app no celular. */
export function MobileTabBar() {
  const cart = useCart();
  const { setUi } = useStore();
  const { pathname } = useLocation();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-ink-900/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      aria-label="Navegação principal"
    >
      <ul className="grid grid-cols-5">
        {TABS.map((tab) => {
          const Ico = tab.icon;
          const isCart = tab.to === '__cart';
          const active = !isCart && (tab.exact ? pathname === tab.to : pathname.startsWith(tab.to));
          const content = (
            <>
              <span className="relative">
                <Ico size={19} strokeWidth={active ? 2.3 : 1.8} />
                {isCart && cart.count > 0 && (
                  <span className="absolute -right-2 -top-1.5 grid min-w-[15px] place-items-center rounded-full bg-brand-600 px-1 text-[9px] font-bold text-white tnum">
                    {cart.count}
                  </span>
                )}
              </span>
              <span className="text-[9.5px] font-medium">{tab.label}</span>
            </>
          );
          const className = cn(
            'flex h-14 w-full flex-col items-center justify-center gap-1 transition',
            active ? 'text-brand-300' : 'text-dim',
          );
          return (
            <li key={tab.to}>
              {isCart ? (
                <button type="button" onClick={() => setUi({ cartOpen: true })} className={className} aria-label={`Carrinho com ${cart.count} itens`}>
                  {content}
                </button>
              ) : (
                <NavLink to={tab.to} className={className} end={tab.exact}>{content}</NavLink>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Menu lateral do celular com categorias e atalhos. */
export function MobileMenu() {
  const { ui, setUi } = useStore();
  const { user, logout } = useSession();
  const close = () => setUi({ menuOpen: false });

  return (
    <Drawer open={ui.menuOpen} onClose={close} side="left" title={<Logo />} width="w-[86vw] max-w-[340px]">
      <div className="p-3">
        <div className="mb-3 rounded-xl border border-line bg-panel p-3">
          <p className="text-[13px] font-semibold">{user ? `Olá, ${user.name.split(' ')[0]} 👋` : 'Bem-vindo à Mega Store'}</p>
          <p className="mt-0.5 text-[11.5px] text-mute">{user ? `${user.points} pontos · ${user.tier}` : 'Entre para ver seus pedidos e favoritos'}</p>
          <div className="mt-2.5 flex gap-2">
            {user ? (
              <>
                <Link to="/minha-conta" onClick={close} className="btn btn-primary btn-sm flex-1">Minha conta</Link>
                <button onClick={() => { logout(); close(); }} className="btn btn-outline btn-sm">Sair</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={close} className="btn btn-primary btn-sm flex-1">Entrar</Link>
                <Link to="/cadastro" onClick={close} className="btn btn-outline btn-sm flex-1">Criar conta</Link>
              </>
            )}
          </div>
        </div>

        <p className="px-1 pb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-dim">Categorias</p>
        <ul className="mb-3 overflow-hidden rounded-xl border border-line bg-panel">
          {categories.map((c) => (
            <li key={c.slug} className="border-b border-line-soft last:border-0">
              <Link to={`/categoria/${c.slug}`} onClick={close} className="flex items-center gap-2.5 px-3 py-2.5 text-[12.5px] text-mute transition hover:text-fg">
                <Icon name={c.icon} size={15} className="text-brand-400" />
                <span className="flex-1">{c.name}</span>
                <span className="text-[10.5px] text-dim">{c.productCount}</span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="px-1 pb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-dim">Atalhos</p>
        <ul className="overflow-hidden rounded-xl border border-line bg-panel">
          {[
            ['/ofertas', 'Ofertas relâmpago'],
            ['/favoritos', 'Meus favoritos'],
            ['/comparar', 'Comparar produtos'],
            ['/pedidos', 'Meus pedidos'],
            ['/rastreamento', 'Rastrear entrega'],
            ['/faq', 'Central de ajuda'],
            ['/contato', 'Falar com atendimento'],
            ['/admin', 'Painel administrativo'],
          ].map(([to, label]) => (
            <li key={to} className="border-b border-line-soft last:border-0">
              <Link to={to} onClick={close} className="block px-3 py-2.5 text-[12.5px] text-mute transition hover:text-fg">{label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </Drawer>
  );
}
