import { Link } from 'react-router-dom';
import { Scale, X } from 'lucide-react';
import { useCompare } from '@/state/store';
import { ProductMedia } from './ProductMedia';
import { cn } from '@/lib/utils';

/** Barra fixa que aparece quando há produtos no comparador. */
export function CompareBar() {
  const compare = useCompare();
  if (compare.items.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-14 z-40 border-t border-line bg-panel/97 px-3 py-2.5 shadow-pop backdrop-blur-xl anim-slide-up lg:bottom-0">
      <div className="mx-auto flex max-w-[1600px] items-center gap-3">
        <span className="hidden items-center gap-1.5 text-[12px] font-semibold text-mute sm:flex">
          <Scale size={14} className="text-brand-400" /> Comparar ({compare.items.length}/4)
        </span>
        <div className="flex flex-1 gap-2 overflow-x-auto">
          {compare.items.map((p) => (
            <div key={p.id} className="relative flex shrink-0 items-center gap-2 rounded-lg border border-line bg-ink-900 py-1 pl-1 pr-2">
              <span className="grid size-8 place-items-center overflow-hidden rounded-md bg-panel"><ProductMedia product={p} className="size-full object-contain p-0.5" /></span>
              <span className="max-w-[110px] truncate text-[11px]">{p.shortName}</span>
              <button onClick={() => compare.toggle(p)} className="text-dim hover:text-danger" aria-label={`Remover ${p.name} da comparação`}>
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
        <button onClick={compare.clear} className="hidden text-[11.5px] text-dim hover:text-danger sm:block">Limpar</button>
        <Link
          to="/comparar"
          className={cn('btn btn-primary btn-sm shrink-0', compare.items.length < 2 && 'pointer-events-none opacity-50')}
        >
          Comparar agora
        </Link>
      </div>
    </div>
  );
}
