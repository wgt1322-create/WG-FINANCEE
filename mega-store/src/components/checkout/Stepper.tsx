import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center" aria-label="Progresso do checkout">
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={step} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  'grid size-7 place-items-center rounded-full border text-[11px] font-bold transition-all duration-300 sm:size-8',
                  done ? 'border-brand-500 bg-brand-600 text-white' : active ? 'border-brand-500 text-brand-300 ring-4 ring-brand-500/15' : 'border-line text-dim',
                )}
                aria-current={active ? 'step' : undefined}
              >
                {done ? <Check size={14} /> : i + 1}
              </span>
              <span className={cn('hidden text-[10.5px] font-medium sm:block', active ? 'text-fg' : 'text-dim')}>{step}</span>
            </div>
            {i < steps.length - 1 && (
              <span className={cn('mx-1.5 h-0.5 flex-1 rounded-full transition-colors duration-500 sm:mx-2', done ? 'bg-brand-500' : 'bg-line')} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
