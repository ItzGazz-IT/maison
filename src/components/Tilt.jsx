import { useRef } from 'react';

/*
  Pointer-driven 3D tilt. Children marked with a `z` class (z1, z2, z3) float at
  different depths inside, and a soft glare follows the light. Mouse/pen only.
*/
export default function Tilt({ as: Tag = 'div', max = 8, className = '', children, ...rest }) {
  const ref = useRef(null);
  const raf = useRef(0);
  const set = (rx, ry, gx, gy, on) => {
    const el = ref.current; if (!el) return;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty('--rx', `${rx}deg`); el.style.setProperty('--ry', `${ry}deg`);
      el.style.setProperty('--gx', `${gx}%`); el.style.setProperty('--gy', `${gy}%`);
      el.classList.toggle('tilting', on);
    });
  };
  const move = (e) => {
    if (e.pointerType === 'touch') return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    set(((.5 - y) * max).toFixed(2), ((x - .5) * max).toFixed(2), (x * 100).toFixed(1), (y * 100).toFixed(1), true);
  };
  const leave = () => set(0, 0, 50, 50, false);
  return (
    <Tag ref={ref} className={`tilt ${className}`} onPointerMove={move} onPointerLeave={leave} {...rest}>
      {children}
      <span className="glare" aria-hidden="true" />
    </Tag>
  );
}
