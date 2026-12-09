import { useEffect, useState } from 'react';
import { DIFFUSER_PRICE, SCENTS, bagItem, formatPrice, isPaused, setById } from '../data/site.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';

const TABLE = new URL('../assets/set-build.webp', import.meta.url).href;
const TABLE960 = new URL('../assets/set-build-960.webp', import.meta.url).href;
const BOTTLE = new URL('../assets/build-bottle.webp', import.meta.url).href;
const MAX = 3;

// where each bottle stands on the cloth, as % of the 1504 x 940 photo, for one to four bottles
const SLOTS = {
  1: [[50.0, 74.6]],
  2: [[41.0, 74.2], [59.0, 74.2]],
  3: [[34.3, 74.0], [50.0, 74.6], [65.7, 74.0]],
  4: [[30.3, 73.6], [43.6, 74.4], [56.9, 74.4], [70.2, 73.6]],
};

/* Buy 2, Get 1 Free: tap three fragrances, each is set down on the cloth, and the third is on us. */
/* Paused over Christmas so the Christmas Gift Set leads; back on 26 December. */
export default function SetBuilder() {
  return isPaused('b2g1') ? null : <SetBuilderLive />;
}

function SetBuilderLive() {
  const { add, scent, picked: chosen } = useStore();
  // once the visitor has a scent, it starts on the cloth for them
  const [picked, setPicked] = useState(() => (chosen ? [{ uid: -1, id: scent.id }] : []));  // [{ uid, id }]
  const [uid, setUid] = useState(0);
  useEffect(() => { if (chosen) setPicked((p) => (p.length ? p : [{ uid: -1, id: scent.id }])); }, [chosen, scent.id]);
  const list = picked.map((p) => ({ ...p, s: SCENTS.find((x) => x.id === p.id) }));
  const offer = setById('b2g1');
  const full = picked.length === MAX;
  const singles = picked.length * DIFFUSER_PRICE;
  const slots = SLOTS[picked.length] || [];

  const drop = (id) => { if (picked.length >= MAX) return; setPicked((p) => [...p, { uid, id }]); setUid((n) => n + 1); };
  const lift = (u) => setPicked((p) => p.filter((x) => x.uid !== u));
  const buy = () => { add(bagItem('b2g1', picked.map((p) => p.id))); setPicked([]); };

  return (
    <div className="builder">
      <div className="builder-copy">
        <Reveal as="p" className="eyebrow">Limited time</Reveal>
        <Reveal as="h3" className="serif">Buy 2, get 1 free.</Reveal>
        <Reveal as="p" delay={60}>Tap three fragrances, the same or all different. Each is set down on the cloth, and the third is on us.</Reveal>
        <div className="builder-chips" role="group" aria-label="Add a scent to your set">
          {SCENTS.map((s) => (
            <button key={s.id} style={{ '--accent': s.accent }} onClick={() => drop(s.id)} disabled={picked.length >= MAX}>
              <span className="dot" />{s.name}{chosen && s.id === scent.id && <small className="yours">yours</small>}
            </button>
          ))}
        </div>
        <div className="builder-total" aria-live="polite">
          <span>{picked.length ? `${picked.length} of 3${full ? ', the third free' : ''}` : 'Nothing on the cloth yet'}</span>
          <b>{full ? <><s>{formatPrice(singles)}</s> {formatPrice(offer.price)}</> : picked.length ? formatPrice(singles) : ''}</b>
        </div>
        <div className="builder-ctas">
          {offer.live
            ? <button className="btn" onClick={buy} disabled={!full}>{full ? 'Add your three' : `Pick ${MAX - picked.length} more`}</button>
            : <span className="soon">Offer coming soon</span>}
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
              <span className="b-name">{p.s.name}{i === 2 && <em> · free</em>}<i>×</i></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
