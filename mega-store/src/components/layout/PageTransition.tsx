import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

/** Transição suave entre páginas + restauração de scroll. */
export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname, search, hash } = useLocation();
  const [key, setKey] = useState(pathname);
  const first = useRef(true);

  useEffect(() => {
    setKey(pathname + search);
    if (first.current) { first.current = false; return; }
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, search, hash]);

  return <div key={key} className="page-enter">{children}</div>;
}
