import { useEffect } from 'react';

/**
 * Observa todos os elementos [data-reveal] da página e adiciona `.is-in`
 * quando entram na viewport. Controlador único e leve — evita instanciar um
 * IntersectionObserver por card fora dos componentes que já cuidam disso
 * (ex.: grades muito grandes fora do fluxo de <Reveal>).
 */
export function RevealController() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '100px 0px', threshold: 0.02 },
    );

    const observe = () => {
      document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
    };

    observe();
    const mo = new MutationObserver(observe);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

  return null;
}
