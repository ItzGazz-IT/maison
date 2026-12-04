import { useEffect, useState } from 'react';
import { DIFFUSER_PRICE, SCENTS, formatPrice, variantFor } from '../data/site.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';

const TABLE = new URL('../assets/set-build.webp', import.meta.url).href;
const TABLE960 = new URL('../assets/set-build-960.webp', import.meta.url).href;
const BOTTLE = new URL('../assets/build-bottle.webp', import.meta.url).href;
const MAX = 4;

// where each bottle stands on the cloth, as % of the 1504 x 940 photo, for one to four bottles
const SLOTS = {
  1: [[50.0, 74.6]],
  2: [[41.0, 74.2], [59.0, 74.2]],
  3: [[34.3, 74.0], [50.0, 74.6], [65.7, 74.0]],
  4: [[30.3, 73.6], [43.6, 74.4], [56.9, 74.4], [70.2, 73.6]],
};

/* Build your own set: every scent you tap drops onto the cloth, the total updates as you go. */
export default function SetBuilder() {
  const { add, scent, picked: chosen } = useStore();
  // once the visitor has a scent, it starts on the cloth for them
  const [picked, setPicked] = useState(() => (chosen ? [{ uid: -1, id: scent.id }] : []));  // [{ uid, id }]
  const [uid, setUid] = useState(0);
  useEffect(() => { if (chosen) setPicked((p) => (p.length ? p : [{ uid: -1, id: scent.id }])); }, [chosen, scent.id]);
  const list = picked.map((p) => ({ ...p, s: SCENTS.find((x) => x.id === p.id) }));
  const vs = picked.map((p) => variantFor('diffuser', p.id));
  const total = vs.reduce((n, v) => n + (v?.price ?? DIFFUSER_PRICE), 0);
  // one Shopify line per diffuser, merged by scent; left out until every scent is linked
  const lines = vs.every(Boolean) ? [...vs.reduce((m, v) => m.set(v.id, (m.get(v.id) || 0) + 1), new Map())] : null;
  const slots = SLOTS[picked.length] || [];

  const drop = (id) => { if (picked.length >= MAX) return; setPicked((p) => [...p, { uid, id }]); setUid((n) => n + 1); };
  const lift = (u) => setPicked((p) => p.filter((x) => x.uid !== u));
  const buy = () => add({
    key: `build:${picked.map((p) => p.id).join('+')}`, name: 'Your set',
    detail: list.map((p) => p.s.name).join(' + '), price: total, img: TABLE960, lines,
  });

  return (
    <div className="builder">
      <div className="builder-copy">
        <Reveal as="h3" className="serif">Make up your own.</Reveal>
        <Reveal as="p" delay={60}>Tap up to four scents. Each one is set down on the cloth for you.</Reveal>
        <div className="builder-chips" role="group" aria-label="Add a scent to your set">
          {SCENTS.map((s) => (
            <button key={s.id} style={{ '--accent': s.accent }} onClick={() => drop(s.id)} disabled={picked.length >= MAX}>
              <span className="dot" />{s.name}{chosen && s.id === scent.id && <small className="yours">yours</small>}
            </button>
          ))}
        </div>
        <div className="builder-total" aria-live="polite">
          <span>{picked.length ? `${picked.length} diffuser${picked.length > 1 ? 's' : ''}` : 'Nothing on the cloth yet'}</span>
          <b>{picked.length ? formatPrice(total) : ''}</b>
        </div>
        <div className="builder-ctas">
          <button className="btn" onClick={buy} disabled={!picked.length}>Add your set</button>
          {picked.length > 0 && <button className="text-link light" onClick={() => setPicked([])}>Clear the cloth</button>}
        </div>
      </div>

      <div className="builder-table">
        <img src={TABLE} srcSet={`${TABLE960} 960w, ${TABLE} 1504w`} sizes="(max-width: 899px) 100vw, 60vw" alt={list.length ? `Your set: ${list.map((p) => p.s.name).join(', ')}` : 'An empty black cloth, waiting for your set'} loading="lazy" />
        {list.map((p, i) => {
          const [x, y] = slots[i];
          return (
            <button key={p.uid} className="b-bottle" style={{ left: `${x}%`, top: `${y}%`, '--accent': p.s.accent, '--d': `${(i % 2) * .08}s` }}
                    onClick={() => lift(p.uid)} aria-label={`Remove ${p.s.name}`}>
              <span className="b-shadow" />
              <span className="b-glow" />
              <img src={BOTTLE} alt="" draggable="false" />
              <span className="b-name">{p.s.name}<i>×</i></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
