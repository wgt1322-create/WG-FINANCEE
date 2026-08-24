import { prefersReducedMotion } from './utils';

/**
 * Anima uma miniatura do produto voando até o ícone do carrinho.
 * Usa a Web Animations API (sem biblioteca) e respeita prefers-reduced-motion.
 */
export function flyToCart(source: HTMLElement | null, target: HTMLElement | null, imageSrc?: string) {
  if (!source || !target || prefersReducedMotion()) return;

  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (!from.width || !to.width) return;

  const ghost = document.createElement('img');
  ghost.src = imageSrc ?? (source.querySelector('img')?.src ?? '');
  ghost.alt = '';
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    objectFit: 'contain',
    borderRadius: '12px',
    background: '#12121b',
    border: '1px solid #23232f',
    padding: '6px',
    zIndex: '130',
    pointerEvents: 'none',
    willChange: 'transform, opacity',
  } satisfies Partial<CSSStyleDeclaration>);
  document.body.appendChild(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const scale = Math.max(0.12, to.width / Math.max(from.width, 1));

  const animation = ghost.animate(
    [
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 70}px) scale(.62)`, opacity: 0.95, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0.15 },
    ],
    { duration: 720, easing: 'cubic-bezier(.5,.02,.35,1)' },
  );

  animation.onfinish = () => {
    ghost.remove();
    target.classList.remove('anim-bump');
    void target.offsetWidth;
    target.classList.add('anim-bump');
    window.setTimeout(() => target.classList.remove('anim-bump'), 600);
  };
  animation.oncancel = () => ghost.remove();
}
