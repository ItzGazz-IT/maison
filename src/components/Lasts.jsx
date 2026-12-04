import { useRef, useState } from 'react';
import Reveal from './Reveal.jsx';
import { BottleArt } from './BottleArt.jsx';
import { useScrollProgress, ramp } from '../hooks/useScrollProgress.js';
import { prefersReducedMotion } from '../hooks/useSmoothScroll.js';

const WEEKS = [
  ['Week 1', 'Bright', 'The top notes lead. Keep the cap closed for the first few days; it is at its strongest.'],
  ['Weeks 2–3', 'Settled', 'The heart of the scent comes through. This is how it will smell most of the time.'],
  ['Week 4', 'Softer', 'The base notes linger. Loosen the cap a quarter turn to bring it back up.'],
  ['Weeks 5–6', 'The last of it', 'A faint trace in the mornings. Time to top it up from the refill.'],
];

/* One fill, four to six weeks: scroll and watch a month and a half of driving go by. */
export default function Lasts() {
  const reduce = useRef(prefersReducedMotion()).current;
  const [p, setP] = useState(reduce ? .35 : 0);
  const ref = useScrollProgress((v) => { if (!reduce) setP(v); });
  const t = ramp(p, .05, .95);
  const fill = 1 - t * .88;
  const strength = 1 - t * .8;
  const k = Math.min(WEEKS.length - 1, Math.floor(t * WEEKS.length * .999));
  const day = Math.round(1 + t * 41);

  return (
    <section className={`lasts ${reduce ? 'still' : ''}`} ref={ref} aria-label="How long a fill lasts">
      <div className="lasts-stick">
        <div className="wrap lasts-in">
          <div className="lasts-copy">
            <Reveal as="p" className="eyebrow">How long it lasts</Reveal>
            <Reveal as="h2" delay={60}>One fill,<br /><em>four to six weeks.</em></Reveal>
            <div className="lasts-week" aria-live="polite" key={k}>
              <span className="label">{WEEKS[k][0]}</span>
              <h3 className="serif">{WEEKS[k][1]}</h3>
              <p>{WEEKS[k][2]}</p>
            </div>
          </div>
          <div className="lasts-art">
            <svg viewBox="0 0 200 300" aria-hidden="true">
              <g className="wisps" style={{ opacity: strength }}>
                {[0, 1, 2].map((i) => (
                  <path key={i} className="wisp" style={{ '--i': i }} d={`M${84 + i * 16} 110 C${70 + i * 16} 80 ${104 + i * 16} 60 ${86 + i * 16} 30`} />
                ))}
              </g>
              <BottleArt id="last" fill={fill} cord={84} />
            </svg>
            <div className="lasts-day"><b>Day {day}</b><span>{Math.round(fill * 100)}% left</span></div>
          </div>
        </div>
        <div className="wrap lasts-line" aria-hidden="true">
          <div className="track"><span style={{ width: `${t * 100}%` }} /></div>
          <ol>{['1', '2', '3', '4', '5', '6'].map((w, i) => <li key={w} className={t * 6 >= i ? 'on' : ''}>Week {w}</li>)}</ol>
        </div>
      </div>
    </section>
  );
}
