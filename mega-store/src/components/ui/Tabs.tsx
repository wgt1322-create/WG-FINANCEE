import { useId, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface TabItem { id: string; label: ReactNode; content: ReactNode; }

/** Tabs com navegação por setas (padrão WAI-ARIA) e indicador animado. */
export function Tabs({ items, initial, className }: { items: TabItem[]; initial?: string; className?: string }) {
  const [active, setActive] = useState(initial ?? items[0]?.id);
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const idx = items.findIndex((i) => i.id === active);
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const next =
      e.key === 'Home' ? 0
      : e.key === 'End' ? items.length - 1
      : e.key === 'ArrowRight' ? (idx + 1) % items.length
      : (idx - 1 + items.length) % items.length;
    setActive(items[next].id);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div className={className}>
      <div ref={listRef} role="tablist" className="flex gap-1 overflow-x-auto border-b border-line no-scrollbar" onKeyDown={onKeyDown}>
        {items.map((item) => {
          const selected = item.id === active;
          return (
            <button
              key={item.id}
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(item.id)}
              className={cn(
                'relative whitespace-nowrap px-3.5 py-2.5 text-[13px] font-semibold transition-colors',
                selected ? 'text-fg' : 'text-dim hover:text-mute',
              )}
            >
              {item.label}
              <span
                className={cn(
                  'absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-500 transition-all duration-300',
                  selected ? 'opacity-100' : 'opacity-0',
                )}
              />
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${baseId}-panel-${item.id}`}
          aria-labelledby={`${baseId}-tab-${item.id}`}
          hidden={item.id !== active}
          className="pt-4 anim-fade-in"
        >
          {item.id === active && item.content}
        </div>
      ))}
    </div>
  );
}
