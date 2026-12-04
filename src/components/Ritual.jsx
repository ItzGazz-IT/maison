import { useState } from 'react';
import { LINKS } from '../data/site.js';
import Reveal from './Reveal.jsx';
import { BottleArt, DropperArt } from './BottleArt.jsx';
import ScentSwitch, { liquid } from './ScentSwitch.jsx';
import { useStore } from '../store.jsx';
import { useScrollProgress, ramp, smooth } from '../hooks/useScrollProgress.js';

const steps = (name) => [
  ['Set up', 'Remove the cap, take out the plastic stopper and close the cap again. Tip the bottle once so the wooden cap soaks.'],
  ['Hang securely', 'Loop the cord over the mirror stem and slide the bead up so the bottle hangs clear of the glass.'],
  ['Refill with the same scent', `When ${name} fades, top it up with an 8 ml refill of the same fragrance. Keep each diffuser to one scent.`],
];
const lerp = (a, b, t) => a + (b - a) * t;
const bump = (t, a, b, c, d) => smooth(t, a, b) * (1 - smooth(t, c, d));

/* Thirty seconds to set up, played by your scroll: the section pins and the drawing acts out each step. */
export default function Ritual() {
  const { scent } = useStore();
  const STEPS = steps(scent.name);
  const tone = liquid(scent.accent);
  const [p, setP] = useState(0);
  const ref = useScrollProgress(setP);

  const s1 = ramp(p, 0, .3), s2 = ramp(p, .33, .64), s3 = ramp(p, .67, .97);
  const step = p < .32 ? 0 : p < .66 ? 1 : 2;
  // 1: the cap lifts, the stopper comes out, the cap goes back, a tip to soak the wood
  const capLift = bump(s1, .08, .3, .62, .82) * 44;
  const stopper = ramp(s1, .3, .6);
  const tip1 = Math.sin(ramp(s1, .84, 1) * Math.PI * 2) * 16 * (1 - ramp(s1, .84, 1));
  // 2: the mirror draws itself, the bottle rises and hangs from the stem, then swings and settles
  const mirror = smooth(s2, 0, .35);
  const hang = smooth(s2, .25, .75);
  const swing = s2 > .75 ? Math.sin((s2 - .75) * 26) * 12 * (1 - ramp(s2, .75, 1)) + (s3 > 0 ? Math.sin(s3 * 9) * 2 : 0) : 0;
  const cord = lerp(26, 62, hang);
  const gx = lerp(100, 120, hang), gy = lerp(128, 88 - (92 - cord), hang);
  // 3: weeks pass and the scent runs low, then the refill tops it up drop by drop
  const drain = smooth(s3, 0, .22);
  const pour = smooth(s3, .45, .95);
  const fill = s3 > 0 ? 1 - .75 * drain + .75 * pour : 1;
  const dropIn = smooth(s3, .2, .42) * (1 - smooth(s3, .94, 1));
  const open3 = bump(s3, .16, .34, .92, 1);                 // the cap comes off for the refill
  const drops = [0, 1, 2].map((k) => ((s3 * 7 + k / 3) % 1));

  return (
    <section className="ritual" ref={ref}>
      <div className="ritual-stick">
        <div className="wrap ritual-in">
          <div>
            <Reveal as="h2">Thirty seconds<br />to set up.</Reveal>
            <ol>
              {STEPS.map(([t, d], i) => (
                <li key={t} className={i === step ? 'on' : i < step ? 'seen' : ''}>
                  <i aria-hidden="true">{['i', 'ii', 'iii'][i]}</i>
                  <div><h3>{t}</h3><p>{d}</p></div>
                </li>
              ))}
            </ol>
            <div className="ritual-foot">
              <a className="text-link light" href={LINKS.care}>View the care guide</a>
              <ScentSwitch />
            </div>
          </div>
          <svg className="ritual-art" viewBox="0 0 400 420" aria-hidden="true">
            <g className="mirror" style={{ '--d': mirror }}>
              <rect pathLength="1" className="ln draw" x="100" y="16" width="240" height="48" rx="16" />
              <rect pathLength="1" className="ln draw" x="211" y="64" width="18" height="24" rx="4" />
              <path pathLength="1" className="ln draw faint" d="M120 40 H320" />
            </g>
            <g transform={`translate(${gx} ${gy}) rotate(${tip1 + swing} 100 ${92 - cord})`}>
              <BottleArt id="rit" fill={fill} capLift={capLift + open3 * 46} stopper={stopper} cord={cord} wave={Math.abs(swing) / 6 + (s3 > .45 && s3 < .95 ? .6 : 0)} tone={tone} />
            </g>
            <g style={{ opacity: dropIn }} transform={`translate(${lerp(380, 234, dropIn)} ${lerp(150, 216, dropIn)}) rotate(${lerp(60, 34, dropIn)}) scale(.72)`}>
              <DropperArt tone={tone[0]} />
            </g>
            {s3 > .45 && s3 < .95 && drops.map((t, k) => (
              <circle key={k} className="drop" cx={234 - t * 2} cy={220 + t * 46} r={2.6 - t} style={{ opacity: 1 - t }} />
            ))}
            {s1 > .3 && s1 < .62 && <text className="art-note" x="200" y="410" textAnchor="middle">the stopper comes out</text>}
            {s3 > 0 && s3 < .3 && <text className="art-note" x="200" y="410" textAnchor="middle">four to six weeks later</text>}
          </svg>
        </div>
      </div>
    </section>
  );
}
