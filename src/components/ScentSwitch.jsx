import { SCENTS } from '../data/site.js';
import { useStore } from '../store.jsx';

/* Mix two #rrggbb colours: t = 0 gives a, 1 gives b. */
export function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}
/* The scent's liquid colours for the gold line drawings: a light and a deep tone, kept warm. */
export const liquid = (accent) => [mix(mix(accent, '#E8C27E', .5), '#FFF4DC', .15), mix(mix(accent, '#9A6524', .45), '#000000', .2)];
export const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

/* "Shown with Pierre de Nuit ▾": lets the visitor change the scent a section is showing. */
export default function ScentSwitch({ label = 'Shown with', className = '' }) {
  const { scent, setScentId } = useStore();
  return (
    <label className={`scent-switch ${className}`} style={{ '--accent': scent.accent }}>
      <span>{label}</span>
      <i className="dot" aria-hidden="true" />
      <select value={scent.id} onChange={(e) => setScentId(e.target.value)} aria-label="Choose the scent">
        {SCENTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </label>
  );
}
