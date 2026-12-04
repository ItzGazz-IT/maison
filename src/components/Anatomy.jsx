import { useRef, useState } from 'react';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';
import { useScrollProgress, smooth } from '../hooks/useScrollProgress.js';

const part = (n) => new URL(`../assets/part-${n}.webp`, import.meta.url).href;
const PLATE = new URL('../assets/anat-plate.webp', import.meta.url).href;

/*
  "Made to hang beautifully": the section pins while you scroll and the real bottle comes apart,
  cord, bead, cap and glass, each named as it lifts away. Then it closes up again and the scent refills.
  All parts are cut from the same studio photograph and share one box (216 x 660 px of the 1672 x 941 shot).
  y: where the part sits in the box (%), lift: how far it moves when the bottle opens (% of the box).
*/
const parts = (scent) => [
  { id: 'cord',  y: 38, lift: -16, t: 'Braided cord',      d: 'Black and gold, long enough to clear any mirror stem. Loops on in a second.' },
  { id: 'bead',  y: 47, lift: -11, t: 'Wooden bead',       d: 'Slides down to set the drop, so the bottle never touches the windscreen.' },
  { id: 'cap',   y: 64, lift: -3,  t: 'Ribbed wooden cap', d: 'Loosen it a quarter turn for a stronger scent; close it when the car is parked.' },
  { id: 'crest', y: 84, lift: 8,   t: 'The label',          d: `Black and gold, with the heritage crest, the name and number (${scent.name}) and its accent colour.` },
  { id: 'glass', y: 95, lift: 8,   t: '8 ml clear glass',  d: `Heavy, clear and refillable. Holds 8 ml of ${scent.name}: about four to six weeks.` },
];
const COUNT = 5;
const MOVE = { cord: -16, bead: -11, cap: -3, glass: 8 };

export default function Anatomy() {
  const { scent } = useStore();
  const PARTS = parts(scent);
  const [active, setActive] = useState(-1);
  const stage = useRef(null);
  const ref = useScrollProgress((p) => {
    const el = stage.current; if (!el) return;
    // open 0.06-0.40, hold, close 0.74-0.92; the scent drains as it opens and refills as it closes
    const e = smooth(p, .06, .4) * (1 - smooth(p, .74, .92));
    const fill = 1 - .82 * smooth(p, .1, .34) + .82 * smooth(p, .7, .96);
    el.style.setProperty('--e', e.toFixed(4));
    el.style.setProperty('--fill', fill.toFixed(4));
    const k = Math.floor((p - .16) / .1);
    setActive(e < .15 ? -1 : Math.min(COUNT - 1, Math.max(0, k)));
  });

  return (
    <section id="anatomy" className="anatomy" ref={ref}>
      <div className="anat-stick">
        <div className="anat-copy">
          <Reveal as="h2">Made to hang<br /><em className="serif">beautifully.</em></Reveal>
          <ol className="parts">
            {PARTS.map((s, i) => (
              <li key={s.id} className={i <= active ? (i === active ? 'on' : 'seen') : ''}>
                <b>{s.t}</b><span>{s.d}</span>
              </li>
            ))}
          </ol>
          <p className="anat-hint" aria-hidden="true">Scroll to take it apart</p>
        </div>
        <div className="anat-media">
          <img className="anat-plate" src={PLATE} alt="" loading="lazy" />
          <div className="anat-bottle" ref={stage} role="img" aria-label="The Maison d’Or diffuser, taken apart: braided cord, wooden bead, ribbed wooden cap and clear glass bottle">
            <img className="pt pt-cord" src={part('cord')} alt="" style={{ '--m': MOVE.cord }} />
            <img className="pt pt-bead" src={part('bead')} alt="" style={{ '--m': MOVE.bead }} />
            <img className="pt pt-glass-empty" src={part('glass')} alt="" style={{ '--m': MOVE.glass }} />
            <img className="pt pt-glass" src={part('glass')} alt="" style={{ '--m': MOVE.glass }} />
            <span className="pt pt-surface" style={{ '--m': MOVE.glass }} />
            <img className="pt pt-cap" src={part('cap')} alt="" style={{ '--m': MOVE.cap }} />
            {PARTS.map((s, i) => (
              <span key={s.id} className={`tag ${i <= active ? 'on' : ''} ${i % 2 ? 'left' : ''}`} style={{ '--y': s.y, '--m': s.lift }}>
                <i /><b>{s.t}</b>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
