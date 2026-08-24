import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Drawer({
  open, onClose, title, children, footer, side = 'right', width = 'w-full sm:w-[420px]',
}: {
  open: boolean; onClose: () => void; title: ReactNode; children: ReactNode;
  footer?: ReactNode; side?: 'right' | 'left'; width?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const id = window.setTimeout(() => ref.current?.querySelector<HTMLElement>('button,a,input')?.focus(), 60);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      window.clearTimeout(id);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[95]">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px] anim-fade-in" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : 'Painel'}
        className={cn(
          'absolute inset-y-0 flex flex-col border-line bg-ink-900 shadow-[0_0_80px_rgba(0,0,0,.8)]',
          side === 'right' ? 'right-0 border-l' : 'left-0 border-r',
          width,
        )}
        style={{ animation: `${side === 'right' ? 'drawerRight' : 'drawerLeft'} .34s cubic-bezier(.16,1,.3,1) both` }}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-2 text-[15px] font-bold">{title}</div>
          <button type="button" onClick={onClose} className="btn btn-ghost size-8 rounded-lg p-0" aria-label="Fechar painel">
            <X size={16} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <footer className="border-t border-line bg-panel/60 px-4 py-3.5">{footer}</footer>}
      </div>
      <style>{`
        @keyframes drawerRight { from { transform: translateX(100%) } to { transform: none } }
        @keyframes drawerLeft { from { transform: translateX(-100%) } to { transform: none } }
        @media (prefers-reduced-motion: reduce) {
          @keyframes drawerRight { from { transform: none } }
          @keyframes drawerLeft { from { transform: none } }
        }
      `}</style>
    </div>,
    document.body,
  );
}
