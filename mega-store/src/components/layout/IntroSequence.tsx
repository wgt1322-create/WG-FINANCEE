import { useEffect } from 'react';
import { prefersReducedMotion } from '@/lib/utils';

/**
 * Animação de entrada: o splash pintado no index.html some assim que o app
 * monta e a home entra em sequência (header → hero → categorias → produtos).
 * Rápida por definição — nada de tela de carregamento longa.
 */
export function IntroSequence() {
  useEffect(() => {
    const boot = document.getElementById('boot');
    const root = document.documentElement;
    const reduced = prefersReducedMotion();
    const alreadyRan = sessionStorage.getItem('mega:intro') === '1';

    if (reduced || alreadyRan) {
      boot?.classList.add('done');
      window.setTimeout(() => boot?.remove(), 450);
      return;
    }

    root.dataset.intro = 'run';

    // Detalhe com anime.js (a própria biblioteca deste repositório) no logo do splash.
    let cancelled = false;
    void import('animejs').then(({ animate }) => {
      if (cancelled || !boot) return;
      const logo = boot.querySelector('.boot-logo');
      if (logo) animate(logo, { scale: [1, 1.06, 1], duration: 620, ease: 'inOut(2)' });
    }).catch(() => { /* o splash some mesmo sem a animação extra */ });

    const hide = window.setTimeout(() => {
      boot?.classList.add('done');
      sessionStorage.setItem('mega:intro', '1');
    }, 620);

    const cleanup = window.setTimeout(() => {
      boot?.remove();
      root.removeAttribute('data-intro');
    }, 2400);

    return () => {
      cancelled = true;
      window.clearTimeout(hide);
      window.clearTimeout(cleanup);
    };
  }, []);

  return null;
}
