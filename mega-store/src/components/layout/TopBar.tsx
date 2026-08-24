import { Link } from 'react-router-dom';
import { promoMessages } from '@/data/site';
import { Icon } from '@/components/ui/Icon';

/** Barra promocional fina do topo (rotativa no mobile, completa no desktop). */
export function TopBar() {
  return (
    <div className="relative z-40 border-b border-line-soft bg-ink-900 text-[11px]">
      <div className="mx-auto flex h-8 max-w-[1600px] items-center gap-6 px-3 sm:px-4">
        <Link to={promoMessages[0].to} className="flex shrink-0 items-center gap-1.5 text-mute transition hover:text-fg">
          <Icon name={promoMessages[0].icon} size={12} className="text-brand-400" />
          <span className="font-semibold text-brand-300">{promoMessages[0].text}</span>
          <span className="hidden sm:inline">{promoMessages[0].strong}</span>
        </Link>

        <div className="mx-auto hidden items-center gap-1.5 text-mute md:flex">
          <Icon name={promoMessages[1].icon} size={12} className="text-brand-400" />
          <span>{promoMessages[1].text}</span>
          <span className="rounded border border-brand-600/40 bg-brand-600/15 px-1.5 py-px font-bold tracking-wide text-brand-200">
            {promoMessages[1].strong}
          </span>
        </div>

        <div className="ml-auto hidden items-center gap-5 text-dim lg:flex">
          <Link to="/rastreamento" className="transition hover:text-fg">Rastrear pedido</Link>
          <Link to="/contato" className="transition hover:text-fg">Atendimento</Link>
          <Link to="/admin" className="transition hover:text-fg">Painel admin</Link>
        </div>
      </div>
    </div>
  );
}
