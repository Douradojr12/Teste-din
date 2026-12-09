'use client';

import { useEffect } from 'react';

/**
 * Faz os elementos com `data-revelar` aparecerem suavemente ao rolar a página.
 * O CSS (globals.css) só esconde esses elementos quando há JS e o sistema não
 * pede "reduzir movimento"; assim nada fica invisível por engano.
 */
export function Revelar() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-revelar]');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('visivel'));
      return;
    }
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add('visivel');
            obs.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return null;
}
