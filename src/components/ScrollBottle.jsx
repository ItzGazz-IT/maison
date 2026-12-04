import { useEffect, useRef } from 'react';
import { prefersReducedMotion, scrollToY } from '../hooks/useSmoothScroll.js';

/*
  The scrollbar is a Maison d'Or bottle: it fills with scent as you go down the page.
  Scroll fast and the surface leans and ripples, then settles. Grab it and the level follows your hand.
*/
const X0 = 6, X1 = 34, TOP = 64, BOT = 193;                  // glass interior, in viewBox units
const SEG = 16;

export default function ScrollBottle() {
  const wrap = useRef(null), liq = useRef(null), surf = useRef(null), glass = useRef(null);

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const reduce = prefersReducedMotion();
    const root = document.documentElement;
    const max = () => Math.max(1, root.scrollHeight - window.innerHeight);
    let raf = 0, lvl = window.scrollY / max(), tilt = 0, tv = 0, amp = .4, lastY = window.scrollY, hideT = 0, drag = false;
    const t0 = performance.now();

    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      if (document.hidden) return;
      const p = Math.min(1, Math.max(0, window.scrollY / max()));
      const vy = window.scrollY - lastY; lastY = window.scrollY;
      const t = (now - t0) / 1000;
      if (reduce) { lvl = p; tilt = 0; amp = 0; }
      else {
        lvl += (p - lvl) * .14;
        tv += (Math.max(-30, Math.min(30, vy)) * -.011 - tilt) * .09; tv *= .87;      // a sloshing spring
        tilt = Math.max(-.38, Math.min(.38, tilt + tv));
        amp += (.35 + Math.min(2.6, Math.abs(vy) * .07) - amp) * .07;
      }
      const ys = BOT - 2 - lvl * (BOT - TOP - 6);
      let top = '';
      for (let i = 0; i <= SEG; i++) {
        const x = X0 - 1 + (X1 - X0 + 2) * i / SEG;
        const y = ys + tilt * (x - 20) + amp * (.6 * Math.sin(x * .45 + t * 3.1) + .4 * Math.sin(-x * .31 + t * 1.9));
        top += `${i ? ' L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
      }
      liq.current.setAttribute('d', `${top} L${X1 + 1} ${BOT + 1} L${X0 - 1} ${BOT + 1} Z`);
      surf.current.setAttribute('d', top);
      el.setAttribute('aria-valuenow', String(Math.round(p * 100)));
      if (Math.abs(vy) > .5 || drag) {                                               // phones: show while moving
        el.classList.add('moving'); clearTimeout(hideT); hideT = setTimeout(() => el.classList.remove('moving'), 1100);
      }
    };
    raf = requestAnimationFrame(draw);

    const toPointer = (e) => {
      const r = glass.current.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (r.bottom - e.clientY) / r.height));        // the surface goes where you point
      scrollToY(p * max());
    };
    const down = (e) => { if (e.pointerType === 'touch') return; drag = true; el.setPointerCapture(e.pointerId); el.classList.add('held'); toPointer(e); e.preventDefault(); };
    const move = (e) => { if (drag) toPointer(e); };
    const up = () => { drag = false; el.classList.remove('held'); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(hideT);
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <div className="scroll-bottle" ref={wrap} role="scrollbar" aria-orientation="vertical"
         aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} aria-label="Page position">
      <svg viewBox="0 0 40 200" aria-hidden="true">
        <defs>
          <linearGradient id="sbScent" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E9C98A" /><stop offset=".5" stopColor="#C9973F" /><stop offset="1" stopColor="#8F5E1E" />
          </linearGradient>
          <linearGradient id="sbDepth" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity=".35" /><stop offset=".35" stopColor="#000" stopOpacity="0" />
            <stop offset=".7" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".4" />
          </linearGradient>
          <linearGradient id="sbWood" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8A6A4C" /><stop offset=".35" stopColor="#D8B994" /><stop offset=".6" stopColor="#C29F77" /><stop offset="1" stopColor="#6E5038" />
          </linearGradient>
          <clipPath id="sbGlass"><rect x={X0} y={TOP - 2} width={X1 - X0} height={BOT - TOP + 2} rx="3" /></clipPath>
        </defs>
        {/* cord, bead and the ribbed wooden cap */}
        <path d="M17 0 L18.5 22 M23 0 L21.5 22" stroke="#5A4434" strokeWidth="1.4" fill="none" />
        <ellipse cx="20" cy="25" rx="5.2" ry="4.6" fill="url(#sbWood)" />
        <path d="M18.5 29 L12 36 M21.5 29 L28 36" stroke="#5A4434" strokeWidth="1.3" />
        <rect x="9" y="34" width="22" height="25" rx="3" fill="url(#sbWood)" />
        {[39, 44, 49, 54].map((y) => <path key={y} d={`M9.5 ${y} H30.5`} stroke="#5C412C" strokeOpacity=".55" strokeWidth=".9" />)}
        {/* the glass */}
        <rect ref={glass} x="2.5" y="58.5" width="35" height="140" rx="5" fill="rgba(245,239,227,.05)" stroke="rgba(245,239,227,.38)" strokeWidth="1" />
        <g clipPath="url(#sbGlass)">
          <path ref={liq} fill="url(#sbScent)" opacity=".92" />
          <rect x={X0} y={TOP} width={X1 - X0} height={BOT - TOP} fill="url(#sbDepth)" />
          <path ref={surf} fill="none" stroke="#FFF0CF" strokeOpacity=".85" strokeWidth=".9" />
        </g>
        {/* the crest, printed on the glass, and the light down its edge */}
        <path d="M14.5 118 L20 115.5 L25.5 118 L25.5 124 C25.5 128 22.8 130.6 20 132 C17.2 130.6 14.5 128 14.5 124 Z" fill="none" stroke="#C9AA70" strokeWidth=".8" />
        <rect x="6.5" y="66" width="1.8" height="122" rx=".9" fill="#fff" opacity=".22" />
        <rect x="31" y="70" width="1" height="110" rx=".5" fill="#fff" opacity=".1" />
      </svg>
    </div>
  );
}
