import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Info, Sparkles, X } from 'lucide-react';
import { useStore } from '@/state/store';
import { cn } from '@/lib/utils';

const ICON = { success: CheckCircle2, error: AlertCircle, info: Info, brand: Sparkles };
const TONE = {
  success: 'border-success/40 text-success',
  error: 'border-danger/40 text-danger',
  info: 'border-line text-mute',
  brand: 'border-brand-500/45 text-brand-300',
};

export function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div
      className="pointer-events-none fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+72px)] z-[120] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:items-end"
      role="region"
      aria-live="polite"
      aria-label="Notificações"
    >
      {toasts.map((t) => {
        const Ico = ICON[t.variant];
        return (
          <div
            key={t.id}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-line bg-panel/95 px-3.5 py-3 shadow-pop backdrop-blur anim-slide-right"
          >
            <span className={cn('mt-px grid size-7 shrink-0 place-items-center rounded-lg border bg-ink-900', TONE[t.variant])}>
              <Ico size={15} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold leading-tight">{t.title}</p>
              {t.description && <p className="mt-0.5 truncate text-xs text-mute">{t.description}</p>}
              {t.action && (
                <Link to={t.action.to} onClick={() => dismissToast(t.id)} className="link-more mt-1.5">
                  {t.action.label} <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
            <button onClick={() => dismissToast(t.id)} className="btn btn-ghost size-6 shrink-0 rounded-md p-0" aria-label="Fechar aviso">
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
