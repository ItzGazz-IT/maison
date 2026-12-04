import { useEffect, useRef, useState } from 'react';
import { SCENTS, formatPrice } from '../data/site.js';
import { useStore } from '../store.jsx';
import Reveal from './Reveal.jsx';
import Tilt from './Tilt.jsx';

const FILTERS = [['all', 'All eight'], ['him', 'For him'], ['her', 'For her']];
const LAYERS = ['Top', 'Heart', 'Base'];
const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/*
  Each card holds its scent's drive. Hover it (or, on a phone, let it reach the middle of the screen)
  and the still turns into the drive, while the notes rise through the card like vapour: top, heart, base.
*/
function Card({ s, i, onAdd, mine, onPick }) {
  const [live, setLive] = useState(false);
  const box = useRef(null), vid = useRef(null);
  const motion = useRef(!(navigator.connection && navigator.connection.saveData));

  useEffect(() => {
    if (fine() || !motion.current) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: '-38% 0px -38% 0px' });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const v = vid.current; if (!v || !motion.current) return;
    if (live) {
      if (!v.getAttribute('src')) v.setAttribute('src', s.scene.mobile);
      v.play().catch(() => {});
    } else {
      const t = setTimeout(() => v.pause(), 700);
      return () => clearTimeout(t);
    }
  }, [live, s]);

  const hover = (on) => () => { if (fine() && motion.current) setLive(on); };
  return (
    <Reveal as="li" delay={(i % 4) * 70} className={`card ${live ? 'live' : ''} ${mine ? 'mine' : ''}`} style={{ '--accent': s.accent }}
            onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      <Tilt className="card-tilt" max={10}>
        <div className="card-img z1" ref={box} onClick={() => onPick(s)}>
          <button className="card-pick" onClick={(e) => { e.stopPropagation(); onPick(s); }} aria-pressed={mine}>{mine ? 'Your scent' : 'Make it mine'}</button>
          <img src={s.img} alt={`${s.name} diffuser`} loading="lazy" />
          <video ref={vid} className="card-vid" muted loop playsInline preload="none" aria-hidden="true" />
          <span className="card-tint" />
          <div className="vapour" aria-hidden="true">
            {s.notes.map((n, k) => (
              <span key={n} style={{ '--k': k }}><small>{LAYERS[k]}</small><em>{n}</em></span>
            ))}
          </div>
          <span className="card-place">{s.place}</span>
        </div>
        <div className="card-body z2">
          <span className="fam">{s.family === 'him' ? 'For him' : 'For her'}</span>
          <h3 className="serif">{s.name}</h3>
          <p>{s.notes.join(', ')}</p>
          <div className="card-foot">
            <span className="price">{formatPrice(s.price)}</span>
            <button className="quick" onClick={() => onAdd(s)}>Add to bag</button>
          </div>
        </div>
      </Tilt>
    </Reveal>
  );
}

export default function Collection() {
  const { add, setScentId, scent, picked } = useStore();
  const [f, setF] = useState('all');
  const list = SCENTS.filter((s) => f === 'all' || s.family === f);
  const onAdd = (s) => { setScentId(s.id); add({ key: `scent:${s.id}`, name: s.name, detail: '8 ml diffuser', price: s.price, img: s.img, variantId: s.variantId }); };
  return (
    <section id="collection" className="collection">
      <header className="sec-head wrap">
        <Reveal as="h2">The collection</Reveal>
        <Reveal as="p" delay={80} className="lede">Eight fragrances, each made for a closed cabin, not a dressing table. Each one comes with its own drive. Make one yours and the rest of the page follows it.</Reveal>
        <div className="filters" role="tablist" aria-label="Filter scents">
          {FILTERS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={f === id} className={f === id ? 'on' : ''} onClick={() => setF(id)}>{label}</button>
          ))}
        </div>
      </header>
      <ul className="grid wrap">
        {list.map((s, i) => <Card key={s.id} s={s} i={i} onAdd={onAdd} mine={picked && scent.id === s.id} onPick={(x) => setScentId(x.id)} />)}
      </ul>
    </section>
  );
}
