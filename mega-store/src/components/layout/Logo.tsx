import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <Link to="/" className={cn('flex shrink-0 items-center gap-2', className)} aria-label="Mega Store — página inicial">
      <span className="grid size-9 place-items-center rounded-[11px] bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow">
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
          <path d="M13 33V15h5l6 9 6-9h5v18h-5v-9l-6 8.5L18 24v9h-5z" fill="#fff" />
        </svg>
      </span>
      {!compact && (
        <span className="hidden text-[15px] font-extrabold leading-none tracking-[0.14em] sm:block">
          MEGA
          <span className="block text-[10px] font-medium tracking-[0.34em] text-brand-300">STORE</span>
        </span>
      )}
    </Link>
  );
}
