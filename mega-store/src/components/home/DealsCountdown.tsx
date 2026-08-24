import { useEffect, useState } from 'react';
import { countdown } from '@/lib/format';

/** Contador regressivo até a próxima "virada" de ofertas (meia-noite local). */
export function useDealsCountdown() {
  const [ms, setMs] = useState(() => nextMidnight() - Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setMs(nextMidnight() - Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return countdown(ms);
}

function nextMidnight() {
  const d = new Date();
  d.setHours(24, 0, 0, 0);
  return d.getTime();
}

export function DealsCountdown({ compact }: { compact?: boolean }) {
  const c = useDealsCountdown();
  return (
    <div className={compact ? 'flex items-center gap-1 text-[11px]' : 'flex items-center gap-1.5 text-[13px]'}>
      {!compact && <span className="text-mute">Termina em</span>}
      <span className="flex items-center gap-0.5 font-mono font-bold tnum text-danger">
        <Time value={c.h} /> <span>:</span> <Time value={c.m} /> <span>:</span> <Time value={c.s} />
      </span>
    </div>
  );
}

function Time({ value }: { value: string }) {
  return <span className="rounded-md bg-danger/15 px-1.5 py-0.5">{value}</span>;
}
