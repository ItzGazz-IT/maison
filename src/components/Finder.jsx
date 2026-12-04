import { useEffect, useMemo, useRef, useState } from 'react';
import { MIRROR_LOOP, SCENTS, bagItem, formatPrice } from '../data/site.js';
import { useStore } from '../store.jsx';
import { useInView } from '../hooks/useInView.js';
import Reveal from './Reveal.jsx';

/*
  "Pick your drive": three taps, and the road behind the questions changes with every answer
  until it settles on the scent that fits.
*/
// weights per fragrance, from the catalogue notes: fresh (BLEU, INTENSE), deep (NOIR), warm and sweet (BELLE, ROUGE), soft (LIBERTÉ)
const QUESTIONS = [
  { q: 'When do you drive most?', a: [
    ['Early morning', { bleu: 3, liberte: 2, intense: 1 }],
    ['Through the day', { intense: 3, bleu: 2, belle: 1 }],
    ['As the sun goes down', { belle: 3, rouge: 2, intense: 1 }],
    ['After dark', { noir: 3, rouge: 2 }],
  ] },
  { q: 'Where does the road take you?', a: [
    ['Along the coast', { bleu: 3, liberte: 1 }],
    ['Through the city', { rouge: 3, noir: 2 }],
    ['Into the mountains', { intense: 3, noir: 1 }],
    ['Wide, open roads', { belle: 3, intense: 1 }],
    ['Forest and rain', { liberte: 3, bleu: 1 }],
  ] },
  { q: 'How should the cabin feel?', a: [
    ['Fresh and clean', { bleu: 3, intense: 2, liberte: 1 }],
    ['Warm and sweet', { belle: 3, rouge: 1 }],
    ['Deep and bold', { noir: 3, intense: 1, rouge: 1 }],
    ['Soft and calm', { liberte: 3, belle: 1 }],
  ] },
];

const leader = (picks) => {
  if (!picks.length) return null;
  const score = Object.fromEntries(SCENTS.map((s) => [s.id, 0]));
  picks.forEach((w, n) => Object.entries(w).forEach(([id, v]) => { score[id] += v * (1 + n * .01); }));
  return SCENTS.reduce((best, s) => (score[s.id] > score[best.id] ? s : best), SCENTS[0]);
};

function Road({ id, src, poster, on }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (on) v.play().catch(() => {});
    else { const t = setTimeout(() => v.pause(), 1500); return () => clearTimeout(t); }
  }, [on]);
  return <video ref={ref} className={`road ${on ? 'on' : ''}`} data-id={id} src={src} poster={poster} muted loop playsInline preload={on ? 'auto' : 'none'} aria-hidden="true" />;
}

export default function Finder() {
  const { add, setScentId } = useStore();
  const [picks, setPicks] = useState([]);
  const [ref, inView] = useInView({ live: true, margin: '200px 0px' });
  const phone = useMemo(() => window.matchMedia('(max-width: 899px)').matches, []);
  const motion = useMemo(() => !(navigator.connection && navigator.connection.saveData), []);
  const best = leader(picks);
  const done = picks.length === QUESTIONS.length;
  useEffect(() => { if (done && best) setScentId(best.id); }, [done, best, setScentId]);   // the match becomes their scent across the page
  const step = QUESTIONS[Math.min(picks.length, QUESTIONS.length - 1)];
  const bg = best ? best.id : 'mirror';
  const [seen, setSeen] = useState(() => new Set(['mirror']));
  useEffect(() => { setSeen((s) => (s.has(bg) ? s : new Set([...s, bg]))); }, [bg]);

  const roads = [{ id: 'mirror', ...MIRROR_LOOP }, ...SCENTS.map((s) => ({ id: s.id, ...s.scene }))];
  const choose = (w) => setPicks((p) => [...p, w]);
  const again = () => setPicks([]);
  const buy = () => { setScentId(best.id); add(bagItem('diffuser', best.id)); };

  return (
    <section id="finder" className="finder" ref={ref} aria-label="Find your scent">
      <div className="finder-bg" aria-hidden="true">
        {roads.filter((r) => seen.has(r.id)).map((r) => (motion
          ? <Road key={r.id} id={r.id} src={phone ? r.mobile : r.video} poster={phone ? r.mobilePoster : r.poster} on={inView && r.id === bg} />
          : <img key={r.id} className={`road ${r.id === bg ? 'on' : ''}`} src={phone ? r.mobilePoster : r.poster} alt="" />))}
        <span className="finder-shade" />
      </div>

      <div className="finder-in wrap">
        <Reveal as="p" className="eyebrow">Find your scent · three questions</Reveal>
        {!done ? (
          <div className="finder-q" key={picks.length}>
            <div className="finder-steps" aria-hidden="true">
              {QUESTIONS.map((_, i) => <i key={i} className={i < picks.length ? 'done' : i === picks.length ? 'cur' : ''} />)}
            </div>
            <h2>{step.q}</h2>
            <div className="finder-a" role="group" aria-label={step.q}>
              {step.a.map(([label, w], i) => (
                <button key={label} style={{ '--i': i }} onClick={() => choose(w)}>{label}</button>
              ))}
            </div>
            {best && <p className="finder-lean">Leaning towards <b className="serif">{best.name}</b></p>}
            {picks.length > 0 && <button className="text-link light finder-back" onClick={() => setPicks((p) => p.slice(0, -1))}>Back</button>}
          </div>
        ) : (
          <div className="finder-result" style={{ '--accent': best.accent }} aria-live="polite">
            <img src={best.img} alt="" />
            <div>
              <span className="label">Your scent · {best.family === 'him' ? 'For him' : 'For her'}</span>
              <h2 className="serif">{best.name}</h2>
              <p className="place">{best.place}</p>
              <p className="line">{best.line}</p>
              <p className="notes">{best.allNotes}</p>
              <div className="finder-ctas">
                <button className="btn" onClick={buy}>Add to bag <span>{formatPrice(best.price)}</span></button>
                <a className="text-link light" href={`#/scent/${best.id}`}>Step into {best.name}</a>
                <button className="text-link light" onClick={again}>Start again</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
