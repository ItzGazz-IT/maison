import { useEffect, useRef } from 'react';

/*
  Scroll progress of a section, 0 → 1, written to the element as --p and passed to `onProgress`.
  mode 'pin':     0 when the section's top reaches the top of the screen, 1 when its bottom reaches the bottom
                  (for tall sections with a sticky stage inside).
  mode 'through': 0 when the top enters at the bottom of the screen, 1 when it reaches `end` (fraction of the screen).
*/
export function useScrollProgress(onProgress, { mode = 'pin', end = .3 } = {}) {
  const ref = useRef(null);
  const cb = useRef(onProgress);
  cb.current = onProgress;
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let raf = 0, last = -1;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      let p;
      if (mode === 'pin') { const total = r.height - vh; p = total > 0 ? -r.top / total : (r.top <= 0 ? 1 : 0); }
      else p = (vh - r.top) / (vh * (1 - end));
      p = Math.min(1, Math.max(0, p));
      if (Math.abs(p - last) < .0005) return;
      last = p;
      el.style.setProperty('--p', p.toFixed(4));
      cb.current?.(p);
    };
    const q = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener('scroll', q, { passive: true });
    window.addEventListener('resize', q);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', q); window.removeEventListener('resize', q); };
  }, [mode, end]);
  return ref;
}

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const ramp = (p, a, b) => clamp01((p - a) / (b - a));
export const smooth = (p, a, b) => { const t = ramp(p, a, b); return t * t * (3 - 2 * t); };
