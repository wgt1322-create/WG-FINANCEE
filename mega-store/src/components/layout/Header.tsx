import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Grid3x3, Heart, Menu, Package, Scale, ShoppingCart, Sparkles, User } from 'lucide-react';
import { useCart, useCompare, useSession, useStore, useWishlist } from '@/state/store';
import { SearchBar } from '@/components/search/SearchBar';
import { MegaMenu } from './MegaMenu';
import { Logo } from './Logo';
import { cn } from '@/lib/utils';
import { brl } from '@/lib/format';

const NAV = [
  { to: '/ofertas', label: 'Ofertas', icon: 'flame' },
  { to: '/produtos?ordem=novidades', label: 'Novidades' },
  { to: '/produtos?ordem=vendidos', label: 'Mais vendidos' },
  { to: '/contato', label: 'Atendimento' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const cart = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();
  const { user } = useSession();
  const { setUi, cartIconRef } = useStore();
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number>(0);

  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    const onClick = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [menuOpen]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-shadow duration-300',
        scrolled ? 'border-line bg-ink-950/92 shadow-[0_10px_30px_-18px_rgba(0,0,0,.9)] backdrop-blur-xl' : 'border-line-soft bg-ink-950',
      )}
    >
      <div className="mx-auto flex h-[58px] max-w-[1600px] items-center gap-2 px-3 sm:gap-3 sm:px-4">
        <button
          type="button"
          onClick={() => setUi({ menuOpen: true })}
          className="btn btn-ghost size-9 rounded-lg p-0 lg:hidden"
          aria-label="Abrir menu"
        >
          <Menu size={18} />
        </button>

        <Logo />

        {/* Mega menu */}
        <div
          ref={menuRef}
          className="relative hidden lg:block"
          onMouseEnter={() => { window.clearTimeout(closeTimer.current); setMenuOpen(true); }}
          onMouseLeave={() => { closeTimer.current = window.setTimeout(() => setMenuOpen(false), 180); }}
        >
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className={cn('btn btn-soft btn-md gap-2 px-3', menuOpen && 'border-brand-500/60 text-brand-200')}
          >
            <Grid3x3 size={15} />
            Categorias
            <ChevronDown size={13} className={cn('transition-transform', menuOpen && 'rotate-180')} />
          </button>
          {menuOpen && (
            <div className="absolute left-0 top-[calc(100%+10px)] z-50 w-[min(960px,92vw)] anim-fade-up">
              <MegaMenu onNavigate={() => setMenuOpen(false)} />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <SearchBar />
        </div>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Atalhos">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-2.5 py-2 text-[12.5px] font-medium transition',
                  isActive ? 'text-brand-300' : 'text-mute hover:bg-panel-3 hover:text-fg',
                )
              }
            >
              {item.icon === 'flame' ? <span className="inline-flex items-center gap-1"><span aria-hidden="true">⚡</span>{item.label}</span> : item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setUi({ aiOpen: true })}
            className="btn btn-ghost hidden size-9 rounded-lg p-0 text-brand-400 sm:grid"
            aria-label="Comprar com IA"
            title="Comprar com IA"
          >
            <Sparkles size={17} />
          </button>

          <Link to="/comparar" className="relative hidden size-9 place-items-center rounded-lg text-mute transition hover:bg-panel-3 hover:text-fg sm:grid" aria-label={`Comparador (${compare.ids.length})`}>
            <Scale size={17} />
            {compare.ids.length > 0 && <Count value={compare.ids.length} />}
          </Link>

          <Link to="/favoritos" className="relative hidden size-9 place-items-center rounded-lg text-mute transition hover:bg-panel-3 hover:text-fg sm:grid" aria-label={`Favoritos (${wishlist.ids.length})`}>
            <Heart size={17} />
            {wishlist.ids.length > 0 && <Count value={wishlist.ids.length} />}
          </Link>

          <Link to="/pedidos" className="relative hidden size-9 place-items-center rounded-lg text-mute transition hover:bg-panel-3 hover:text-fg lg:grid" aria-label="Meus pedidos">
            <Package size={17} />
          </Link>

          <Link
            to={user ? '/minha-conta' : '/login'}
            className="flex h-9 items-center gap-2 rounded-lg px-2 text-mute transition hover:bg-panel-3 hover:text-fg"
          >
            <User size={17} />
            <span className="hidden text-left text-[11px] leading-tight lg:block">
              <span className="block text-dim">{user ? 'Olá,' : 'Entrar'}</span>
              <span className="block font-semibold text-fg">{user ? user.name.split(' ')[0] : 'ou cadastre-se'}</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setUi({ cartOpen: true })}
            className="relative flex h-9 items-center gap-2 rounded-lg px-2 text-mute transition hover:bg-panel-3 hover:text-fg"
            aria-label={`Carrinho com ${cart.count} ${cart.count === 1 ? 'item' : 'itens'}`}
          >
            <span ref={cartIconRef as React.RefObject<HTMLSpanElement>} className="relative grid place-items-center">
              <ShoppingCart size={18} />
              {cart.count > 0 && <Count value={cart.count} />}
            </span>
            <span className="hidden text-left text-[11px] leading-tight xl:block">
              <span className="block text-dim">Carrinho</span>
              <span className="block font-semibold text-fg tnum">{brl(cart.total)}</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

function Count({ value }: { value: number }) {
  return (
    <span className="absolute -right-1 -top-1 grid min-w-[16px] place-items-center rounded-full bg-brand-600 px-1 text-[9.5px] font-bold text-white tnum ring-2 ring-ink-950">
      {value > 99 ? '99+' : value}
    </span>
  );
}
