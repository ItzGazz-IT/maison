import { useState } from 'react';
import { IMAGES } from '../data/site.js';
import Reveal from './Reveal.jsx';
import Tilt from './Tilt.jsx';

const SPOTS = [
  { x: 50.8, y: 16,   t: 'Braided cord',      d: 'Black and gold, long enough to clear any mirror stem. Loops on in a second.' },
  { x: 50,   y: 31.5, t: 'Wooden bead',       d: 'Slides down to set the drop, so the bottle never touches the windscreen.' },
  { x: 50,   y: 45.7, t: 'Ribbed wooden cap', d: 'Loosen it a quarter turn for a stronger scent, close it when the car is parked.' },
  { x: 50,   y: 58,   t: 'The crest',         d: 'Our shield and monogram in gold, printed straight onto the glass.' },
  { x: 54,   y: 64,   t: '8 ml clear glass',  d: 'Heavy, clear and refillable. About four to six weeks per fill.' },
];

export default function Anatomy() {
  const [on, setOn] = useState(0);
  return (
    <section id="anatomy" className="anatomy">
      <Tilt className="anat-media" max={4}>
        <img className="z1" src={IMAGES.studio} alt="The Maison d’Or diffuser photographed in the studio" loading="lazy" />
        {SPOTS.map((s, i) => (
          <button key={s.t} className={`spot z3 ${on === i ? 'on' : ''}`} style={{ left: `${s.x}%`, top: `${s.y}%` }}
                  onClick={() => setOn(i)} onMouseEnter={() => setOn(i)} aria-label={s.t} aria-pressed={on === i}>
            <span />
          </button>
        ))}
      </Tilt>
      <div className="anat-copy">
        <Reveal as="h2">Made to hang<br /><em className="serif">beautifully.</em></Reveal>
        <ol className="parts">
          {SPOTS.map((s, i) => (
            <li key={s.t} className={on === i ? 'on' : ''}>
              <button onClick={() => setOn(i)} onMouseEnter={() => setOn(i)}>
                <b>{s.t}</b>
                <span>{s.d}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
