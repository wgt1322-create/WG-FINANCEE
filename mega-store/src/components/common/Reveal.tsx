import { createElement, useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Revela o conteúdo quando ele entra na viewport (stagger via `delay`).
 * Sem biblioteca: um único IntersectionObserver por instância, desconectado
 * assim que dispara. Em prefers-reduced-motion o CSS já neutraliza o efeito.
 */
export function Reveal({
  children, delay = 0, className, as: Tag = 'div',
}: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'section' | 'article' }) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    if (!('IntersectionObserver' in window)) { setShown(true); return; }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setShown(true); io.disconnect(); }
      },
      { rootMargin: '80px 0px', threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  return createElement(
    Tag,
    {
      ref,
      'data-reveal': '',
      className: cn(shown && 'is-in', className),
      style: { '--reveal-delay': `${delay}ms` } as React.CSSProperties,
    },
    children,
  );
}
