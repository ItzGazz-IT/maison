import { useEffect } from 'react';
import Lenis from 'lenis';

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis = null;
export const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) { lenis.resize(); lenis.scrollTo(el, { offset: -60, duration: 1.4 }); }   // re-measure first: the page may have just changed
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
};

export const scrollToTop = () => { if (lenis) { lenis.resize(); lenis.scrollTo(0, { immediate: true, force: true }); } else window.scrollTo(0, 0); };

export const scrollToY = (y) => {
  if (lenis) lenis.scrollTo(y, { immediate: true });
  else window.scrollTo(0, y);
};

/* Weighted, inertial scrolling on desktop. Off for touch and reduced motion. */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
    let id;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const target = a.getAttribute('href').slice(1);
      if (!target || target.startsWith('/') || !document.getElementById(target)) return;   // page links and sections on other pages: let the router handle them
      e.preventDefault();
      scrollToId(target);
    };
    document.addEventListener('click', onClick);
    return () => { cancelAnimationFrame(id); document.removeEventListener('click', onClick); lenis.destroy(); lenis = null; };
  }, []);
}
