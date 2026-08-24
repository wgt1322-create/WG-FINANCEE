import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Accordion({
  items, defaultOpen = -1, className,
}: { items: Array<{ q: ReactNode; a: ReactNode }>; defaultOpen?: number; className?: string }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={cn('divide-y divide-line-soft overflow-hidden rounded-xl border border-line bg-panel', className)}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={i}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-[13px] font-semibold transition hover:bg-panel-2"
            >
              <span>{item.q}</span>
              <ChevronDown size={16} className={cn('shrink-0 text-mute transition-transform duration-300', isOpen && 'rotate-180 text-brand-400')} />
            </button>
            <div
              className="grid transition-[grid-template-rows] duration-300 ease-out"
              style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
            >
              <div className="overflow-hidden">
                <div className="px-4 pb-4 text-[13px] leading-relaxed text-mute text-pretty">{item.a}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
